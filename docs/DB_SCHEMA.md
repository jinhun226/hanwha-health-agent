# DB_SCHEMA.md — Database Schema

> Project: AI Healthcare & Blockchain Reward Platform
> Version: v1.0 | Primary DB: PostgreSQL 16 | Cache: Redis 7 | Ledger: Permissioned Blockchain

---

## 1. Overview

### Database Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   PostgreSQL (Primary)                  │
│  users · health_events · missions · user_missions       │
│  token_transactions · redemptions · sdui_configs        │
│  affiliates · admin_users · audit_logs                  │
└─────────────────────────────────────────────────────────┘
              │                          │
┌─────────────▼──────┐      ┌────────────▼──────────────┐
│   Redis (Cache)    │      │  Blockchain (Ledger)       │
│  score cache       │      │  token_ledger              │
│  session tokens    │      │  redemption_settlements    │
│  SDUI config cache │      │  audit_chain               │
└────────────────────┘      └───────────────────────────-┘
              │
┌─────────────▼──────────────────────┐
│  Data Warehouse (Analytics)        │
│  health_events_raw (partitioned)   │
│  score_history · mission_funnel    │
└────────────────────────────────────┘
```

### Naming Conventions

| Rule | Example |
|---|---|
| Table names: `snake_case`, plural | `health_events` |
| Column names: `snake_case` | `created_at` |
| Primary keys: `id` (UUID) | `id UUID DEFAULT gen_random_uuid()` |
| Foreign keys: `{table_singular}_id` | `user_id` |
| Timestamps: always `created_at`, `updated_at` | — |
| Soft delete: `deleted_at TIMESTAMPTZ NULL` | NULL = active |
| Booleans: prefixed `is_` | `is_active` |

---

## 2. Core Tables

### 2.1 `affiliates`

Represents each Hanwha financial subsidiary using the platform.

```sql
CREATE TABLE affiliates (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code            VARCHAR(50)  NOT NULL UNIQUE,  -- e.g. 'hanwha-life'
  name            VARCHAR(200) NOT NULL,
  type            VARCHAR(50)  NOT NULL,          -- 'insurance' | 'securities' | 'bank'
  is_active       BOOLEAN      NOT NULL DEFAULT true,
  config          JSONB        NOT NULL DEFAULT '{}',  -- affiliate-specific settings
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
  deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_affiliates_code ON affiliates(code) WHERE deleted_at IS NULL;
```

**`config` JSONB shape:**
```json
{
  "brand_color": "#E8002D",
  "token_name": "Hanwha Coin",
  "financial_products_enabled": ["savings_deposit", "insurance_premium"],
  "max_daily_token_earn": 200
}
```

---

### 2.2 `users`

End users registered via the SDK. One user per affiliate (same person across affiliates = multiple rows, linked by `external_user_id`).

```sql
CREATE TABLE users (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id        UUID         NOT NULL REFERENCES affiliates(id),
  external_user_id    VARCHAR(255) NOT NULL,   -- affiliate's own user identifier
  device_os           VARCHAR(20),             -- 'ios' | 'android'
  device_id           VARCHAR(255),
  current_score       SMALLINT     NOT NULL DEFAULT 0 CHECK (current_score BETWEEN 0 AND 100),
  score_segment       VARCHAR(30)  NOT NULL DEFAULT 'inactive',
  score_baseline      SMALLINT     NOT NULL DEFAULT 0,
  token_balance       INTEGER      NOT NULL DEFAULT 0 CHECK (token_balance >= 0),
  streak_days         SMALLINT     NOT NULL DEFAULT 0,
  last_active_date    DATE,
  consent_health      BOOLEAN      NOT NULL DEFAULT false,
  consent_marketing   BOOLEAN      NOT NULL DEFAULT false,
  consent_updated_at  TIMESTAMPTZ,
  created_at          TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ  NOT NULL DEFAULT now(),
  deleted_at          TIMESTAMPTZ
);

CREATE UNIQUE INDEX idx_users_affiliate_external
  ON users(affiliate_id, external_user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_segment ON users(score_segment) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_affiliate ON users(affiliate_id) WHERE deleted_at IS NULL;
```

---

### 2.3 `health_events`

Raw health data ingested from the SDK. Append-only. Partitioned by month.

```sql
CREATE TABLE health_events (
  id              UUID         NOT NULL DEFAULT gen_random_uuid(),
  user_id         UUID         NOT NULL REFERENCES users(id),
  affiliate_id    UUID         NOT NULL REFERENCES affiliates(id),
  event_type      VARCHAR(50)  NOT NULL,   -- 'steps' | 'active_minutes' | etc.
  value           NUMERIC(10,2) NOT NULL,
  unit            VARCHAR(20)  NOT NULL,
  source          VARCHAR(50),             -- 'apple_health' | 'google_fit' | 'manual'
  recorded_at     TIMESTAMPTZ  NOT NULL,   -- when the event happened on device
  batch_id        UUID,                    -- groups events from same API call
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
  PRIMARY KEY (id, recorded_at)
) PARTITION BY RANGE (recorded_at);

-- Monthly partitions (example)
CREATE TABLE health_events_2026_01 PARTITION OF health_events
  FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');
CREATE TABLE health_events_2026_02 PARTITION OF health_events
  FOR VALUES FROM ('2026-02-01') TO ('2026-03-01');

CREATE INDEX idx_health_events_user_date
  ON health_events(user_id, recorded_at DESC);
CREATE INDEX idx_health_events_type
  ON health_events(user_id, event_type, recorded_at DESC);
```

---

### 2.4 `health_score_history`

Immutable score snapshots. Written by the AI scoring engine after each recalculation.

```sql
CREATE TABLE health_score_history (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID         NOT NULL REFERENCES users(id),
  score               SMALLINT     NOT NULL CHECK (score BETWEEN 0 AND 100),
  segment             VARCHAR(30)  NOT NULL,
  delta               SMALLINT,                -- change from previous score
  breakdown           JSONB        NOT NULL DEFAULT '{}',
  calculation_date    DATE         NOT NULL,
  calculated_at       TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX idx_score_history_user_date
  ON health_score_history(user_id, calculation_date DESC);
CREATE UNIQUE INDEX idx_score_history_user_daily
  ON health_score_history(user_id, calculation_date);
```

**`breakdown` JSONB shape:**
```json
{
  "activity":    28,
  "consistency": 24,
  "progress":    20,
  "model_version": "v2.1.0"
}
```

---

### 2.5 `missions`

Mission definitions, managed by affiliate admins via the admin portal.

```sql
CREATE TABLE missions (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id              UUID         NOT NULL REFERENCES affiliates(id),
  title                     VARCHAR(200) NOT NULL,
  description               TEXT,
  type                      VARCHAR(50)  NOT NULL,   -- 'streak' | 'threshold' | 'challenge'
  difficulty                VARCHAR(20)  NOT NULL,   -- 'easy' | 'medium' | 'hard'
  target_config             JSONB        NOT NULL,   -- mission-specific target params
  token_reward              INTEGER      NOT NULL DEFAULT 0 CHECK (token_reward >= 0),
  score_bonus               SMALLINT     NOT NULL DEFAULT 0,
  max_completions_per_user  SMALLINT     NOT NULL DEFAULT 1,
  active_from               TIMESTAMPTZ  NOT NULL,
  active_until              TIMESTAMPTZ,
  is_active                 BOOLEAN      NOT NULL DEFAULT true,
  created_by                UUID         REFERENCES admin_users(id),
  created_at                TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at                TIMESTAMPTZ  NOT NULL DEFAULT now(),
  deleted_at                TIMESTAMPTZ
);

CREATE INDEX idx_missions_affiliate_active
  ON missions(affiliate_id, active_from, active_until)
  WHERE is_active = true AND deleted_at IS NULL;
```

**`target_config` JSONB examples:**
```json
// streak type
{ "metric": "steps", "daily_target": 6000, "duration_days": 7 }

// threshold type
{ "metric": "active_minutes", "total_target": 300, "window_days": 30 }

// challenge type (score improvement)
{ "score_improvement": 10, "window_days": 14 }
```

---

### 2.6 `user_missions`

Tracks each user's progress and status per mission.

```sql
CREATE TABLE user_missions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID         NOT NULL REFERENCES users(id),
  mission_id      UUID         NOT NULL REFERENCES missions(id),
  status          VARCHAR(30)  NOT NULL DEFAULT 'active',
                  -- 'active' | 'completed' | 'expired' | 'failed'
  progress        JSONB        NOT NULL DEFAULT '{}',
  started_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
  completed_at    TIMESTAMPTZ,
  expires_at      TIMESTAMPTZ,
  completion_count SMALLINT    NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX idx_user_missions_unique
  ON user_missions(user_id, mission_id);
CREATE INDEX idx_user_missions_status
  ON user_missions(user_id, status);
```

**`progress` JSONB shape:**
```json
{ "current": 3, "target": 7, "unit": "days", "last_updated": "2026-01-30" }
```

---

## 3. Token & Reward Tables

### 3.1 `token_transactions`

Authoritative ledger of all token movements. Immutable after insert.

```sql
CREATE TABLE token_transactions (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID         NOT NULL REFERENCES users(id),
  affiliate_id        UUID         NOT NULL REFERENCES affiliates(id),
  type                VARCHAR(30)  NOT NULL,
                      -- 'earn' | 'spend' | 'burn' | 'adjust' | 'expire'
  amount              INTEGER      NOT NULL,       -- positive = in, negative = out
  balance_after       INTEGER      NOT NULL,
  source              VARCHAR(50)  NOT NULL,
                      -- 'mission_complete' | 'score_improve' | 'redemption' | 'admin_adjust'
  source_ref          UUID,                        -- mission_id, redemption_id, etc.
  blockchain_tx_hash  VARCHAR(255),                -- on-chain tx reference
  memo                TEXT,
  created_at          TIMESTAMPTZ  NOT NULL DEFAULT now()
  -- NO updated_at — this table is immutable
);

CREATE INDEX idx_token_tx_user      ON token_transactions(user_id, created_at DESC);
CREATE INDEX idx_token_tx_affiliate ON token_transactions(affiliate_id, created_at DESC);
CREATE INDEX idx_token_tx_type      ON token_transactions(user_id, type, created_at DESC);
```

> **Integrity rule:** `balance_after` must always equal the previous row's `balance_after` + `amount` for the same `user_id`. Enforced at application layer + nightly reconciliation job.

---

### 3.2 `redemptions`

Token-to-financial-product redemption requests.

```sql
CREATE TABLE redemptions (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                 UUID         NOT NULL REFERENCES users(id),
  affiliate_id            UUID         NOT NULL REFERENCES affiliates(id),
  token_amount            INTEGER      NOT NULL CHECK (token_amount > 0),
  krw_equivalent          INTEGER      NOT NULL,   -- KRW value at time of request
  token_rate_at_request   NUMERIC(10,4) NOT NULL,  -- KRW per token
  destination_type        VARCHAR(50)  NOT NULL,
                          -- 'savings_deposit' | 'stock_micro_invest' | 'insurance_premium'
  destination_product_id  VARCHAR(255) NOT NULL,
  destination_account_ref TEXT,                    -- encrypted affiliate account reference
  status                  VARCHAR(30)  NOT NULL DEFAULT 'pending',
                          -- 'pending' | 'processing' | 'settled' | 'failed' | 'cancelled'
  token_transaction_id    UUID         REFERENCES token_transactions(id),
  settled_at              TIMESTAMPTZ,
  failed_reason           TEXT,
  created_at              TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at              TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX idx_redemptions_user   ON redemptions(user_id, created_at DESC);
CREATE INDEX idx_redemptions_status ON redemptions(status, created_at);
```

---

## 4. SDUI & Configuration Tables

### 4.1 `sdui_configs`

Server-driven UI layout definitions per affiliate and screen.

```sql
CREATE TABLE sdui_configs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id    UUID         NOT NULL REFERENCES affiliates(id),
  screen_id       VARCHAR(100) NOT NULL,  -- 'home' | 'missions' | 'rewards' | 'profile'
  version         VARCHAR(50)  NOT NULL,
  layout          JSONB        NOT NULL,
  is_active       BOOLEAN      NOT NULL DEFAULT true,
  published_at    TIMESTAMPTZ,
  created_by      UUID         REFERENCES admin_users(id),
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX idx_sdui_active_screen
  ON sdui_configs(affiliate_id, screen_id)
  WHERE is_active = true;
```

---

## 5. Admin & Auth Tables

### 5.1 `admin_users`

Operators of the admin portal.

```sql
CREATE TABLE admin_users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id    UUID         REFERENCES affiliates(id),  -- NULL = group admin
  email           VARCHAR(255) NOT NULL UNIQUE,
  role            VARCHAR(50)  NOT NULL,
                  -- 'group_admin' | 'affiliate_admin' | 'analyst' | 'read_only'
  is_active       BOOLEAN      NOT NULL DEFAULT true,
  last_login_at   TIMESTAMPTZ,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
  deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_admin_users_affiliate ON admin_users(affiliate_id) WHERE deleted_at IS NULL;
```

---

### 5.2 `audit_logs`

Immutable log of all admin and system actions for compliance.

```sql
CREATE TABLE audit_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id        UUID,                    -- admin_user_id or NULL for system
  actor_type      VARCHAR(30) NOT NULL,    -- 'admin' | 'system' | 'api'
  action          VARCHAR(100) NOT NULL,   -- e.g. 'mission.created', 'token.adjusted'
  target_type     VARCHAR(50),             -- 'mission' | 'user' | 'redemption'
  target_id       UUID,
  affiliate_id    UUID REFERENCES affiliates(id),
  payload         JSONB,                   -- before/after state snapshot
  ip_address      INET,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
  -- Immutable: no updated_at, no deleted_at
) PARTITION BY RANGE (created_at);

CREATE TABLE audit_logs_2026_q1 PARTITION OF audit_logs
  FOR VALUES FROM ('2026-01-01') TO ('2026-04-01');

CREATE INDEX idx_audit_logs_actor  ON audit_logs(actor_id, created_at DESC);
CREATE INDEX idx_audit_logs_target ON audit_logs(target_type, target_id, created_at DESC);
```

---

## 6. Redis Key Schema

All Redis keys follow the pattern: `{service}:{entity}:{id}:{field}`

| Key Pattern | TTL | Description |
|---|---|---|
| `health:score:{user_id}` | 3600s | Cached current score + segment |
| `health:score:history:{user_id}:{period}` | 300s | Score history response |
| `sdui:screen:{affiliate_id}:{screen_id}` | 300s | SDUI layout config |
| `token:balance:{user_id}` | 60s | Real-time token balance |
| `session:{token_jti}` | 3600s | JWT session (for revocation) |
| `ratelimit:{endpoint}:{user_id}` | 60s | Sliding window rate limit counter |
| `mission:progress:{user_id}:{mission_id}` | 300s | Cached mission progress |

---

## 7. Blockchain Ledger Schema

The permissioned blockchain stores a tamper-proof record of all token transactions and redemption settlements.

### Token Transaction Record

```json
{
  "tx_hash":      "0xabc123...",
  "block_number": 18420,
  "timestamp":    "2026-01-30T18:00:00Z",
  "type":         "EARN",
  "user_ref":     "hash(user_id + salt)",
  "affiliate_ref": "hanwha-life",
  "amount":       50,
  "source":       "mission_complete",
  "source_ref":   "msn_001",
  "prev_tx_hash": "0xdef456..."
}
```

> **Privacy:** `user_ref` is a one-way hash of `user_id + platform_salt`. Raw user IDs are never stored on-chain.

### Redemption Settlement Record

```json
{
  "tx_hash":          "0xghi789...",
  "block_number":     18501,
  "timestamp":        "2026-01-31T10:00:00Z",
  "type":             "REDEMPTION_SETTLED",
  "redemption_id":    "rdm_jkl012",
  "user_ref":         "hash(user_id + salt)",
  "tokens_burned":    100,
  "krw_equivalent":   1000,
  "destination_type": "savings_deposit",
  "settlement_ref":   "affiliate-tx-id-from-bank"
}
```

---

## 8. Entity Relationship Diagram

```
affiliates ──────────────── users
    │                         │
    │                    health_events
    │                    health_score_history
    │                    user_missions ─── missions
    │                    token_transactions
    │                    redemptions
    │
    ├── sdui_configs
    ├── admin_users ─── audit_logs
    └── missions
```

---

## 9. Migration Strategy

| Rule | Detail |
|---|---|
| Tool | Flyway (versioned migrations) |
| Naming | `V{version}__{description}.sql` e.g. `V001__create_users.sql` |
| Backward compatibility | All schema changes must be backward compatible for one release cycle |
| Column removal | Deprecated columns remain for one release, removed in the next |
| Zero-downtime | Add columns as nullable first; backfill; add NOT NULL constraint separately |
| Rollback | Every migration has a corresponding undo script |

---

## 10. Data Retention Policy

| Table | Retention | Action |
|---|---|---|
| `health_events` | 3 years | Archive to cold storage → delete |
| `health_score_history` | 5 years | Archive to data warehouse |
| `token_transactions` | 7 years | Legal/financial compliance — never delete |
| `redemptions` | 7 years | Legal/financial compliance — never delete |
| `audit_logs` | 7 years | Compliance — never delete |
| `users` (soft-deleted) | 30 days post-deletion | Hard delete after grace period |
| Blockchain records | Indefinite | Immutable by design |

---

## Change Log

| Version | Date | Notes |
|---|---|---|
| v1.0 | 2026.01 | Initial schema definition |

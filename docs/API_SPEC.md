# API_SPEC.md — API Specification

> Project: AI Healthcare & Blockchain Reward Platform
> Version: v1.0 | Base URL: `https://api.healthreward.internal/v1`

---

## 1. Overview

### Architecture

All APIs follow **RESTful** conventions. Internal service-to-service calls use gRPC. The AI scoring engine exposes a dedicated async endpoint due to computation latency.

```
Client (Mobile SDK / Admin Portal)
        │
        ▼
  API Gateway (rate limiting, auth, routing)
        │
  ┌─────┴──────────────────────────────────┐
  │              │              │           │
User Service  Health Service  Reward     Admin
              + AI Engine     Service    Service
                                │
                         Blockchain Node
```

### Conventions

| Convention | Detail |
|---|---|
| Protocol | HTTPS only (TLS 1.3+) |
| Format | JSON (`Content-Type: application/json`) |
| Auth | Bearer JWT (`Authorization: Bearer <token>`) |
| Timestamps | ISO 8601 UTC (`2026-01-30T09:00:00Z`) |
| IDs | UUID v4 |
| Pagination | Cursor-based (`cursor`, `limit`, max 100) |
| Errors | RFC 7807 Problem Details |

### Standard Error Response

```json
{
  "type": "https://api.healthreward.internal/errors/not-found",
  "title": "Resource Not Found",
  "status": 404,
  "detail": "User with id 'abc-123' does not exist.",
  "instance": "/v1/users/abc-123"
}
```

### Common Error Codes

| Status | Code | Meaning |
|---|---|---|
| 400 | `INVALID_REQUEST` | Malformed request body or params |
| 401 | `UNAUTHORIZED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Valid token, insufficient permissions |
| 404 | `NOT_FOUND` | Resource does not exist |
| 409 | `CONFLICT` | Duplicate resource or state conflict |
| 422 | `UNPROCESSABLE` | Validation failed |
| 429 | `RATE_LIMITED` | Too many requests |
| 503 | `SERVICE_UNAVAILABLE` | Downstream dependency unavailable |

---

## 2. Authentication

### POST `/auth/token`

Exchange credentials for a JWT access token.

**Request**
```json
{
  "affiliate_id": "hanwha-life",
  "user_id": "usr_abc123",
  "grant_type": "sdk_credential",
  "credential": "<signed_sdk_token>"
}
```

**Response `200`**
```json
{
  "access_token": "eyJhbGci...",
  "token_type": "Bearer",
  "expires_in": 3600,
  "refresh_token": "dGhpcyBpcyBh..."
}
```

### POST `/auth/refresh`

**Request**
```json
{ "refresh_token": "dGhpcyBpcyBh..." }
```

**Response `200`** — same shape as `/auth/token`

---

## 3. User Service

### POST `/users`

Register a new user via the SDK.

**Request**
```json
{
  "affiliate_id": "hanwha-life",
  "external_user_id": "affiliate-side-user-id",
  "device_os": "ios",
  "device_id": "uuid-of-device",
  "consent": {
    "health_data": true,
    "marketing": false,
    "consented_at": "2026-01-30T09:00:00Z"
  }
}
```

**Response `201`**
```json
{
  "user_id": "usr_abc123",
  "affiliate_id": "hanwha-life",
  "created_at": "2026-01-30T09:00:00Z"
}
```

---

### GET `/users/{user_id}`

Retrieve user profile and current health score.

**Response `200`**
```json
{
  "user_id": "usr_abc123",
  "affiliate_id": "hanwha-life",
  "health_score": {
    "current": 72,
    "previous": 65,
    "delta": 7,
    "segment": "active",
    "updated_at": "2026-01-30T06:00:00Z"
  },
  "token_balance": 340,
  "streak_days": 12,
  "created_at": "2026-01-01T00:00:00Z"
}
```

**Score Segments**

| Segment | Score Range |
|---|---|
| `inactive` | 0–29 |
| `developing` | 30–49 |
| `active` | 50–74 |
| `high_performer` | 75–89 |
| `elite` | 90–100 |

---

### DELETE `/users/{user_id}`

Soft-delete user data (GDPR / personal data act compliance).

**Response `204`** — No content

---

## 4. Health Data Service

### POST `/health/events`

Ingest raw health events from the SDK. Designed for batch submission.

**Request**
```json
{
  "user_id": "usr_abc123",
  "events": [
    {
      "type": "steps",
      "value": 8420,
      "recorded_at": "2026-01-30T07:30:00Z",
      "source": "apple_health"
    },
    {
      "type": "active_minutes",
      "value": 45,
      "recorded_at": "2026-01-30T07:30:00Z",
      "source": "apple_health"
    }
  ]
}
```

**Supported Event Types**

| Type | Unit | Description |
|---|---|---|
| `steps` | count | Daily step count |
| `active_minutes` | minutes | Minutes of elevated activity |
| `distance_km` | km | Distance traveled |
| `calories_active` | kcal | Active calories burned |
| `sleep_hours` | hours | Total sleep duration |
| `heart_rate_resting` | bpm | Resting heart rate |

**Response `202`**
```json
{
  "batch_id": "batch_xyz789",
  "accepted": 2,
  "rejected": 0,
  "score_recalculation": "queued"
}
```

> Score recalculation is async. Subscribe to webhook `health.score.updated` for result.

---

### GET `/health/score/{user_id}`

Get current and historical health scores.

**Query Params**

| Param | Type | Default | Description |
|---|---|---|---|
| `period` | `7d` \| `30d` \| `90d` | `30d` | History window |
| `include_breakdown` | boolean | `false` | Include sub-score components |

**Response `200`**
```json
{
  "user_id": "usr_abc123",
  "current_score": 72,
  "baseline": 60,
  "delta_from_baseline": 12,
  "segment": "active",
  "history": [
    { "date": "2026-01-29", "score": 71 },
    { "date": "2026-01-30", "score": 72 }
  ],
  "breakdown": {
    "activity": 28,
    "consistency": 24,
    "progress": 20
  }
}
```

---

### POST `/health/ai/nutrition` *(Phase 2)*

Analyze a meal photo or text input.

**Request** (`multipart/form-data`)
```
image:        <binary image file>  — OR —
description:  "Grilled chicken, brown rice, broccoli"
meal_time:    "lunch"
```

**Response `200`**
```json
{
  "analysis_id": "anl_abc123",
  "calories_estimated": 520,
  "macros": {
    "protein_g": 42,
    "carbs_g": 55,
    "fat_g": 12
  },
  "score_impact": "+2 pts estimated",
  "recommendations": [
    "Consider adding leafy greens for micronutrient balance."
  ]
}
```

---

### POST `/health/ai/face-scan` *(Phase 2)*

Estimate wellness indicators from a facial scan.

**Request** (`multipart/form-data`)
```
image: <binary image — face front-facing>
```

**Response `200`**
```json
{
  "scan_id": "scn_def456",
  "wellness_indicators": {
    "fatigue_level": "low",
    "stress_index": 32,
    "confidence": 0.81
  },
  "note": "Indicative only. Not a medical diagnosis."
}
```

> ⚠️ Face scan data is never persisted. Processed in-memory and discarded after response.

---

## 5. Mission Service

### GET `/missions`

List missions available to a user.

**Query Params**

| Param | Type | Default |
|---|---|---|
| `user_id` | string | required |
| `status` | `available` \| `active` \| `completed` \| `all` | `available` |
| `limit` | number | 20 |
| `cursor` | string | — |

**Response `200`**
```json
{
  "missions": [
    {
      "mission_id": "msn_001",
      "title": "7-Day Walking Streak",
      "description": "Walk 6,000+ steps every day for 7 days.",
      "type": "streak",
      "difficulty": "medium",
      "token_reward": 50,
      "score_bonus": 5,
      "progress": {
        "current": 3,
        "target": 7,
        "unit": "days"
      },
      "status": "active",
      "expires_at": "2026-02-06T23:59:59Z"
    }
  ],
  "next_cursor": "eyJpZCI6Im1zbl8w...",
  "total": 8
}
```

---

### POST `/missions/{mission_id}/complete`

Trigger mission completion check. Server validates progress before granting reward.

**Request**
```json
{ "user_id": "usr_abc123" }
```

**Response `200`**
```json
{
  "mission_id": "msn_001",
  "status": "completed",
  "tokens_awarded": 50,
  "score_delta": 5,
  "transaction_id": "txn_ghi789",
  "completed_at": "2026-01-30T18:00:00Z"
}
```

**Response `409`** — Mission already completed or not yet eligible

---

## 6. Token & Reward Service

### GET `/tokens/balance/{user_id}`

**Response `200`**
```json
{
  "user_id": "usr_abc123",
  "balance": 340,
  "lifetime_earned": 1280,
  "lifetime_spent": 940,
  "pending": 50,
  "currency_equivalent": {
    "krw": 3400,
    "rate_per_token": 10,
    "rate_updated_at": "2026-01-30T00:00:00Z"
  }
}
```

---

### GET `/tokens/transactions`

Paginated transaction history.

**Query Params**

| Param | Type | Default |
|---|---|---|
| `user_id` | string | required |
| `type` | `earn` \| `spend` \| `all` | `all` |
| `limit` | number | 20 |
| `cursor` | string | — |

**Response `200`**
```json
{
  "transactions": [
    {
      "transaction_id": "txn_ghi789",
      "type": "earn",
      "amount": 50,
      "source": "mission_complete",
      "source_ref": "msn_001",
      "balance_after": 340,
      "blockchain_tx_hash": "0xabc123...",
      "created_at": "2026-01-30T18:00:00Z"
    }
  ],
  "next_cursor": "eyJ0eCI6InR4bl8w..."
}
```

---

### POST `/tokens/redeem`

Redeem tokens for a financial product.

**Request**
```json
{
  "user_id": "usr_abc123",
  "amount": 100,
  "destination": {
    "type": "savings_deposit",
    "affiliate_product_id": "hanwha-bank-savings-001",
    "affiliate_account_ref": "encrypted-account-ref"
  }
}
```

**Destination Types**

| Type | Description |
|---|---|
| `savings_deposit` | Transfer to bank savings/deposit product |
| `stock_micro_invest` | Fractional stock purchase via securities affiliate |
| `insurance_premium` | Apply toward insurance premium payment |

**Response `202`**
```json
{
  "redemption_id": "rdm_jkl012",
  "status": "processing",
  "tokens_deducted": 100,
  "estimated_krw": 1000,
  "estimated_completion": "2026-01-31T00:00:00Z"
}
```

---

## 7. Server-Driven UI (SDUI) Service

### GET `/sdui/screen/{screen_id}`

Fetch the layout configuration for a screen.

**Path Params:** `screen_id` — e.g., `home`, `missions`, `rewards`, `profile`

**Query Params:** `user_id`, `affiliate_id`, `app_version`, `os`

**Response `200`**
```json
{
  "screen_id": "home",
  "version": "20260130-001",
  "layout": [
    {
      "component": "score_widget",
      "variant": "default",
      "order": 0,
      "visible": true,
      "props": {
        "show_delta": true,
        "show_segment_label": true
      }
    },
    {
      "component": "mission_card",
      "variant": "featured",
      "order": 1,
      "visible": true,
      "props": {
        "mission_id": "msn_001",
        "highlight": true
      }
    },
    {
      "component": "content_banner",
      "variant": "compact",
      "order": 2,
      "visible": true,
      "props": {
        "title": "New: AI Nutrition Analysis",
        "cta_label": "Try Now",
        "cta_action": "navigate",
        "cta_destination": "/nutrition"
      }
    }
  ],
  "cache_ttl_seconds": 300
}
```

---

## 8. Admin Service

> All admin endpoints require `role: admin | affiliate_admin` in JWT claims.

### GET `/admin/users`

Paginated user list with filters.

**Query Params:** `affiliate_id`, `segment`, `score_min`, `score_max`, `cursor`, `limit`

---

### GET `/admin/analytics/overview`

Platform KPI summary.

**Query Params:** `affiliate_id`, `period` (`7d` | `30d` | `90d`)

**Response `200`**
```json
{
  "period": "30d",
  "affiliate_id": "hanwha-life",
  "mau": 48200,
  "mission_participation_rate": 0.43,
  "avg_score_delta": 4.2,
  "tokens_issued": 2400000,
  "tokens_redeemed": 980000,
  "redemption_rate": 0.41
}
```

---

### POST `/admin/missions`

Create a new mission.

**Request**
```json
{
  "affiliate_id": "hanwha-life",
  "title": "Spring Walking Challenge",
  "description": "Walk 8,000 steps daily for 14 days.",
  "type": "streak",
  "difficulty": "hard",
  "token_reward": 120,
  "score_bonus": 8,
  "target": { "metric": "steps", "value": 8000, "duration_days": 14 },
  "active_from": "2026-03-01T00:00:00Z",
  "active_until": "2026-03-31T23:59:59Z",
  "max_completions_per_user": 1
}
```

**Response `201`** — Returns created mission object with `mission_id`

---

### PUT `/admin/missions/{mission_id}`

Update mission. Only `title`, `description`, `active_until`, `visible` are mutable after creation.

---

### DELETE `/admin/missions/{mission_id}`

Soft-delete. Active users mid-mission are allowed to complete within 48 hours.

---

## 9. Webhooks

Register webhooks via admin portal. All events are signed with `X-Signature-SHA256`.

### Event Catalog

| Event | Trigger |
|---|---|
| `health.score.updated` | Score recalculated after data ingestion |
| `mission.completed` | User completes a mission |
| `token.earned` | Tokens issued to user |
| `token.redeemed` | Redemption request submitted |
| `token.redemption.settled` | Redemption finalized by affiliate system |

### Payload Shape

```json
{
  "event": "mission.completed",
  "event_id": "evt_mno345",
  "occurred_at": "2026-01-30T18:00:00Z",
  "data": {
    "user_id": "usr_abc123",
    "affiliate_id": "hanwha-life",
    "mission_id": "msn_001",
    "tokens_awarded": 50
  }
}
```

### Retry Policy

Failed deliveries are retried with exponential backoff: 1m → 5m → 30m → 2h → 24h. After 5 failures, the event is moved to dead-letter queue and an alert is raised.

---

## 10. Rate Limits

| Endpoint Group | Limit |
|---|---|
| Auth (`/auth/*`) | 20 req / min per IP |
| Health data ingest (`/health/events`) | 60 req / min per user |
| Score read (`/health/score/*`) | 120 req / min per user |
| Mission & token reads | 120 req / min per user |
| Token redemption (`/tokens/redeem`) | 10 req / min per user |
| Admin endpoints | 300 req / min per affiliate |
| AI endpoints (Nutrition, Face Scan) | 10 req / min per user |

Rate limit headers returned on every response:
```
X-RateLimit-Limit: 120
X-RateLimit-Remaining: 87
X-RateLimit-Reset: 1706601660
```

---

## Change Log

| Version | Date | Notes |
|---|---|---|
| v1.0 | 2026.01 | Initial API specification |

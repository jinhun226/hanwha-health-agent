# ARCHITECTURE.md — System Architecture & Design Specification

> Project: AI-Powered Healthcare & Blockchain Reward Platform
> Version: v1.0 | Created: 2026.05
> Status: Phase 2 Design Complete

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Token Economy Model](#2-token-economy-model)
3. [Smart Contract Design](#3-smart-contract-design)
4. [SDK Structure](#4-sdk-structure)
5. [Infrastructure Design](#5-infrastructure-design)
6. [AI Scoring Model](#6-ai-scoring-model)
7. [SDUI Schema & Contract](#7-sdui-schema--contract)
8. [Admin Portal Sitemap](#8-admin-portal-sitemap)
9. [Key Decisions Log](#9-key-decisions-log)

---

## 1. Architecture Overview

### System Topology

```
Client (Mobile SDK / Admin Portal)
        │
        ▼
  API Gateway (auth / rate limiting / routing)
        │
  ┌─────┴──────────────────────────────────────┐
  │         │           │           │           │
User     Health      Reward      Admin        SDUI
Service  Service     Service     Service     Service
         + AI
         Engine
                         │
                  Blockchain Node
                  (Hyperledger Besu)
```

### Technology Stack

| Layer | Technology | Decision Rationale |
|---|---|---|
| Mobile SDK | iOS (Swift) / Android (Kotlin) | Native for HealthKit / Health Connect |
| Backend | Go | Performance, concurrency, blockchain ecosystem |
| AI Engine | Python | ML model ecosystem |
| Blockchain | Hyperledger Besu | EVM-compatible, permissioned, enterprise references |
| Consensus | PBFT | Financial-grade finality, future decentralization path |
| Database | PostgreSQL 16 | Relational integrity, partitioning for health events |
| Cache | Redis 7 | Score cache, session, rate limiting |
| Infra | Kubernetes | Vendor-agnostic, domestic region required |

### API Conventions

| Convention | Detail |
|---|---|
| Protocol | HTTPS only (TLS 1.3+) |
| Format | JSON (`Content-Type: application/json`) |
| Auth | Bearer JWT |
| Timestamps | ISO 8601 UTC |
| IDs | UUID v4 |
| Pagination | Cursor-based |
| Errors | RFC 7807 Problem Details |

---

## 2. Token Economy Model

### Design Principles

- Phase 1: Closed permissioned system — operates like app points
- Phase 2: USD-pegged stablecoin, accessible to all group customers
- ERC-20 compatible interface from day one to enable future migration

### Earning Structure

| Action | Reward | Notes |
|---|---|---|
| Mission complete (easy) | 10 tokens | |
| Mission complete (medium) | 30 tokens | |
| Mission complete (hard) | 50 tokens | |
| Score improvement (1–5 pts) | 5 tokens | |
| Score improvement (6–10 pts) | 15 tokens | |
| Score improvement (11+ pts) | 20 tokens | |
| Streak bonus (7 days) | 10 tokens | |
| **Daily maximum** | **50 tokens** | Excess auto-blocked |

### Token Value

| Phase | Rate | Status |
|---|---|---|
| PoC | 1 token = 10 KRW | Provisional — confirm post-PoC |
| Post-PoC | TBD based on data | Q-003 open |
| Phase 2 | USD-pegged stablecoin | 1:1 USD reserve backing |

### Burn Rules

- Redemption to financial product → immediate burn
- Unused tokens after 2 years → auto-burn
- All burns recorded on-chain as `BURN` type

### Redemption Destinations

| Type | Description |
|---|---|
| `savings_deposit` | Transfer to bank savings/deposit product |
| `stock_micro_invest` | Fractional stock purchase via securities affiliate |
| `insurance_premium` | Apply toward insurance premium payment |

### Phase 2 Stablecoin Conversion Path

```
Phase 1 (now)                Phase 2 (future)
─────────────                ────────────────
Internal token         →     Bridge contract
(permissioned chain)         ↓
                             USD reserve pool (1:1 backing)
                             ↓
                             External stablecoin circulation
                             (all group customers)
```

Preparation required in Phase 1:
- Token contract built with ERC-20 compatible interface
- Total supply tracking built-in
- Bridge contract slot reserved in `BridgeVault.sol`

---

## 3. Smart Contract Design

### Contract Overview

```
Backend server ──────────────────┐
                                 ▼
Admin ───────────────→  TokenController.sol  ←──── setDailyCap / policy
                              │         │
                              ▼         ▼
                     HealthToken.sol   BridgeVault.sol
                     (ERC-20 ledger)   (Phase 2 — inactive)
```

### Contract 1: `HealthToken.sol`

Pure token ledger. Only manages balances.

```solidity
// SPDX-License-Identifier: MIT
// contracts/HealthToken.sol

contract HealthToken {
    string public name = "Health Token";
    string public symbol = "HLT";
    uint8 public decimals = 0;        // Integer only — 1 token = 1 token
    uint256 public totalSupply;

    address public controller;        // Only TokenController can mint/burn

    mapping(address => uint256) public balanceOf;

    event Transfer(address indexed from, address indexed to, uint256 amount);
    event Mint(address indexed to, uint256 amount);
    event Burn(address indexed from, uint256 amount);

    modifier onlyController() {
        require(msg.sender == controller, "Not authorized");
        _;
    }

    function mint(address to, uint256 amount) external onlyController {
        totalSupply += amount;
        balanceOf[to] += amount;
        emit Mint(to, amount);
    }

    function burn(address from, uint256 amount) external onlyController {
        require(balanceOf[from] >= amount, "Insufficient balance");
        totalSupply -= amount;
        balanceOf[from] -= amount;
        emit Burn(from, amount);
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        require(balanceOf[msg.sender] >= amount, "Insufficient balance");
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        emit Transfer(msg.sender, to, amount);
        return true;
    }
}
```

Key decisions:
- `decimals = 0` — integer-only operation, rate multiplication at stablecoin conversion
- `onlyController` — backend cannot mint directly, must go through TokenController

---

### Contract 2: `TokenController.sol`

All business logic lives here — daily cap, issuance rules, redemption.

```solidity
// contracts/TokenController.sol

contract TokenController {
    HealthToken public token;
    address public admin;

    uint256 public dailyCap = 50;                        // Q-005 resolved value
    mapping(address => uint256) public dailyEarned;
    mapping(address => uint256) public lastEarnDate;

    event RewardIssued(address indexed user, uint256 amount, string source);
    event TokensRedeemed(address indexed user, uint256 amount, string destination);
    event DailyCapUpdated(uint256 newCap);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Not admin");
        _;
    }

    function issueReward(
        address user,
        uint256 amount,
        string calldata source    // "mission_complete" | "score_improve" | "streak"
    ) external onlyAdmin {
        _resetDailyIfNeeded(user);
        uint256 remaining = dailyCap - dailyEarned[user];
        uint256 actual = amount > remaining ? remaining : amount;
        require(actual > 0, "Daily cap reached");

        dailyEarned[user] += actual;
        token.mint(user, actual);
        emit RewardIssued(user, actual, source);
    }

    function redeemTokens(
        address user,
        uint256 amount,
        string calldata destination
    ) external onlyAdmin {
        token.burn(user, amount);     // Immediate burn on redemption
        emit TokensRedeemed(user, amount, destination);
        // Actual financial processing handled by backend after event
    }

    function setDailyCap(uint256 newCap) external onlyAdmin {
        dailyCap = newCap;
        emit DailyCapUpdated(newCap);
    }

    function _resetDailyIfNeeded(address user) internal {
        uint256 today = block.timestamp / 1 days;
        if (lastEarnDate[user] < today) {
            dailyEarned[user] = 0;
            lastEarnDate[user] = today;
        }
    }
}
```

---

### Contract 3: `BridgeVault.sol`

Inactive in Phase 1. Reserved slot for Phase 2 stablecoin conversion.

```solidity
// contracts/BridgeVault.sol

contract BridgeVault {
    HealthToken public token;
    address public admin;

    bool public bridgeActive = false;        // Inactive until Phase 2
    uint256 public lockedSupply;
    uint256 public usdRate;                  // Basis points: 1000 = $0.01 per token

    event BridgeActivated();
    event TokensLocked(address indexed user, uint256 amount);
    event RateUpdated(uint256 newRate);

    modifier onlyWhenActive() {
        require(bridgeActive, "Bridge not active");
        _;
    }

    function activateBridge(uint256 initialRate) external onlyAdmin {
        bridgeActive = true;
        usdRate = initialRate;
        emit BridgeActivated();
    }

    function lockTokens(address user, uint256 amount) external onlyWhenActive {
        token.burn(user, amount);
        lockedSupply += amount;
        emit TokensLocked(user, amount);
        // External stablecoin minting handled by off-chain oracle
    }

    function setRate(uint256 newRate) external onlyAdmin {
        usdRate = newRate;
        emit RateUpdated(newRate);
    }
}
```

---

## 4. SDK Structure

### Four-Layer Architecture

```
┌─────────────────────────────────────────┐
│         Affiliate App                   │  ← 계열사 앱
├─────────────────────────────────────────┤
│         Brand Config Layer              │  ← 색상 / 로고 / 토큰명 주입
├─────────────────────────────────────────┤
│         UI Component Layer (SDUI)       │  ← ScoreWidget / MissionCard / ...
├─────────────────────────────────────────┤
│         Core Layer (Business Logic)     │  ← HealthDataManager / ScoreEngine / ...
├─────────────────────────────────────────┤
│         Platform Layer                  │  ← HealthKit / Health Connect / Keychain
└─────────────────────────────────────────┘
```

### Core Layer Modules

#### `HealthDataManager`
```
Role: Collect data from HealthKit / Health Connect → submit to server
Methods:
  - requestPermission()         // Request user permission
  - startBackgroundSync()       // Start background auto-collection
  - fetchTodayEvents()          // Fetch today's data immediately
  - submitBatch(events)         // POST /health/events
```

#### `ScoreEngine`
```
Role: Fetch score from server and maintain local cache
Methods:
  - getCurrentScore()           // GET /health/score/{user_id}
  - getHistory(period)          // 30d / 7d / 90d
  - subscribeToUpdates()        // Refresh UI on health.score.updated webhook
```

#### `MissionManager`
```
Role: Mission list, progress tracking, completion handling
Methods:
  - getAvailableMissions()      // GET /missions?status=available
  - getActiveMissions()         // GET /missions?status=active
  - completeMission(missionId)  // POST /missions/{id}/complete
  - observeProgress(missionId)  // Real-time progress binding
```

#### `TokenManager`
```
Role: Balance, transaction history, redemption
Methods:
  - getBalance()                // GET /tokens/balance/{user_id}
  - getTransactions(cursor)     // GET /tokens/transactions
  - redeem(amount, destination) // POST /tokens/redeem
```

### UI Component Layer

| Component | Variants | Description |
|---|---|---|
| `ScoreWidget` | default, compact | Score ring + delta + segment label |
| `MissionCard` | default, featured, compact | Progress bar + token reward |
| `TokenBadge` | sm, md, lg | Balance display |
| `ContentBanner` | default, compact | Promotion banner with CTA |
| `MetricBlock` | default | Single metric with trend |
| `SDUIRenderer` | — | Renders server-driven layout |

### SDUIRenderer Rules

```
- Unknown component type → silently skip (no crash)
- visible: false → do not render
- Sort by order ascending
- Cache locally for cache_ttl_seconds
```

### Affiliate Integration

Affiliates only need three steps:

**Step 1** — Add SDK package (CocoaPods / Gradle)

**Step 2** — Call `configure()` with brand settings:

```swift
// iOS
HealthRewardSDK.configure(
    affiliateId: "hanwha-life",
    brandConfig: BrandConfig(
        primaryColor: "#E8002D",
        logoUrl: "https://...",
        tokenName: "한화 코인",
        appVersion: "1.0.0"
    ),
    credential: signedSDKToken
)
```

```kotlin
// Android
HealthRewardSDK.configure(
    context = this,
    affiliateId = "hanwha-securities",
    brandConfig = BrandConfig(
        primaryColor = "#0066CC",
        logoUrl = "https://...",
        tokenName = "한화 포인트"
    ),
    credential = signedSDKToken
)
```

**Step 3** — Insert `SDUIRenderer` view into target screen

Everything else (data collection, scoring, missions, tokens) is handled internally by the SDK.

---

## 5. Infrastructure Design

### Environment Configuration

| Environment | Purpose | Scale |
|---|---|---|
| `prod` | Live service | Full spec, Auto Scaling |
| `staging` | Affiliate integration testing, QA | 50% of prod |
| `dev` | Development, unit testing | Minimal spec |

> All environments must use **domestic Korean region servers** (PIPA + FSC regulation).

### Service Container Structure

```
services/
├── user-service/         # Go
├── health-service/       # Go + Python (AI scoring)
├── reward-service/       # Go
├── admin-service/        # Go
├── sdui-service/         # Go
└── blockchain-node/      # Hyperledger Besu (Java)
```

Kubernetes rules:
- All services: minimum 2 replicas (no single point of failure)
- Blockchain nodes: 3 nodes (PBFT minimum)
- Health check + readiness probe required on all pods

### Database Setup

```
PostgreSQL 16
├── Primary (writes)
└── Read Replica × 1 (read distribution)

Redis 7 Cluster
├── Cache (score, SDUI, mission progress)
├── Session token management
└── Rate limit counters
```

### Blockchain Node Topology

```
Node 1 (Primary validator)   ─┐
Node 2 (Secondary validator) ─┼─ PBFT consensus
Node 3 (DR region validator) ─┘
```

PBFT requires 2/3+ nodes operational. With 3 nodes, 1 failure is tolerated.
Node 3 is placed in the DR region — satisfies both PBFT and DR requirements simultaneously.

### CI/CD Pipeline

```
GitHub Push
    │
    ▼
GitHub Actions
    ├── 1. Unit tests
    ├── 2. Integration tests
    ├── 3. Docker build
    ├── 4. Security scan (Trivy)
    └── 5. Deploy
          ├── main branch  → staging (automatic)
          └── tag (v*)     → prod (manual approval required)
```

Deployment strategy: **Blue/Green** — new version runs in parallel, traffic switches on approval, instant rollback on failure.

### Monitoring Stack

| Concern | Tool |
|---|---|
| Logs | Structured JSON → centralized log aggregator |
| Metrics | Prometheus → Grafana dashboard |
| Alerts | Threshold breach → Slack / PagerDuty |
| APM | Distributed tracing (Jaeger / OpenTelemetry) |
| Security | Anomaly detection, automated alerting |

### Disaster Recovery

| Target | Value | Method |
|---|---|---|
| RTO | ≤ 4 hours | Kubernetes cluster on standby in separate region |
| RPO | ≤ 1 hour | PostgreSQL streaming replication |
| Blockchain | No downtime | Node 3 in DR region maintains PBFT |

---

## 6. AI Scoring Model

### Core Principle

**Relative evaluation against personal baseline, not absolute targets.**

A user who normally walks 3,000 steps and reaches 5,000 scores higher on improvement than a regular 10,000-step walker hitting 5,000.

### Scoring Pipeline

```
Raw data collection
    ↓
Normalize (each metric → 0–100 scale, relative to personal baseline)
    ↓
Sub-score calculation
    ├── Activity score   (max 40 pts)
    ├── Consistency score (max 35 pts)
    └── Progress score   (max 25 pts)
    ↓
Final score (0–100)
    ↓
Segment classification
    ↓
Downstream use (missions / rewards / content targeting)
```

### Sub-score 1 — Activity (40 pts)

```
Inputs:  steps, active_minutes, calories_active (7-day average)

steps_score    = min(daily_steps / baseline_steps, 1.5) × 0.5      → max 20 pts
activity_score = min(active_minutes / 30, 1.5) × 0.3               → max 12 pts
calories_score = min(calories / baseline_calories, 1.5) × 0.2      → max 8 pts

Total = steps_score + activity_score + calories_score               → max 40 pts
```

### Sub-score 2 — Consistency (35 pts)

```
Inputs:  streak_days, activity log for past 30 days

streak_score    = min(streak_days / 14, 1.0) × 0.5                 → max 17.5 pts
frequency_score = (active_days / 30) × 0.5                         → max 17.5 pts

Total = streak_score + frequency_score                              → max 35 pts
```

### Sub-score 3 — Progress (25 pts)

```
Inputs:  current 30-day average vs previous 30-day average (baseline)

delta_ratio    = (current - baseline) / baseline
progress_score = clamp(delta_ratio × 100, -10, 25)                 → max 25 pts
                 (penalty of up to -10 pts for decline)
```

### Baseline Calculation Rules

```
New users (< 30 days of data):
  - Use segment average as temporary baseline
  - Switch to personal baseline after 30 days accumulated

Existing users:
  - Previous 30-day average as baseline
  - Updated daily via rolling window
```

### Recalculation Trigger

```
1. POST /health/events received → queued for async processing
2. Scoring engine processes queue (≤ 3s SLA)
3. Snapshot written to health_score_history table
4. users.current_score updated
5. Webhook health.score.updated fired
6. Redis cache refreshed (health:score:{user_id})
```

### Score Segments

| Segment | Range |
|---|---|
| `inactive` | 0–29 |
| `developing` | 30–49 |
| `active` | 50–74 |
| `high_performer` | 75–89 |
| `elite` | 90–100 |

---

## 7. SDUI Schema & Contract

### Supported Components

```json
// score_widget
{
  "component": "score_widget",
  "variant": "default" | "compact",
  "props": {
    "show_delta": true,
    "show_segment_label": true,
    "show_history_sparkline": false
  }
}

// mission_card
{
  "component": "mission_card",
  "variant": "default" | "featured" | "compact",
  "props": {
    "mission_id": "msn_001",
    "highlight": false
  }
}

// token_badge
{
  "component": "token_badge",
  "variant": "sm" | "md" | "lg",
  "props": {
    "show_lifetime": false
  }
}

// content_banner
{
  "component": "content_banner",
  "variant": "default" | "compact",
  "props": {
    "title": "string",
    "subtitle": "string | null",
    "cta_label": "string",
    "cta_action": "navigate" | "deeplink" | "dismiss",
    "cta_destination": "string"
  }
}

// metric_block
{
  "component": "metric_block",
  "variant": "default",
  "props": {
    "metric": "steps" | "active_minutes" | "streak_days",
    "show_trend": true
  }
}
```

### Server-Client Contract

| | Allowed |
|---|---|
| Server CAN | Change component order, show/hide (visible), change variant, change prop values |
| Server CANNOT | Override colors/fonts/spacing, force unknown component types, inject HTML/scripts |

Client behavior on unknown component type: **silently skip, no crash, no error UI.**

---

## 8. Admin Portal Sitemap

### Navigation Structure

```
Admin Portal
├── Dashboard
│   ├── MAU / DAU overview
│   ├── Token issuance / burn / redemption stats
│   └── Score distribution by segment
│
├── Users
│   ├── User list (filter by affiliate, segment, score range)
│   ├── User detail + activity history
│   └── Data deletion (GDPR / PIPA compliance)
│
├── Missions
│   ├── Mission list
│   ├── Mission create / edit
│   ├── SDUI screen editor
│   └── Report export
│
├── Rewards
│   ├── Transaction history
│   ├── Redemption status
│   └── Reward policy configuration
│
└── Settings
    ├── Admin account management
    ├── Affiliate configuration
    └── Webhook management
```

### Role Permissions

| Role | Access |
|---|---|
| `group_admin` | Full access — all affiliates |
| `affiliate_admin` | Own affiliate data only |
| `analyst` | Read-only |
| `read_only` | Dashboard and reports only |

---

## 9. Key Decisions Log

| # | Date | Decision | Rationale |
|---|---|---|---|
| 001 | 2026.01 | Design: dark-first, no light mode in v1 | Tesla/X minimalist aesthetic; maximizes data contrast |
| 002 | 2026.01 | Blockchain: permissioned network, point-style tokens | Minimizes regulatory risk; avoids cryptocurrency classification |
| 003 | 2026.01 | SDUI: layout server-controlled, styles client-controlled | Prevents brand inconsistency; enables real-time updates |
| 004 | 2026.01 | Health data: domestic servers only | Korean PIPA prohibits cross-border transfer |
| 005 | 2026.05 | Blockchain: custom self-built (no third-party vendor) | Full control over consensus, data model, upgrade cycle |
| 006 | 2026.05 | PoC subsidiary: deferred | Requires internal alignment; does not block architecture |
| 007 | 2026.05 | Blockchain: Go + Hyperledger Besu (EVM-compatible) | EVM compatibility preserves future public chain migration path |
| 008 | 2026.05 | Consensus: PBFT | Financial-grade finality; future decentralization path viable |
| 009 | 2026.05 | Daily token cap: 50 tokens | Conservative — prevents reward inflation |
| 010 | 2026.05 | Token value: 1 token = 10 KRW (provisional, confirm post-PoC) | Data-driven confirmation after PoC |
| 011 | 2026.05 | Future stablecoin: USD-pegged, ERC-20 compatible design | Bridge conversion path preserved from day one |
| 012 | 2026.05 | Smart contracts: HealthToken / TokenController / BridgeVault | Separation of concerns; BridgeVault inactive until Phase 2 |
| 013 | 2026.05 | Token decimals = 0 (integer) | Simplifies point operation; rate conversion at stablecoin switch |
| 014 | 2026.05 | SDK: 4-layer architecture | Platform / Core / UI / Brand layers cleanly separated |
| 015 | 2026.05 | Affiliate integration: single `configure()` entrypoint | Brand config injection enables full customization |
| 016 | 2026.05 | Infra: Kubernetes, domestic region | Vendor lock-in prevention; financial data residency compliance |
| 017 | 2026.05 | Deploy: Blue/Green, main→staging auto / tag→prod manual approval | Safe production deployment |
| 018 | 2026.05 | Blockchain nodes: 3-node, Node 3 in DR region | Satisfies PBFT consensus + DR simultaneously |
| 019 | 2026.05 | AI scoring: Activity(40) + Consistency(35) + Progress(25), personal baseline | Focus on individual improvement over absolute targets |
| 020 | 2026.05 | SDUI: server controls layout only, styles fixed on client | Brand consistency guaranteed across all affiliates |
| 021 | 2026.05 | Admin portal: 5 sections, 3-tier permission model | group / affiliate / analyst separation |

---

## Change Log

| Version | Date | Notes |
|---|---|---|
| v1.0 | 2026.05 | Initial architecture document — Phase 2 design complete |

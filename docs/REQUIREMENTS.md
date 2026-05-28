# REQUIREMENTS — AI-Powered Healthcare & Blockchain Reward Platform

> Version: v1.0 | Created: 2026.01

---

## 1. User Definitions

| User Type | Description |
|---|---|
| End User | Customers of Hanwha financial subsidiary apps who use the healthcare and reward services |
| Affiliate Operator | Subsidiary staff who configure and manage missions, reward policies, and content |
| Group Administrator | Group-level staff who oversee the entire platform and manage shared policies |
| Affiliate Developer | Mobile development teams integrating the shared SDK into subsidiary apps |

---

## 2. Functional Requirements

### FR-01 | Shared AI Healthcare SDK

| ID | Requirement | Priority |
|---|---|---|
| FR-01-01 | Provide a single SDK supporting both iOS and Android platforms | Must |
| FR-01-02 | Collect core health data (steps, activity) and transmit to server | Must |
| FR-01-03 | Ship built-in UI components for missions, rewards, and health score display | Must |
| FR-01-04 | Support Server-driven UI for dynamic screen and content control | Must |
| FR-01-05 | Plugin-style extensible architecture for adding new AI health features | Should |
| FR-01-06 | Allow per-affiliate brand customization (colors, logo, copy) | Should |

---

### FR-02 | AI Health Scoring Engine

| ID | Requirement | Priority |
|---|---|---|
| FR-02-01 | Calculate a 0–100 health score based on activity, steps, and consistency | Must |
| FR-02-02 | Establish a personal baseline per user and measure change relative to it | Must |
| FR-02-03 | Automatically classify users into segments by score range | Must |
| FR-02-04 | Use score output to govern mission difficulty, reward eligibility, and content exposure | Must |
| FR-02-05 | Accept AI extension features (Nutrition, Face Scan, Lifestyle Coach) as supplementary score inputs | Should |
| FR-02-06 | Trigger push notifications and motivational messaging on score changes | Should |

---

### FR-03 | AI Healthcare Extensions

| ID | Requirement | Priority |
|---|---|---|
| FR-03-01 | **AI Nutrition:** Analyze a meal photo or text description; return nutritional breakdown and dietary guidance | Could |
| FR-03-02 | **AI Face Scan:** Estimate wellness indicators (fatigue, stress index) via contactless facial image | Could |
| FR-03-03 | **AI Lifestyle Coach:** Recommend personalized health actions based on individual behavioral patterns | Could |
| FR-03-04 | Enable extension outputs to feed into the health score as supplementary signals | Should |

> ⚠️ Extension features are planned for Phase 2+, post-PoC.

---

### FR-04 | Blockchain-Based Reward System

| ID | Requirement | Priority |
|---|---|---|
| FR-04-01 | Auto-issue digital tokens on mission completion, health score improvement, or AI-driven action | Must |
| FR-04-02 | Support token transfer, redemption, burn, and supply management | Must |
| FR-04-03 | Apply a stable-value peg to control reward value volatility | Must |
| FR-04-04 | Enable token redemption for micro-stock investment (securities subsidiary) | Should |
| FR-04-05 | Enable token redemption toward savings or deposit products (banking subsidiary) | Should |
| FR-04-06 | Enable token redemption toward insurance premium payments (insurance subsidiary) | Should |
| FR-04-07 | Provide full transaction transparency and user-facing ledger query | Must |
| FR-04-08 | Implement on a permissioned blockchain network | Must |

---

### FR-05 | Admin Portal & Dashboard

| ID | Requirement | Priority |
|---|---|---|
| FR-05-01 | Unified management view of user accounts, participation history, and health scores | Must |
| FR-05-02 | Monitor key metrics: score trends, engagement frequency, and churn patterns | Must |
| FR-05-03 | Update app UI and content in real time via Server-driven UI without an app release | Must |
| FR-05-04 | Create, edit, and delete missions; configure reward policies | Must |
| FR-05-05 | Separate permission scopes: affiliate-level admin vs. group-level admin | Must |
| FR-05-06 | Campaign performance analytics and downloadable reports | Should |

---

## 3. Non-Functional Requirements

### NFR-01 | Performance

| ID | Requirement |
|---|---|
| NFR-01-01 | Health score calculation response time ≤ 3 seconds |
| NFR-01-02 | Token issuance processing time ≤ 5 seconds |
| NFR-01-03 | Admin dashboard data load time ≤ 5 seconds |
| NFR-01-04 | Infrastructure designed to handle ≥ 100,000 concurrent users |

---

### NFR-02 | Security & Privacy

| ID | Requirement |
|---|---|
| NFR-02-01 | Comply with Korean financial security standards (network separation, encryption, access control) |
| NFR-02-02 | Comply with Personal Information Protection Act, Credit Information Act, and Financial Consumer Protection Act |
| NFR-02-03 | Encrypt health data at rest as sensitive personal information |
| NFR-02-04 | Provide audit trail for all blockchain token transactions |
| NFR-02-05 | Conduct penetration testing before production deployment |
| NFR-02-06 | Honor data subject rights: access, correction, and deletion requests |

---

### NFR-03 | Availability & Reliability

| ID | Requirement |
|---|---|
| NFR-03-01 | Service availability ≥ 99.9% (≤ 8.7 hours downtime per year) |
| NFR-03-02 | Disaster recovery: RTO ≤ 4 hours, RPO ≤ 1 hour |
| NFR-03-03 | Blockchain node redundancy to eliminate single point of failure |

---

### NFR-04 | Scalability

| ID | Requirement |
|---|---|
| NFR-04-01 | New subsidiary onboarding achievable through SDK configuration alone |
| NFR-04-02 | AI extension features (Nutrition, Face Scan, etc.) addable as independent modules |
| NFR-04-03 | Multi-tenant architecture considered for future external SaaS delivery |

---

### NFR-05 | Operability

| ID | Requirement |
|---|---|
| NFR-05-01 | UI and feature changes deployable without an app release via Server-driven UI |
| NFR-05-02 | Logging and monitoring in place, including anomaly detection and alerting |
| NFR-05-03 | Automated deployment via CI/CD pipeline |

---

## 4. Constraints

| Category | Constraint |
|---|---|
| Regulation | Must comply with FSC and FSS regulations |
| Blockchain | Designed as point-style digital tokens, not cryptocurrency — to minimize regulatory risk |
| Data residency | Health data must be stored on domestic servers; cross-border transfer prohibited |
| Infrastructure | Cloud-native design; avoid single-vendor lock-in |
| Timeline | PoC completion within 15 months |

---

## 5. Dependencies & Integrations

| System | Integration Method | Notes |
|---|---|---|
| Subsidiary mobile apps | SDK integration | iOS and Android separately |
| Subsidiary financial systems | REST API | Reward-to-financial-product conversion |
| AI model server | Internal API | Scoring and extension features |
| Blockchain network | Node API | Permissioned blockchain |
| Operations portal | Web (admin) | Affiliate and group admin users |

---

## 6. Success Metrics (KPIs)

| KPI | Target | Measurement |
|---|---|---|
| MAU (Monthly Active Users) | Set per PoC scope | App logs |
| Mission participation rate | ≥ 40% of registered users | Admin dashboard |
| Health score improvement rate | Month-over-month upward trend among active users | AI scoring engine |
| Token redemption rate | Ratio of issued tokens converted to financial products | Blockchain ledger |
| Weekly return rate | % of users visiting ≥ 2× per week | App logs |
| Subsidiary onboarding time | SDK integration completed within 4 weeks | Project records |

---

## 7. Priority Framework (MoSCoW)

| Level | Definition |
|---|---|
| **Must** | Required — service cannot launch without it |
| **Should** | Strongly recommended; include unless constrained |
| **Could** | Include if capacity allows; deprioritized under pressure |
| **Won't** | Out of scope for this phase; revisit later |

---

## Change Log

| Version | Date | Notes | Author |
|---|---|---|---|
| v1.0 | 2026.01 | Initial document | — |

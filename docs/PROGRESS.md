# PROGRESS.md — Project Status Tracker

> Project: AI-Powered Healthcare & Blockchain Reward Platform
> Last Updated: 2026.05.27 | Current Phase: Phase 3 MVP Build In Progress

---

## Overall Progress

| Phase | Status | Duration | Target |
|---|---|---|---|
| Phase 1: Governance | 🟡 In Progress | 3M | Team formation & structure |
| Phase 2: Planning & Design | 🟡 In Progress | 3M | Architecture & legal review |
| Phase 3: Platform Build | 🟡 In Progress | 6M | SDK, AI engine, blockchain |
| Phase 4: PoC | ⬜ Not Started | 3M | Selected subsidiary validation |
| Phase 5: Scale & Enhance | ⬜ Not Started | Post-PoC | Full rollout & AI extensions |

---

## Phase 1 — Governance `🟡 In Progress`

### Completed
- [x] Initial business case and executive summary drafted
- [x] PRD v1.0 authored and approved
- [x] Requirements definition (REQUIREMENTS.md) completed
- [x] Design system established (DESIGN.md)
- [x] API specification drafted (API_SPEC.md)
- [x] Database schema designed (DB_SCHEMA.md)
- [x] GitHub repository created — github.com/jinhun226/hanwha-health-platform
- [x] All 6 docs pushed to /docs folder
- [x] Cursor installed and project opened
- [x] Next.js 14 project scaffolding initiated (TypeScript + Tailwind)
- [x] Supabase project created (Project ID: bcshvvblebgjsctehufq)
- [x] Supabase package installed (@supabase/supabase-js, @supabase/ssr)
- [x] Supabase client setup completed (lib/supabase/client.ts, server.ts)
- [x] TypeScript database types defined (types/database.ts)
- [x] Next.js middleware configured (middleware.ts)
- [x] .env.local created and configured

### In Progress
- [ ] Joint execution team structure finalization
- [ ] Subsidiary stakeholder alignment (Insurance / Securities / Banking)
- [ ] Core team headcount confirmation (target: 29)

### Pending
- [ ] Project charter sign-off
- [ ] Tooling and repository setup (GitHub, Jira, Figma, etc.)
- [ ] Kick-off meeting scheduled

---

## Phase 2 — Planning & Design `🟡 In Progress`

### Product & Architecture
- [x] System architecture diagram finalized
- [x] SDK module structure defined (iOS / Android)
- [x] Server-driven UI schema and contract locked
- [x] AI scoring model v1 algorithm spec written
- [x] Blockchain node topology decided — **custom self-built** permissioned chain
- [x] Token economic model defined (issuance rules, burn, peg structure)
- [x] Admin portal sitemap and IA completed

### Legal & Compliance
- [ ] FSC / FSS regulatory review initiated
- [ ] Personal data handling policy drafted
- [ ] Token classification reviewed (point vs. currency — legal opinion)
- [ ] Penetration test vendor selected

### PoC Scope
- [ ] PoC subsidiary selected (Insurance / Securities / Banking)
- [ ] PoC KPIs defined and agreed
- [ ] PoC user target size determined

---

## Phase 3 — Platform Build `🟡 In Progress`

### Shared AI Healthcare SDK
- [ ] iOS SDK — core health data collection
- [ ] Android SDK — core health data collection
- [ ] Server-driven UI component rendering
- [ ] Mission, reward, and score UI components
- [ ] Affiliate brand customization layer
- [ ] SDK documentation for affiliate developers

### AI Scoring Engine
- [ ] Data pipeline: ingest → normalize → aggregate
- [ ] Baseline calculation model
- [ ] Health score algorithm (activity + consistency + progress)
- [ ] User segmentation logic
- [ ] Score-to-mission / reward / content mapping
- [ ] Model versioning and rollback support

### Blockchain Reward System
- [ ] Permissioned blockchain network setup
- [ ] Token smart contract — issuance
- [ ] Token smart contract — transfer and burn
- [ ] Stable-value peg mechanism
- [ ] Redemption settlement module
- [ ] Blockchain explorer / audit interface

### Admin Portal & Dashboard
- [x] Admin Portal UI — Dashboard, Users, Missions, Rewards pages
- [x] KPI monitoring dashboard (mock data)
- [x] User management screen
- [x] Mission list and management UI
- [x] Token transaction history (Rewards)
- [ ] Admin authentication and role-based access control
- [ ] Mission create/edit (connected to Supabase)
- [ ] Reward policy configuration
- [ ] Server-driven UI config editor
- [ ] Report export

### Infrastructure
- [x] Supabase project setup (DB, Auth, RLS)
- [x] Database schema migrations written (7 migration files)
- [x] Seed data prepared (3 affiliates, 3 users, 3 missions)
- [x] SQL migrations executed in Supabase (11 tables created)
- [x] Seed data inserted (affiliates, users, missions)
- [ ] Supabase connected to Admin Portal (real data)
- [ ] Supabase connected to Consumer App (real data)
- [ ] Cloud environment setup (dev / staging / prod)
- [ ] CI/CD pipeline configured
- [ ] Logging and monitoring stack deployed
- [ ] DR environment configured (RTO ≤ 4h, RPO ≤ 1h)
- [ ] Security hardening review

---

## Phase 4 — PoC `⬜ Not Started`

- [ ] SDK integrated into selected subsidiary app
- [ ] PoC launched to target user group
- [ ] Week 2 checkpoint — engagement metrics reviewed
- [ ] Week 4 checkpoint — score and mission data reviewed
- [ ] Week 8 checkpoint — token issuance and redemption reviewed
- [ ] UX iteration based on user feedback
- [ ] Final PoC report completed
- [ ] Go/no-go decision for Phase 5

---

## Phase 5 — Scale & Enhance `⬜ Not Started`

- [ ] Rollout plan to remaining subsidiaries drafted
- [ ] AI Nutrition module spec and build
- [ ] AI Face Scan module spec and build
- [ ] AI Lifestyle Coach module spec and build
- [ ] Financial product integration expanded (savings, stock, insurance)
- [ ] SaaS architecture planning initiated
- [ ] External partner / B2B pipeline identified

---

## Decisions Log

| # | Date | Decision | Rationale |
|---|---|---|---|
| 001 | 2026.01 | Design system: dark-first, no light mode in v1 | Aligns with Tesla/X minimalist aesthetic; maximizes data contrast |
| 002 | 2026.01 | Blockchain: permissioned network, point-style tokens | Minimizes regulatory risk; avoids cryptocurrency classification |
| 003 | 2026.01 | SDUI: layout server-controlled, styles client-controlled | Prevents brand inconsistency; allows real-time updates without app releases |
| 004 | 2026.01 | Health data: domestic servers only | Korean personal data regulations prohibit cross-border transfer |
| 005 | 2026.05 | Blockchain: custom self-built (no third-party vendor) | Full control over consensus, data model, and upgrade cycle; avoids vendor lock-in |
| 006 | 2026.05 | PoC subsidiary: TBD — selection deferred to Phase 2 | Requires further internal alignment; does not block architecture work |
| 007 | 2026.05 | Solo build — founder-led MVP | No dev team yet; building with Cursor + Claude |
| 008 | 2026.05 | Stack: Next.js 14 + TypeScript + Tailwind + Supabase + Vercel | Best for non-developer solo build with AI assistance |
| 009 | 2026.05 | 토큰 일일 최대 적립: 50 tokens | 보수적 운영으로 리워드 인플레이션 방지 |
| 010 | 2026.05 | 토큰 가치: PoC 기간 1 token = 10 KRW, PoC 후 재결정 | 데이터 기반 확정 |
| 011 | 2026.05 | 미래 스테이블코인: USD-pegged, ERC-20 호환 설계 | 브릿지 전환 경로 확보 |
| 012 | 2026.05 | 스마트컨트랙트 3종 설계 완료: HealthToken / TokenController / BridgeVault | 관심사 분리; BridgeVault는 Phase 2 전 비활성 |
| 013 | 2026.05 | Token decimals = 0 (정수형) | 포인트 운영 단순화; 스테이블코인 전환 시 rate 변환 |
| 014 | 2026.05 | SDK: 4-layer architecture | Platform / Core / UI / Brand layers cleanly separated |
| 015 | 2026.05 | Affiliate integration: single `configure()` entrypoint | Brand config injection enables full customization |
| 016 | 2026.05 | 인프라: Kubernetes 기반, 국내 리전 | 벤더 lock-in 방지; 금융 데이터 국내 보관 규정 준수 |
| 017 | 2026.05 | 배포: Blue/Green, main→staging 자동 / tag→prod 수동 승인 | 안전한 프로덕션 배포 |
| 018 | 2026.05 | 블록체인 노드: 3노드 구성, DR 리전에 1노드 배치 | PBFT 합의 유지 + DR 동시 충족 |
| 019 | 2026.05 | AI 스코어: 활동(40) + 일관성(35) + 향상도(25), 개인 baseline 상대 평가 | 절대 목표보다 개인 향상에 집중 |
| 020 | 2026.05 | SDUI: 서버는 배치/노출만, 스타일은 클라이언트 고정 | 브랜드 일관성 보장 |
| 021 | 2026.05 | Admin 포털 5개 섹션 확정, 3단계 권한 분리 | group / affiliate / analyst |
| 022 | 2026.05.27 | DB: Supabase (PostgreSQL) for MVP — migrate to dedicated PostgreSQL post-PoC | Fastest solo build path; schema already aligned with DB_SCHEMA.md |
| 023 | 2026.05.27 | Admin Portal built with mock data first — Supabase connection next | Fastest way to validate UI before wiring real data |

---

## Open Questions

| # | Question | Owner | Due | Status |
|---|---|---|---|---|
| Q-001 | Which subsidiary is selected for PoC? | Business Lead | Phase 2 | ⬜ Deferred — 플랫폼 빌드 완료 후 결정 |
| Q-002 | Blockchain vendor selection — Hyperledger vs. Klaytn vs. custom? | Blockchain Lead | Phase 2 | ✅ Resolved — custom self-built |
| Q-003 | What is the KRW-per-token rate at launch? | Business + Finance | Phase 2 | 🟡 Open — PoC 후 데이터 기반 확정 |
| Q-004 | Is Face Scan data subject to biometric data regulations under PIPA? | Legal | Phase 2 | 🟡 Open |
| Q-005 | Max daily token earn cap per user per affiliate? | Product | Phase 2 | ✅ Resolved — 50 tokens/day |
| Q-006 | What consensus mechanism for the custom chain? (PoA / PBFT / Raft) | Blockchain Lead | Phase 2 | ✅ Resolved — PBFT |
| Q-007 | What language / framework for custom blockchain? (Go / Rust / Java) | Blockchain Lead | Phase 2 | ✅ Resolved — Go / Hyperledger Besu |

---

## Document Index

| File | Description | Status |
|---|---|---|
| `PRD.md` | Product requirements and business case | ✅ v1.0 |
| `REQUIREMENTS.md` | Functional and non-functional requirements | ✅ v1.0 |
| `DESIGN.md` | UI/UX design system and philosophy | ✅ v1.0 |
| `API_SPEC.md` | Full REST API specification | ✅ v1.0 |
| `DB_SCHEMA.md` | Database schema (PostgreSQL, Redis, Blockchain) | ✅ v1.0 |
| `PROGRESS.md` | This file — project status tracker | ✅ v1.0 |
| `ARCHITECTURE.md` | 시스템 아키텍처 & 설계 스펙 전체 | ✅ v1.0 |

---

## How to Use This File

- **Update after every working session** — mark completed items, add new decisions and questions
- **Replace in Project Knowledge** — upload the updated version to Claude Project to keep context current
- **One source of truth** — if it's not in this file, Claude doesn't know it happened

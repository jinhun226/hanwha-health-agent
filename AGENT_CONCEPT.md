# AGENT_CONCEPT.md — AI Health Agent 개념 및 현황

> Created: 2026.05.27
> Status: Scaffolding 완료, 로컬 셋업 진행 중

---

## 1. 왜 새로운 접근인가

기존 `hanwha-health-platform`은 운영자가 미션과 UI를 설계하고, 사용자는 그 frame 안에서 서비스를 사용하는 구조다. 이는 진정한 의미의 personalized healthcare가 아니다.

**핵심 문제:**
- 운영자가 상상한 범위 안에서만 사용자가 움직임
- SDUI로 레이아웃을 바꿔도, 설계 주체는 여전히 운영자

**새 방향:**
- 사용자가 자연어로 목표를 말하면 AI가 즉시 설계하고 실행
- 운영자 없이 사용자 ↔ AI 직접 협업

---

## 2. 두 프로젝트 병행 구조

| 항목 | 기존 플랫폼 | AI Agent 버전 |
|---|---|---|
| 레포 | `hanwha-health-platform` | `hanwha-health-agent` |
| 설계 주체 | 운영자 | 사용자 + AI |
| UI 구성 | SDUI (운영자 편집) | AI가 대화 결과로 자동 생성 |
| 미션 | 운영자 생성 | 위젯 목표로 대체 |
| 상태 | Phase 3 준비 중 | Scaffolding 완료 |

---

## 3. AI Agent 버전 핵심 개념

### End Picture
- 앱 첫 화면: 거의 빈 화면 + 대화창 하나
- 사용자: "매일 5천보 걷기 추적하고 싶어"
- AI: 의도 파악 → 위젯 자동 생성 → 홈에 추가
- 사용자: 추가 요청으로 위젯 커스터마이즈 가능

### 화면 구조 (MVP)
```
Home Screen
├── 상단: 사용자가 만든 위젯들 (처음엔 비어있음)
└── 하단: 대화창

Widget Detail Screen (탭하면 진입)
└── 진행상황 + 히스토리
```

### 핵심 플로우
```
사용자 입력
    ↓
Claude AI — 의도 파악 + 위젯 파라미터 결정
    ↓
위젯 생성 — 홈에 카드 추가
    ↓
HealthKit/Health Connect 자동 싱크
    ↓
목표 달성 → 축하 애니메이션 + 토큰 적립
```

---

## 4. 기술 설계

### 스택
| 항목 | 선택 |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| AI | Anthropic Claude (claude-sonnet-4) |
| DB | Supabase (PostgreSQL) |
| 디자인 | Radical minimalism, dark-first (기존 DESIGN.md 동일) |

### AI 에이전트 역할 (MVP 3가지)
1. **위젯 생성** — 요청 파악 → 템플릿 선택 + 파라미터 주입
2. **목표 → 리워드 조건 변환** — 난이도 자동 판단 + 토큰 금액 설정
3. **대화형 피드백** — 진행상황 기반 격려 및 목표 조정 제안

### MVP 위젯 템플릿 5종
| 템플릿 | 트리거 예시 |
|---|---|
| `step_tracker` | "걷기", "스텝", "만보" |
| `active_minutes` | "운동", "활동 시간" |
| `streak_counter` | "연속", "매일", "습관" |
| `sleep_tracker` | "수면", "잠" |
| `custom_goal` | 위 4개에 해당 없는 것 |

> MVP에서 AI는 새 코드를 생성하지 않는다. 미리 만들어둔 템플릿 풀에서 조합하는 방식.

---

## 5. 토큰 이코노미 (재설계)

### 기존 vs 새 구조
| | 기존 플랫폼 | AI Agent |
|---|---|---|
| 목표 설정 | 운영자 | 사용자 본인 |
| 리워드 조건 | 운영자가 정의 | AI가 목표에서 자동 추출 |
| 토큰 의미 | 미션 클리어 보상 | 자기 약속 이행 증명 |

### 토큰 적립 구조
| 난이도 | 일일 보상 |
|---|---|
| Easy | 10 tokens |
| Medium | 20 tokens |
| Hard | 35 tokens |

- 일일 최대 캡: 50 tokens (기존과 동일)
- 연속 달성 streak에 배수 적용 (추후)
- 토큰 가치: 1 token = 10 KRW (PoC provisional)

### 난이도 기준 (AI 자동 판단)
- Easy: 소규모 목표, 입문자 적합 (3,000보, 20분 운동)
- Medium: 적당한 노력 필요 (5,000–7,000보, 30분)
- Hard: 상당한 헌신 필요 (10,000보+, 60분+, 7일 streak)

---

## 6. 프로젝트 파일 구조

```
hanwha-health-agent/
├── app/
│   ├── api/
│   │   ├── chat/route.ts         # AI 에이전트 API
│   │   └── widgets/route.ts      # 위젯 CRUD
│   ├── home/page.tsx             # 메인 홈 화면
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── chat/
│   │   ├── chat-input.tsx        # 메시지 입력
│   │   └── chat-message.tsx      # 메시지 버블
│   ├── widgets/
│   │   └── widget-card.tsx       # 건강 목표 위젯 카드
│   └── ui/
│       └── token-badge.tsx       # 토큰 표시
├── lib/
│   ├── ai/agent.ts               # Claude 에이전트 로직
│   ├── supabase/                 # Supabase 클라이언트
│   └── utils.ts
├── types/index.ts                # TypeScript 타입 정의
├── supabase/migrations/
│   └── 001_init.sql              # DB 스키마 (widgets, chat_messages, token_transactions)
└── README.md
```

---

## 7. DB 스키마 (Supabase)

### 테이블 3개
- `widgets` — AI가 생성하는 사용자 맞춤 건강 목표 위젯
- `chat_messages` — 사용자 ↔ AI 대화 히스토리
- `token_transactions` — 토큰 적립/소비 내역

### 마이그레이션
`supabase/migrations/001_init.sql` → Supabase 대시보드 SQL Editor에서 실행

---

## 8. 현재 진행 상황

### 완료
- [x] 개념 설계 및 방향 확정
- [x] 프로젝트 scaffolding 완료 (Next.js 14 + TypeScript + Tailwind)
- [x] 핵심 파일 전체 생성
  - AI 에이전트 로직 (`lib/ai/agent.ts`)
  - 홈 화면 (`app/home/page.tsx`)
  - 위젯 카드 컴포넌트
  - 채팅 입력/메시지 컴포넌트
  - 토큰 배지 컴포넌트
  - API 라우트 2개
  - Supabase DB 스키마
- [x] GitHub 레포 생성 (`hanwha-health-agent`)
- [x] 코드 zip 다운로드 완료 (바탕화면)

### 진행 중
- [ ] 바탕화면 zip → 압축 풀어서 레포에 push

### 다음 단계 (순서대로)
1. zip 압축 풀고 GitHub push
2. `.env.local` 환경변수 설정 (Anthropic API Key + Supabase)
3. Supabase 마이그레이션 실행
4. `npm install && npm run dev` 로컬 실행 확인
5. Supabase Auth 연결 (로그인/회원가입)
6. 목표 달성 감지 + 토큰 적립 로직
7. 축하 애니메이션
8. HealthKit / Health Connect 연동

---

## 9. 로컬 실행 방법

```bash
# 1. 바탕화면에서 압축 풀기
cd ~/Desktop
unzip hanwha-health-agent.zip
cd hanwha-health-agent

# 2. GitHub 레포 연결 및 push
git init
git remote add origin https://github.com/jinhun226/hanwha-health-agent
git add .
git commit -m "initial scaffold"
git branch -M main
git push -u origin main

# 3. 패키지 설치
npm install

# 4. 환경변수 설정
cp .env.local.example .env.local
# .env.local 열어서 채우기

# 5. 실행
npm run dev
```

---

## 10. 오픈 질문

| # | 질문 | 상태 |
|---|---|---|
| Q-1 | 블록체인 리워드 구조를 Agent 모델에 맞게 어떻게 재설계할 것인가 | 🔴 미결 |
| Q-2 | HealthKit 데이터 자동 싱크 주기 및 방식 | ⬜ 미착수 |
| Q-3 | 사용자가 만든 위젯이 많아질 때 UX 처리 방식 | ⬜ 미착수 |
| Q-4 | AI가 먼저 기능을 제안하는 proactive agent 기능 추가 여부 | ⬜ 미착수 |

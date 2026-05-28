# hanwha-health-agent

AI-powered personal health agent. Users describe their health goals in natural language — the agent creates personalized tracking widgets.

## Concept

Blank canvas + conversation. No predefined missions. No operator-designed templates.

```
User: "매일 5천보 걷기 추적하고 싶어"
 → AI creates a step tracker widget with 5,000 step goal
 → Widget appears on home screen
 → Daily progress tracked automatically
 → Goal reached → tokens earned
```

## Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **AI**: Anthropic Claude (claude-sonnet-4)
- **DB**: Supabase (PostgreSQL)
- **Design**: Radical minimalism, dark-first

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

```bash
cp .env.local.example .env.local
```

Fill in:
- `ANTHROPIC_API_KEY` — from console.anthropic.com
- `NEXT_PUBLIC_SUPABASE_URL` — from Supabase project settings
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — from Supabase project settings
- `SUPABASE_SERVICE_ROLE_KEY` — from Supabase project settings

### 3. Run Supabase migration

In Supabase dashboard → SQL Editor → paste and run `supabase/migrations/001_init.sql`

### 4. Start dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
app/
├── api/
│   ├── chat/route.ts       # AI agent API
│   └── widgets/route.ts    # Widget CRUD
├── home/page.tsx           # Main screen
├── layout.tsx
└── globals.css

components/
├── chat/
│   ├── chat-input.tsx      # Message input
│   └── chat-message.tsx    # Message bubble
├── widgets/
│   └── widget-card.tsx     # Health goal widget
└── ui/
    └── token-badge.tsx     # Token display

lib/
├── ai/agent.ts             # Claude agent logic
├── supabase/               # Supabase clients
└── utils.ts

types/index.ts              # TypeScript types
supabase/migrations/        # DB schema
```

## Widget Templates (MVP)

| Template | Use case |
|---|---|
| `step_tracker` | Daily step goals |
| `active_minutes` | Exercise duration |
| `streak_counter` | Consistency habits |
| `sleep_tracker` | Sleep duration |
| `custom_goal` | Anything else |

## Token Economy

| Difficulty | Daily Reward |
|---|---|
| Easy | 10 tokens |
| Medium | 20 tokens |
| Hard | 35 tokens |

Daily cap: 50 tokens. Token value: 1 token = 10 KRW (PoC provisional).

## Roadmap

- [ ] Supabase Auth integration
- [ ] HealthKit / Health Connect data sync
- [ ] Goal completion detection + token issuance
- [ ] Celebration animation on completion
- [ ] Blockchain token ledger (Phase 2)

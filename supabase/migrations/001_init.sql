-- ─── Widgets ──────────────────────────────────────────────────────────────────
-- AI 에이전트가 생성하는 사용자 맞춤 건강 목표 위젯

CREATE TABLE widgets (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL,
  template        VARCHAR(50) NOT NULL,
    -- 'step_tracker' | 'active_minutes' | 'streak_counter' | 'sleep_tracker' | 'custom_goal'
  title           VARCHAR(200) NOT NULL,
  description     TEXT,
  goal            JSONB NOT NULL,
    -- { metric, target, unit, period }
  difficulty      VARCHAR(20) NOT NULL DEFAULT 'medium',
    -- 'easy' | 'medium' | 'hard'
  token_reward    INTEGER NOT NULL DEFAULT 0,
  status          VARCHAR(30) NOT NULL DEFAULT 'active',
    -- 'active' | 'completed' | 'paused'
  progress        JSONB NOT NULL DEFAULT '{"current": 0, "streak_days": 0}',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_widgets_user ON widgets(user_id);
CREATE INDEX idx_widgets_status ON widgets(user_id, status);

-- ─── Chat Messages ─────────────────────────────────────────────────────────────
-- 사용자 ↔ AI 에이전트 대화 히스토리

CREATE TABLE chat_messages (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL,
  role        VARCHAR(20) NOT NULL,   -- 'user' | 'assistant'
  content     TEXT NOT NULL,
  action      JSONB,                  -- AI 액션 (widget 생성 등)
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_chat_messages_user ON chat_messages(user_id, created_at DESC);

-- ─── Token Transactions ────────────────────────────────────────────────────────
-- 토큰 적립/소비 내역 (추후 블록체인 연동)

CREATE TABLE token_transactions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL,
  type          VARCHAR(20) NOT NULL,   -- 'earn' | 'spend'
  amount        INTEGER NOT NULL,
  balance_after INTEGER NOT NULL,
  source        VARCHAR(50) NOT NULL,   -- 'goal_complete' | 'streak_bonus' | 'admin_adjust'
  source_ref    UUID,                   -- widget_id 등
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_token_tx_user ON token_transactions(user_id, created_at DESC);

-- ─── RLS (Row Level Security) ─────────────────────────────────────────────────
-- 각 사용자는 자신의 데이터만 접근 가능

ALTER TABLE widgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE token_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own widgets"
  ON widgets FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own chat messages"
  ON chat_messages FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own token transactions"
  ON token_transactions FOR SELECT USING (auth.uid() = user_id);

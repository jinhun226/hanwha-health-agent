// ─── Widget Types ───────────────────────────────────────────────────────────

export type WidgetTemplate =
  | "step_tracker"
  | "active_minutes"
  | "streak_counter"
  | "sleep_tracker"
  | "custom_goal";

export type WidgetDifficulty = "easy" | "medium" | "hard";

export type WidgetStatus = "active" | "completed" | "paused";

export interface WidgetConfig {
  id: string;
  user_id: string;
  template: WidgetTemplate;
  title: string;
  description: string;
  goal: {
    metric: string;       // "steps" | "active_minutes" | "sleep_hours" | etc.
    target: number;
    unit: string;         // "steps" | "minutes" | "hours"
    period: "daily" | "weekly";
  };
  difficulty: WidgetDifficulty;
  token_reward: number;
  status: WidgetStatus;
  progress: {
    current: number;
    streak_days: number;
    last_updated: string;
  };
  created_at: string;
}

// ─── Chat Types ─────────────────────────────────────────────────────────────

export type MessageRole = "user" | "assistant";

export type AgentAction =
  | { type: "create_widget"; widget: Omit<WidgetConfig, "id" | "user_id" | "created_at" | "progress"> }
  | { type: "update_widget"; widget_id: string; updates: Partial<WidgetConfig> }
  | { type: "delete_widget"; widget_id: string }
  | { type: "show_summary" }
  | { type: "none" };

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  action?: AgentAction;
  created_at: string;
}

// ─── Token Types ─────────────────────────────────────────────────────────────

export type TokenSource =
  | "goal_complete"
  | "streak_bonus"
  | "admin_adjust";

export interface TokenTransaction {
  id: string;
  user_id: string;
  type: "earn" | "spend";
  amount: number;
  balance_after: number;
  source: TokenSource;
  source_ref?: string;
  created_at: string;
}

// ─── User Types ──────────────────────────────────────────────────────────────

export interface UserProfile {
  id: string;
  email: string;
  token_balance: number;
  created_at: string;
}

// ─── AI Response Types ───────────────────────────────────────────────────────

export interface AIAgentResponse {
  message: string;
  action: AgentAction;
}

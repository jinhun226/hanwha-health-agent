import Anthropic from "@anthropic-ai/sdk";
import { AIAgentResponse, WidgetConfig } from "@/types";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

// ─── 난이도별 토큰 보상 ────────────────────────────────────────────────────

const TOKEN_REWARDS = {
  easy: 10,
  medium: 20,
  hard: 35,
};

// ─── System Prompt ─────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are a personal AI health agent. Your job is to help users build healthy habits by creating personalized health tracking widgets.

When a user describes a health goal, you:
1. Understand their intent
2. Create a matching widget with appropriate settings
3. Respond warmly and concisely in the same language the user wrote in (Korean if they write Korean, English if English)

You MUST respond with valid JSON in this exact format:
{
  "message": "Your conversational response to the user",
  "action": {
    "type": "create_widget" | "update_widget" | "delete_widget" | "show_summary" | "none",
    ... action-specific fields
  }
}

For "create_widget" actions, include:
{
  "type": "create_widget",
  "widget": {
    "template": "step_tracker" | "active_minutes" | "streak_counter" | "sleep_tracker" | "custom_goal",
    "title": "Short, motivating title",
    "description": "One sentence description",
    "goal": {
      "metric": "steps" | "active_minutes" | "sleep_hours" | "calories" | "custom",
      "target": <number>,
      "unit": "steps" | "minutes" | "hours" | "kcal",
      "period": "daily" | "weekly"
    },
    "difficulty": "easy" | "medium" | "hard",
    "token_reward": <number: easy=10, medium=20, hard=35>,
    "status": "active"
  }
}

Difficulty guidelines:
- easy: small goals, great for beginners (e.g. 3,000 steps, 20 active minutes)
- medium: moderate effort needed (e.g. 5,000–7,000 steps, 30 minutes)
- hard: significant commitment (e.g. 10,000+ steps, 60+ minutes, 7-day streak)

Template selection:
- step_tracker: anything about walking, steps
- active_minutes: exercise duration, workout time
- streak_counter: consistency goals, "every day", "habit"
- sleep_tracker: sleep duration, bedtime
- custom_goal: anything else

If the user is just chatting (not requesting a widget), set action.type to "none".
If the user asks what widgets they have or wants a summary, set action.type to "show_summary".

Keep your message short and direct. No exclamation marks. No filler words.
Always respond in the same language the user used.`;

// ─── Main Agent Function ────────────────────────────────────────────────────

export async function runAgent(
  userMessage: string,
  conversationHistory: { role: "user" | "assistant"; content: string }[],
  existingWidgets: WidgetConfig[]
): Promise<AIAgentResponse> {
  const widgetContext =
    existingWidgets.length > 0
      ? `\n\nUser currently has these widgets:\n${existingWidgets
          .map((w) => `- ${w.title} (${w.template}, goal: ${w.goal.target} ${w.goal.unit}/${w.goal.period})`)
          .join("\n")}`
      : "\n\nUser has no widgets yet.";

  const messages: Anthropic.MessageParam[] = [
    ...conversationHistory.map((msg) => ({
      role: msg.role as "user" | "assistant",
      content: msg.content,
    })),
    {
      role: "user",
      content: userMessage + widgetContext,
    },
  ];

  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages,
  });

  const rawText =
    response.content[0].type === "text" ? response.content[0].text : "";

  try {
    // JSON 파싱
    const cleaned = rawText.replace(/```json\n?|\n?```/g, "").trim();
    const parsed: AIAgentResponse = JSON.parse(cleaned);
    return parsed;
  } catch {
    // JSON 파싱 실패 시 fallback
    return {
      message: rawText || "Something went wrong. Please try again.",
      action: { type: "none" },
    };
  }
}

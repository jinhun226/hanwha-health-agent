import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { runAgent } from "@/lib/ai/agent";
import { WidgetConfig } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { message, history } = body;

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    // 기존 위젯 조회
    const { data: widgets } = await supabase
      .from("widgets")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "active")
      .order("created_at", { ascending: false });

    // AI 에이전트 실행
    const agentResponse = await runAgent(
      message,
      history || [],
      (widgets as WidgetConfig[]) || []
    );

    // create_widget 액션 처리
    if (agentResponse.action.type === "create_widget") {
      const newWidget = {
        user_id: user.id,
        ...agentResponse.action.widget,
        progress: {
          current: 0,
          streak_days: 0,
          last_updated: new Date().toISOString(),
        },
      };

      const { data: createdWidget, error } = await supabase
        .from("widgets")
        .insert(newWidget)
        .select()
        .single();

      if (error) {
        console.error("Widget creation error:", error);
      } else {
        // action에 생성된 위젯 ID 포함
        (agentResponse.action as any).widget = createdWidget;
      }
    }

    // 채팅 메시지 저장
    await supabase.from("chat_messages").insert([
      {
        user_id: user.id,
        role: "user",
        content: message,
      },
      {
        user_id: user.id,
        role: "assistant",
        content: agentResponse.message,
        action: agentResponse.action,
      },
    ]);

    return NextResponse.json(agentResponse);
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

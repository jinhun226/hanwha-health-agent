"use client";

import { useState, useEffect, useRef } from "react";
import { WidgetCard } from "@/components/widgets/widget-card";
import { ChatInput } from "@/components/chat/chat-input";
import { ChatMessageBubble } from "@/components/chat/chat-message";
import { TokenBadge } from "@/components/ui/token-badge";
import { ChatMessage, WidgetConfig, AIAgentResponse } from "@/types";
import { cn } from "@/lib/utils";

// Mock user for MVP (실제로는 Supabase auth에서 가져옴)
const MOCK_USER = { id: "mock-user-1", token_balance: 0 };

export default function HomePage() {
  const [widgets, setWidgets] = useState<WidgetConfig[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [newWidgetId, setNewWidgetId] = useState<string | null>(null);
  const [tokenBalance, setTokenBalance] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isEmpty = widgets.length === 0 && messages.length === 0;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (message: string) => {
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: message,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // MVP: API 대신 직접 Claude 호출 (Supabase auth 붙이기 전)
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          history: messages.map((m) => ({ role: m.role, content: m.content })),
          widgets,
        }),
      });

      const data: AIAgentResponse = await response.json();

      // 에이전트 응답 메시지 추가
      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: data.message,
        action: data.action,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMessage]);

      // 위젯 생성 처리
      if (data.action.type === "create_widget") {
        const newWidget: WidgetConfig = {
          id: crypto.randomUUID(),
          user_id: MOCK_USER.id,
          created_at: new Date().toISOString(),
          progress: { current: 0, streak_days: 0, last_updated: new Date().toISOString() },
          ...data.action.widget,
        };
        setWidgets((prev) => [newWidget, ...prev]);
        setNewWidgetId(newWidget.id);
        setTimeout(() => setNewWidgetId(null), 1000);
      }
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: "오류가 발생했습니다. 다시 시도해주세요.",
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-border">
        <span className="font-mono text-[13px] text-text-tertiary tracking-[0.12em] uppercase">
          Health Agent
        </span>
        <TokenBadge amount={tokenBalance} size="sm" />
      </header>

      <div className="flex-1 flex flex-col max-w-2xl mx-auto w-full px-4">

        {/* Empty state */}
        {isEmpty && (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 py-24">
            <p className="font-mono text-[13px] text-text-tertiary tracking-[0.08em]">
              no goals yet
            </p>
            <p className="font-sans text-text-secondary text-[15px] text-center max-w-xs">
              어떤 건강 습관을 만들어 가고 싶으세요?
            </p>
          </div>
        )}

        {/* Widgets */}
        {widgets.length > 0 && (
          <div className="py-6 space-y-3">
            {widgets.map((widget) => (
              <WidgetCard
                key={widget.id}
                widget={widget}
                isNew={widget.id === newWidgetId}
              />
            ))}
          </div>
        )}

        {/* Chat messages */}
        {messages.length > 0 && (
          <div className="py-4 space-y-3">
            {messages.map((msg) => (
              <ChatMessageBubble key={msg.id} message={msg} />
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex gap-1 px-4 py-3">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="w-1.5 h-1.5 rounded-full bg-text-tertiary animate-pulse-slow"
                      style={{ animationDelay: `${i * 0.2}s` }}
                    />
                  ))}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}

        {/* Spacer */}
        <div className="flex-1" />

        {/* Chat input — fixed to bottom */}
        <div
          className={cn(
            "sticky bottom-0 py-4",
            "bg-gradient-to-t from-bg-primary via-bg-primary to-transparent"
          )}
        >
          {/* Suggestion chips — only on empty state */}
          {isEmpty && (
            <div className="flex flex-wrap gap-2 mb-3">
              {[
                "매일 5천보 걷기",
                "30분 운동하기",
                "8시간 수면 지키기",
                "7일 연속 운동 습관",
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => handleSend(suggestion)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-[13px] font-sans",
                    "border border-border text-text-secondary",
                    "hover:border-border-strong hover:text-text-primary",
                    "transition-colors duration-150"
                  )}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          <ChatInput
            onSend={handleSend}
            isLoading={isLoading}
            placeholder={
              isEmpty
                ? "어떤 건강 목표를 추적하고 싶으세요?"
                : "목표를 추가하거나 수정해보세요"
            }
          />
        </div>
      </div>
    </div>
  );
}

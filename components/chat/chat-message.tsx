"use client";

import { ChatMessage } from "@/types";
import { cn } from "@/lib/utils";

interface ChatMessageProps {
  message: ChatMessage;
}

export function ChatMessageBubble({ message }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn(
        "flex animate-fade-up",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      <div
        className={cn(
          "max-w-[80%] px-4 py-3 rounded-lg",
          "font-sans text-[15px] leading-relaxed",
          isUser
            ? "bg-bg-tertiary text-text-primary"
            : "text-text-primary"
        )}
      >
        {message.content}
      </div>
    </div>
  );
}

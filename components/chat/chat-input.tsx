"use client";

import { useState, useRef, KeyboardEvent } from "react";
import { ArrowUp, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  placeholder?: string;
}

export function ChatInput({ onSend, isLoading, placeholder }: ChatInputProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  };

  return (
    <div className="relative flex items-end gap-3 bg-bg-secondary border border-border rounded-lg px-4 py-3 focus-within:border-border-strong transition-colors duration-150">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onInput={handleInput}
        placeholder={placeholder || "어떤 건강 목표를 추적하고 싶으세요?"}
        rows={1}
        className={cn(
          "flex-1 bg-transparent resize-none outline-none",
          "font-sans text-[15px] text-text-primary placeholder:text-text-tertiary",
          "leading-relaxed min-h-[24px] max-h-[160px]"
        )}
      />
      <button
        onClick={handleSend}
        disabled={!value.trim() || isLoading}
        className={cn(
          "flex-shrink-0 w-8 h-8 rounded flex items-center justify-center",
          "transition-all duration-150",
          value.trim() && !isLoading
            ? "bg-accent text-text-inverse hover:bg-accent-hover"
            : "bg-bg-tertiary text-text-tertiary cursor-not-allowed"
        )}
      >
        {isLoading ? (
          <Loader2 size={15} className="animate-spin" />
        ) : (
          <ArrowUp size={15} />
        )}
      </button>
    </div>
  );
}

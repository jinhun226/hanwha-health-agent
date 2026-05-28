"use client";

import { cn } from "@/lib/utils";

interface TokenBadgeProps {
  amount: number;
  size?: "sm" | "md" | "lg";
  animate?: boolean;
  className?: string;
}

export function TokenBadge({
  amount,
  size = "md",
  animate = false,
  className,
}: TokenBadgeProps) {
  const sizeClasses = {
    sm: "h-6 px-2 text-xs gap-1",
    md: "h-8 px-3 text-sm gap-1.5",
    lg: "h-12 px-4 text-base gap-2",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full font-mono",
        "bg-[rgba(123,97,255,0.15)] border border-[rgba(123,97,255,0.4)]",
        animate && "animate-scale-in",
        sizeClasses[size],
        className
      )}
    >
      {/* Hexagon icon */}
      <svg
        width={size === "lg" ? 16 : size === "md" ? 14 : 11}
        height={size === "lg" ? 16 : size === "md" ? 14 : 11}
        viewBox="0 0 14 14"
        fill="none"
      >
        <path
          d="M7 1L12.196 4V10L7 13L1.804 10V4L7 1Z"
          stroke="#7B61FF"
          strokeWidth="1.2"
        />
      </svg>
      <span className="text-text-primary">{amount}</span>
      <span className="text-text-secondary text-[10px]">TKN</span>
    </div>
  );
}

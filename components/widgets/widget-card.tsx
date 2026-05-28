"use client";

import { WidgetConfig } from "@/types";
import { TokenBadge } from "@/components/ui/token-badge";
import { cn, formatNumber, getProgressPercent, getScoreColor } from "@/lib/utils";
import { Footprints, Timer, Flame, Moon, Target, Zap } from "lucide-react";

interface WidgetCardProps {
  widget: WidgetConfig;
  isNew?: boolean;
}

const TEMPLATE_ICONS = {
  step_tracker: Footprints,
  active_minutes: Timer,
  streak_counter: Zap,
  sleep_tracker: Moon,
  custom_goal: Target,
};

export function WidgetCard({ widget, isNew = false }: WidgetCardProps) {
  const percent = getProgressPercent(widget.progress.current, widget.goal.target);
  const progressColor = getScoreColor(percent);
  const Icon = TEMPLATE_ICONS[widget.template];

  return (
    <div
      className={cn(
        "relative rounded-lg p-6",
        "bg-bg-secondary border",
        "transition-all duration-250",
        widget.status === "completed"
          ? "border-border-subtle opacity-50"
          : "border-border hover:border-border-strong",
        isNew && "animate-fade-up"
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded flex items-center justify-center bg-bg-tertiary">
            <Icon size={16} className="text-text-secondary" />
          </div>
          <div>
            <h3 className="font-sans font-medium text-text-primary text-[17px] leading-tight">
              {widget.title}
            </h3>
            <p className="font-sans text-text-secondary text-[13px] mt-0.5">
              {widget.description}
            </p>
          </div>
        </div>

        {/* Status chip */}
        <span
          className={cn(
            "font-mono text-[10px] tracking-[0.12em] uppercase px-2 py-1 rounded",
            widget.status === "completed"
              ? "text-score-high bg-[rgba(74,230,138,0.1)]"
              : widget.status === "active"
              ? "text-text-secondary bg-bg-tertiary"
              : "text-text-tertiary bg-bg-tertiary"
          )}
        >
          {widget.status}
        </span>
      </div>

      {/* Progress */}
      <div className="mb-4">
        {/* Bar */}
        <div className="h-1 w-full bg-border rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${percent}%`,
              backgroundColor: progressColor,
            }}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Progress numbers */}
          <span className="font-mono text-[13px] text-text-secondary">
            <span className="text-text-primary">
              {formatNumber(widget.progress.current)}
            </span>
            {" / "}
            {formatNumber(widget.goal.target)}{" "}
            <span className="text-text-tertiary">{widget.goal.unit}</span>
          </span>

          {/* Streak */}
          {widget.progress.streak_days > 0 && (
            <span className="font-mono text-[12px] text-score-mid">
              {widget.progress.streak_days}d streak
            </span>
          )}
        </div>

        {/* Token reward */}
        <TokenBadge amount={widget.token_reward} size="sm" />
      </div>
    </div>
  );
}

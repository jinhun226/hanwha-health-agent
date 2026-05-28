import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(n: number): string {
  if (n >= 1000) return (n / 1000).toFixed(1) + "k";
  return n.toString();
}

export function getProgressPercent(current: number, target: number): number {
  return Math.min(Math.round((current / target) * 100), 100);
}

export function getScoreColor(percent: number): string {
  if (percent >= 80) return "#4AE68A";
  if (percent >= 40) return "#F5C842";
  return "#E85454";
}

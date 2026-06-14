"use client";

import { cn } from "@/lib/utils";
import type { TicketPriority } from "@/types";
import { ArrowUp, ArrowDown, Minus } from "lucide-react";

const levelConfig: Record<number, { label: string; color: string; icon: typeof ArrowUp }> = {
  1: { label: "Critical", color: "text-red-600", icon: ArrowUp },
  2: { label: "High", color: "text-orange-500", icon: ArrowUp },
  3: { label: "Medium", color: "text-yellow-500", icon: Minus },
  4: { label: "Low", color: "text-green-500", icon: ArrowDown },
};

interface PriorityIndicatorProps {
  priority?: TicketPriority;
  level?: number;
  showLabel?: boolean;
  className?: string;
}

export function PriorityIndicator({
  priority,
  level,
  showLabel = false,
  className,
}: PriorityIndicatorProps) {
  const lvl = level ?? priority?.level ?? 4;
  const config = levelConfig[lvl] || levelConfig[4];
  const Icon = config.icon;
  const label = priority?.name || config.label;

  return (
    <span className={cn("inline-flex items-center gap-1", config.color, className)}>
      <Icon className="h-3.5 w-3.5" />
      {showLabel && <span className="text-xs font-medium">{label}</span>}
    </span>
  );
}

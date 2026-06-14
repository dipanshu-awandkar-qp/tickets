"use client";

import { cn } from "@/lib/utils";
import type { TicketStatus } from "@/types";

const categoryConfig: Record<string, { label: string; className: string }> = {
  todo: {
    label: "Todo",
    className: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  },
  in_progress: {
    label: "In Progress",
    className: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800",
  },
  review: {
    label: "Review",
    className: "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-800",
  },
  testing: {
    label: "Testing",
    className: "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800",
  },
  done: {
    label: "Done",
    className: "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800",
  },
  closed: {
    label: "Closed",
    className: "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700",
  },
};

interface TicketStatusBadgeProps {
  status?: TicketStatus;
  category?: string;
  className?: string;
}

export function TicketStatusBadge({ status, category, className }: TicketStatusBadgeProps) {
  const cat = category || status?.category || "todo";
  const config = categoryConfig[cat] || categoryConfig.todo;
  const label = status?.name || config.label;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        config.className,
        className
      )}
    >
      {label}
    </span>
  );
}

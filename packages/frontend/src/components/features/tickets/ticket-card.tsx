"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Ticket } from "@/types";
import { TicketStatusBadge } from "./ticket-status-badge";
import { PriorityIndicator } from "./priority-indicator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

interface TicketCardProps {
  ticket: Ticket;
  className?: string;
}

export function TicketCard({ ticket, className }: TicketCardProps) {
  const assignee = ticket.assignee;
  const initials = assignee?.firstName && assignee?.lastName
    ? `${assignee.firstName[0]}${assignee.lastName[0]}`.toUpperCase()
    : assignee?.email?.[0]?.toUpperCase() || "U";

  return (
    <Link
      href={`/tickets/${ticket.id}`}
      className={cn(
        "flex flex-col gap-2 rounded-lg border bg-card p-3 shadow-sm transition-colors hover:bg-accent/50",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">
          {ticket.uniqueTicketNumber}
        </span>
        <PriorityIndicator priority={ticket.priority} level={ticket.priority?.level} />
      </div>

      <p className="text-sm font-medium leading-snug line-clamp-2">
        {ticket.title}
      </p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <TicketStatusBadge status={ticket.status} category={ticket.status?.category} />
          {ticket.labels?.slice(0, 2).map((tl) => (
            <Badge
              key={tl.labelId}
              variant="secondary"
              className="text-[10px] px-1.5 py-0"
            >
              {tl.label?.name || tl.labelId}
            </Badge>
          ))}
          {ticket.labels && ticket.labels.length > 2 && (
            <span className="text-[10px] text-muted-foreground">
              +{ticket.labels.length - 2}
            </span>
          )}
        </div>

        {assignee && (
          <Avatar className="h-6 w-6">
            <AvatarImage src={assignee.avatarUrl} />
            <AvatarFallback className="text-[10px]">
              {initials}
            </AvatarFallback>
          </Avatar>
        )}
      </div>
    </Link>
  );
}

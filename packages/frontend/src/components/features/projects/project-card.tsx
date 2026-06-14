"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Project } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Ticket } from "lucide-react";

interface ProjectCardProps {
  project: Project;
  className?: string;
}

export function ProjectCard({ project, className }: ProjectCardProps) {
  const visibleMembers = project.members?.slice(0, 4) || [];
  const remainingCount = (project.members?.length || 0) - visibleMembers.length;

  return (
    <Link
      href={`/projects/${project.id}`}
      className={cn(
        "flex flex-col gap-3 rounded-lg border bg-card p-4 shadow-sm transition-colors hover:bg-accent/50",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <span className="text-sm font-bold text-primary">
              {project.key?.slice(0, 2).toUpperCase()}
            </span>
          </div>
          <div>
            <h3 className="text-sm font-semibold">{project.name}</h3>
            <span className="text-xs text-muted-foreground">
              {project.key}
            </span>
          </div>
        </div>
      </div>

      {project.description && (
        <p className="text-xs text-muted-foreground line-clamp-2">
          {project.description}
        </p>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Ticket className="h-3.5 w-3.5" />
          <span>{project._count?.tickets ?? 0} tickets</span>
        </div>

        <div className="flex items-center -space-x-2">
          {visibleMembers.map((pm) => {
            const member = pm.user;
            if (!member) return null;
            const memberInitials = member.firstName && member.lastName
              ? `${member.firstName[0]}${member.lastName[0]}`.toUpperCase()
              : member.email?.[0]?.toUpperCase() || "U";

            return (
              <Avatar key={pm.userId} className="h-6 w-6 border-2 border-background">
                <AvatarImage src={member.avatarUrl} />
                <AvatarFallback className="text-[8px]">
                  {memberInitials}
                </AvatarFallback>
              </Avatar>
            );
          })}
          {remainingCount > 0 && (
            <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-background bg-muted text-[10px] font-medium text-muted-foreground">
              +{remainingCount}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}

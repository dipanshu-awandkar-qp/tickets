"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layouts/app-layout";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TicketCard } from "@/components/features/tickets/ticket-card";
import { ArrowLeft, Plus } from "lucide-react";
import type { Ticket, User, TicketStatus } from "@/types";

export default function BoardPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const projectId = params.projectId as string;
  const [filterAssignee, setFilterAssignee] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [dragTicketId, setDragTicketId] = useState<string | null>(null);

  const { data: tickets, isLoading } = useQuery({
    queryKey: ["project-tickets", projectId],
    queryFn: () => apiClient.get<Ticket[]>(`/projects/${projectId}/tickets`),
  });

  const { data: users } = useQuery({
    queryKey: ["users"],
    queryFn: () => apiClient.get<User[]>("/users"),
  });

  const { data: statuses } = useQuery({
    queryKey: ["statuses"],
    queryFn: () => apiClient.get<TicketStatus[]>("/workflows/statuses"),
  });

  const updateStatus = useMutation({
    mutationFn: ({ ticketId, statusId }: { ticketId: string; statusId: string }) =>
      apiClient.put(`/tickets/${ticketId}`, { statusId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project-tickets", projectId] });
    },
  });

  function handleDragStart(ticketId: string) {
    setDragTicketId(ticketId);
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
  }

  function handleDrop(statusId: string) {
    if (dragTicketId) {
      updateStatus.mutate({ ticketId: dragTicketId, statusId });
    }
    setDragTicketId(null);
  }

  const filteredTickets = (tickets || []).filter((t) => {
    if (filterAssignee !== "all" && t.assigneeId !== filterAssignee) return false;
    if (filterPriority !== "all" && t.priorityId !== filterPriority) return false;
    return true;
  });

  const columns = (statuses || []).sort((a, b) => a.order - b.order);

  if (isLoading) {
    return (
      <AppLayout>
        <Skeleton className="h-8 w-48 mb-4" />
        <div className="flex gap-4 overflow-x-auto pb-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="min-w-[280px] flex-1 space-y-2">
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          ))}
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.push(`/projects/${projectId}`)}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="text-2xl font-bold tracking-tight">Board</h1>
          </div>
          <div className="flex items-center gap-2">
            <select
              className="rounded-md border border-input bg-background px-3 py-1.5 text-sm"
              value={filterAssignee}
              onChange={(e) => setFilterAssignee(e.target.value)}
            >
              <option value="all">All Assignees</option>
              {(users || []).map((u) => (
                <option key={u.id} value={u.id}>
                  {[u.firstName, u.lastName].filter(Boolean).join(" ")}
                </option>
              ))}
            </select>
            <select
              className="rounded-md border border-input bg-background px-3 py-1.5 text-sm"
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
            >
              <option value="all">All Priority</option>
              <option value="1">Critical</option>
              <option value="2">High</option>
              <option value="3">Medium</option>
              <option value="4">Low</option>
            </select>
            <Button onClick={() => router.push(`/projects/${projectId}/tickets/new`)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Ticket
            </Button>
          </div>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-4" style={{ minHeight: "60vh" }}>
          {columns.map((col) => {
            const colTickets = filteredTickets.filter((t) => t.statusId === col.id);
            return (
              <div
                key={col.id}
                className="min-w-[280px] flex-1 rounded-lg border bg-muted/30 p-3"
                onDragOver={handleDragOver}
                onDrop={() => handleDrop(col.id)}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold">{col.name}</h3>
                  <span className="text-xs text-muted-foreground bg-background rounded-full px-2 py-0.5 border">
                    {colTickets.length}
                  </span>
                </div>
                <div className="space-y-2 min-h-[200px]">
                  {colTickets.length === 0 ? (
                    <div className="flex items-center justify-center h-20 rounded-md border border-dashed">
                      <p className="text-xs text-muted-foreground">Drop tickets here</p>
                    </div>
                  ) : (
                    colTickets.map((ticket) => (
                      <div
                        key={ticket.id}
                        draggable
                        onDragStart={() => handleDragStart(ticket.id)}
                      >
                        <TicketCard ticket={ticket} />
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}

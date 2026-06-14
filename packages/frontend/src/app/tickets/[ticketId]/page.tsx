"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layouts/app-layout";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { TicketStatusBadge } from "@/components/features/tickets/ticket-status-badge";
import { PriorityIndicator } from "@/components/features/tickets/priority-indicator";
import { useCurrentUser } from "@/lib/hooks/use-current-user";
import { toast } from "@/lib/hooks/use-toast";
import { ArrowLeft, MessageSquare, Clock, User as UserIcon } from "lucide-react";
import type { Ticket, Comment, Sprint, User, TicketStatus, TicketPriority } from "@/types";

export default function TicketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const ticketId = params.ticketId as string;
  const { user: currentUser } = useCurrentUser();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [commentText, setCommentText] = useState("");
  const [editingTitle, setEditingTitle] = useState(false);
  const [editingDescription, setEditingDescription] = useState(false);

  const { data: ticket, isLoading } = useQuery({
    queryKey: ["ticket", ticketId],
    queryFn: () => apiClient.get<Ticket>(`/tickets/${ticketId}`),
  });

  const { data: comments } = useQuery({
    queryKey: ["ticket-comments", ticketId],
    queryFn: () => apiClient.get<Comment[]>(`/tickets/${ticketId}/comments`),
  });

  const { data: users } = useQuery({
    queryKey: ["users"],
    queryFn: () => apiClient.get<User[]>("/users"),
  });

  const { data: statuses } = useQuery({
    queryKey: ["statuses"],
    queryFn: () => apiClient.get<TicketStatus[]>("/workflows/statuses"),
  });

  const { data: priorities } = useQuery({
    queryKey: ["priorities"],
    queryFn: () => apiClient.get<TicketPriority[]>("/workflows/priorities"),
  });

  const { data: sprints } = useQuery({
    queryKey: ["sprints"],
    queryFn: () => apiClient.get<Sprint[]>("/sprints"),
  });

  const updateTicket = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      apiClient.put(`/tickets/${ticketId}`, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ticket", ticketId] });
      toast({ title: "Ticket updated" });
    },
  });

  const addComment = useMutation({
    mutationFn: (content: string) =>
      apiClient.post<Comment>(`/tickets/${ticketId}/comments`, { content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ticket-comments", ticketId] });
      setCommentText("");
      toast({ title: "Comment added" });
    },
  });

  const currentUserDisplay = currentUser
    ? [currentUser.firstName, currentUser.lastName].filter(Boolean).join(" ") || currentUser.email
    : "";

  const currentUserInitials =
    (currentUser?.firstName?.[0] || "") + (currentUser?.lastName?.[0] || "") ||
    currentUser?.email?.[0]?.toUpperCase() ||
    "U";

  if (isLoading) {
    return (
      <AppLayout>
        <Skeleton className="h-8 w-64 mb-4" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!ticket) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center py-20">
          <p className="text-lg font-medium">Ticket not found</p>
        </div>
      </AppLayout>
    );
  }

  const activities: { id: string; date: string; user?: User; action: string }[] = [];
  activities.push({
    id: "created",
    date: ticket.createdAt,
    user: ticket.reporter,
    action: "created this ticket",
  });
  (comments || []).forEach((c) => {
    activities.push({
      id: `comment-${c.id}`,
      date: c.createdAt,
      user: c.user,
      action: "commented",
    });
  });
  activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  function userName(u?: User) {
    if (!u) return "Unknown";
    return [u.firstName, u.lastName].filter(Boolean).join(" ") || u.email;
  }

  function userInitials(u?: User) {
    if (!u) return "U";
    return (u.firstName?.[0] || "") + (u.lastName?.[0] || "") || u.email?.[0]?.toUpperCase() || "U";
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-muted-foreground">
            {ticket.uniqueTicketNumber}
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div>
              {editingTitle ? (
                <div className="flex gap-2">
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="text-lg font-bold"
                    autoFocus
                  />
                  <Button
                    size="sm"
                    onClick={() => {
                      updateTicket.mutate({ title });
                      setEditingTitle(false);
                    }}
                  >
                    Save
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setEditingTitle(false)}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <h1
                  className="text-2xl font-bold tracking-tight cursor-pointer hover:text-muted-foreground"
                  onClick={() => {
                    setTitle(ticket.title);
                    setEditingTitle(true);
                  }}
                >
                  {ticket.title}
                </h1>
              )}
            </div>

            <div>
              <h3 className="text-sm font-medium mb-2">Description</h3>
              {editingDescription ? (
                <div className="space-y-2">
                  <textarea
                    className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        updateTicket.mutate({ description });
                        setEditingDescription(false);
                      }}
                    >
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setEditingDescription(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div
                  className="rounded-md border bg-card p-3 cursor-pointer hover:bg-accent/50 min-h-[60px]"
                  onClick={() => {
                    setDescription(ticket.description || "");
                    setEditingDescription(true);
                  }}
                >
                  {ticket.description ? (
                    <p className="text-sm whitespace-pre-wrap">{ticket.description}</p>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">
                      Add a description...
                    </p>
                  )}
                </div>
              )}
            </div>

            <Separator />

            <div className="space-y-4">
              <h3 className="text-sm font-medium flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Comments ({comments?.length || 0})
              </h3>
              {(!comments || comments.length === 0) && (
                <p className="text-sm text-muted-foreground">No comments yet.</p>
              )}
              <div className="space-y-4">
                {comments?.map((c) => (
                  <div key={c.id} className="flex gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={c.user?.avatarUrl} />
                      <AvatarFallback className="text-xs">{userInitials(c.user)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{userName(c.user)}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(c.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm whitespace-pre-wrap">{c.content}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-3 pt-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={currentUser?.avatarUrl} />
                  <AvatarFallback className="text-xs">{currentUserInitials}</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-2">
                  <textarea
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    placeholder="Write a comment..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                  />
                  <Button
                    size="sm"
                    disabled={!commentText.trim() || addComment.isPending}
                    onClick={() => addComment.mutate(commentText)}
                  >
                    {addComment.isPending ? "Posting..." : "Comment"}
                  </Button>
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Activity
              </h3>
              <div className="space-y-3">
                {activities.length === 0 && (
                  <p className="text-sm text-muted-foreground">No activity yet.</p>
                )}
                {activities.map((a) => (
                  <div key={a.id} className="flex gap-3 text-sm">
                    <Avatar className="h-6 w-6 mt-0.5">
                      <AvatarImage src={a.user?.avatarUrl} />
                      <AvatarFallback className="text-[8px]">{userInitials(a.user)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <span className="font-medium">{userName(a.user)}</span>{" "}
                      <span className="text-muted-foreground">{a.action}</span>
                      <p className="text-xs text-muted-foreground">
                        {new Date(a.date).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-lg border bg-card p-4 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Assignee</p>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                  value={ticket.assigneeId || ""}
                  onChange={(e) =>
                    updateTicket.mutate({ assigneeId: e.target.value || null })
                  }
                >
                  <option value="">Unassigned</option>
                  {(users || []).map((u) => (
                    <option key={u.id} value={u.id}>
                      {userName(u)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Status</p>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                  value={ticket.statusId}
                  onChange={(e) =>
                    updateTicket.mutate({ statusId: e.target.value })
                  }
                >
                  {(statuses || []).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Priority</p>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                  value={ticket.priorityId}
                  onChange={(e) =>
                    updateTicket.mutate({ priorityId: e.target.value })
                  }
                >
                  {(priorities || []).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Due date</p>
                <Input
                  type="date"
                  value={ticket.dueDate?.split("T")[0] || ""}
                  onChange={(e) =>
                    updateTicket.mutate({ dueDate: e.target.value || null })
                  }
                />
              </div>

              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Sprint</p>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                  value={ticket.sprintId || ""}
                  onChange={(e) =>
                    updateTicket.mutate({ sprintId: e.target.value || null })
                  }
                >
                  <option value="">No sprint</option>
                  {(sprints || []).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Labels</p>
                <div className="flex flex-wrap gap-1">
                  {ticket.labels?.map((tl) => (
                    <Badge
                      key={tl.labelId}
                      variant="secondary"
                      className="text-[10px]"
                      style={
                        tl.label?.color
                          ? { borderLeftColor: tl.label.color, borderLeftWidth: 3 }
                          : undefined
                      }
                    >
                      {tl.label?.name || tl.labelId}
                    </Badge>
                  ))}
                  {(!ticket.labels || ticket.labels.length === 0) && (
                    <span className="text-xs text-muted-foreground">None</span>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Story points</p>
                <Input
                  type="number"
                  min={0}
                  placeholder="0"
                  value={ticket.storyPoints ?? ""}
                  onChange={(e) =>
                    updateTicket.mutate({
                      storyPoints: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                />
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <UserIcon className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-muted-foreground">Reporter:</span>
                  <span>{userName(ticket.reporter)}</span>
                </div>
                <div className="text-xs text-muted-foreground space-y-1">
                  <p>Created: {new Date(ticket.createdAt).toLocaleDateString()}</p>
                  <p>Updated: {new Date(ticket.updatedAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { AppLayout } from "@/components/layouts/app-layout";
import { apiClient } from "@/lib/api-client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TicketCard } from "@/components/features/tickets/ticket-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Plus, ArrowLeft, Settings } from "lucide-react";
import Link from "next/link";
import type { Project, Ticket, User } from "@/types";

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.projectId as string;
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");

  const { data: project, isLoading } = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => apiClient.get<Project>(`/projects/${projectId}`),
  });

  const { data: tickets } = useQuery({
    queryKey: ["project-tickets", projectId],
    queryFn: () => apiClient.get<Ticket[]>(`/projects/${projectId}/tickets`),
  });

  const { data: users } = useQuery({
    queryKey: ["users"],
    queryFn: () => apiClient.get<User[]>("/users"),
  });

  const filteredTickets = (tickets || []).filter((t) => {
    if (statusFilter !== "all" && t.statusId !== statusFilter) return false;
    if (priorityFilter !== "all" && t.priorityId !== priorityFilter) return false;
    if (assigneeFilter !== "all" && t.assigneeId !== assigneeFilter) return false;
    return true;
  });

  if (isLoading) {
    return (
      <AppLayout>
        <Skeleton className="h-8 w-48 mb-4" />
        <Skeleton className="h-96 w-full" />
      </AppLayout>
    );
  }

  if (!project) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center py-20">
          <p className="text-lg font-medium">Project not found</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push("/projects")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">{project.name}</h1>
              <Badge variant="secondary">{project.key}</Badge>
            </div>
            {project.description && (
              <p className="text-sm text-muted-foreground">{project.description}</p>
            )}
          </div>
        </div>

        <Tabs defaultValue="tickets">
          <TabsList>
            <TabsTrigger value="tickets">Tickets</TabsTrigger>
            <TabsTrigger value="board">Board</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="tickets" className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  className="rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="todo">Todo</option>
                  <option value="in_progress">In Progress</option>
                  <option value="review">Review</option>
                  <option value="done">Done</option>
                </select>
                <select
                  className="rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                >
                  <option value="all">All Priority</option>
                  <option value="1">Critical</option>
                  <option value="2">High</option>
                  <option value="3">Medium</option>
                  <option value="4">Low</option>
                </select>
                <select
                  className="rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                  value={assigneeFilter}
                  onChange={(e) => setAssigneeFilter(e.target.value)}
                >
                  <option value="all">All Assignees</option>
                  {(users || []).map((u) => (
                    <option key={u.id} value={u.id}>
                      {[u.firstName, u.lastName].filter(Boolean).join(" ")}
                    </option>
                  ))}
                </select>
              </div>
              <Button onClick={() => router.push(`/projects/${projectId}/tickets/new`)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Ticket
              </Button>
            </div>

            <div className="space-y-2">
              {filteredTickets.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-10">
                    <p className="text-sm text-muted-foreground">No tickets found</p>
                  </CardContent>
                </Card>
              ) : (
                filteredTickets.map((ticket) => <TicketCard key={ticket.id} ticket={ticket} />)
              )}
            </div>
          </TabsContent>

          <TabsContent value="board">
            <Card>
              <CardContent className="py-10 text-center">
                <p className="text-muted-foreground">
                  <Link href={`/projects/${projectId}/board`} className="text-primary hover:underline">
                    View full board
                  </Link>
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Project Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium">Name</p>
                  <p className="text-sm text-muted-foreground">{project.name}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Key</p>
                  <p className="text-sm text-muted-foreground">{project.key}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Members</p>
                  <div className="flex flex-wrap gap-2">
                    {project.members?.map((pm) => {
                      const member = pm.user;
                      if (!member) return null;
                      const initials =
                        (member.firstName?.[0] || "") + (member.lastName?.[0] || "") || "U";
                      return (
                        <div
                          key={pm.userId}
                          className="flex items-center gap-2 rounded-md border px-2 py-1"
                        >
                          <Avatar className="h-6 w-6">
                            <AvatarImage src={member.avatarUrl} />
                            <AvatarFallback className="text-[10px]">{initials}</AvatarFallback>
                          </Avatar>
                          <span className="text-sm">
                            {[member.firstName, member.lastName].filter(Boolean).join(" ")}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <Button variant="outline" onClick={() => router.push(`/projects/${projectId}/settings`)}>
                  <Settings className="mr-2 h-4 w-4" />
                  Full Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}

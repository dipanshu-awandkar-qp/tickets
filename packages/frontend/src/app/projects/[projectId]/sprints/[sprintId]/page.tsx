"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layouts/app-layout";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { TicketCard } from "@/components/features/tickets/ticket-card";
import { toast } from "@/lib/hooks/use-toast";
import { ArrowLeft, Play, CheckCircle2 } from "lucide-react";
import type { Sprint } from "@/types";

export default function SprintDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const projectId = params.projectId as string;
  const sprintId = params.sprintId as string;

  const { data: sprint, isLoading } = useQuery({
    queryKey: ["sprint", sprintId],
    queryFn: () => apiClient.get<Sprint>(`/sprints/${sprintId}`),
  });

  const startMutation = useMutation({
    mutationFn: () => apiClient.patch(`/sprints/${sprintId}/start`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sprint", sprintId] });
      queryClient.invalidateQueries({ queryKey: ["project-sprints", projectId] });
      toast({ title: "Sprint started" });
    },
  });

  const completeMutation = useMutation({
    mutationFn: () => apiClient.patch(`/sprints/${sprintId}/complete`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sprint", sprintId] });
      queryClient.invalidateQueries({ queryKey: ["project-sprints", projectId] });
      toast({ title: "Sprint completed" });
    },
  });

  if (isLoading) {
    return (
      <AppLayout>
        <Skeleton className="h-8 w-48 mb-4" />
        <Skeleton className="h-32 w-full mb-4" />
        <Skeleton className="h-64 w-full" />
      </AppLayout>
    );
  }

  if (!sprint) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center py-20">
          <p className="text-lg font-medium">Sprint not found</p>
        </div>
      </AppLayout>
    );
  }

  const total = sprint.tickets?.length || 0;
  const done =
    sprint.tickets?.filter(
      (t) => t.status?.category === "done" || t.status?.name === "Done"
    ).length || 0;
  const progress = total > 0 ? (done / total) * 100 : 0;

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push(`/projects/${projectId}/sprints`)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">{sprint.name}</h1>
              <Badge variant={sprint.status === "active" ? "default" : sprint.status === "completed" ? "outline" : "secondary"}>
                {sprint.status.charAt(0).toUpperCase() + sprint.status.slice(1)}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {sprint.startDate
                ? new Date(sprint.startDate).toLocaleDateString()
                : "No start date"}
              {" - "}
              {sprint.endDate
                ? new Date(sprint.endDate).toLocaleDateString()
                : "No end date"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {sprint.status === "planned" && (
              <Button onClick={() => startMutation.mutate()} disabled={startMutation.isPending}>
                <Play className="mr-2 h-4 w-4" />
                {startMutation.isPending ? "Starting..." : "Start Sprint"}
              </Button>
            )}
            {sprint.status === "active" && (
              <Button
                variant="outline"
                onClick={() => completeMutation.mutate()}
                disabled={completeMutation.isPending}
              >
                <CheckCircle2 className="mr-2 h-4 w-4" />
                {completeMutation.isPending ? "Completing..." : "Complete Sprint"}
              </Button>
            )}
          </div>
        </div>

        {sprint.goal && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Sprint Goal</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{sprint.goal}</p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Progress</CardTitle>
            <CardDescription>
              {done} of {total} tickets completed
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-3 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${Math.min(progress, 100)}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {Math.round(progress)}% complete
            </p>
          </CardContent>
        </Card>

        <div>
          <h3 className="text-sm font-medium mb-3">
            Tickets ({total})
          </h3>
          {total === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 rounded-lg border border-dashed">
              <p className="text-sm text-muted-foreground">No tickets in this sprint</p>
            </div>
          ) : (
            <div className="space-y-2">
              {(sprint.tickets || []).map((ticket) => (
                <TicketCard key={ticket.id} ticket={ticket} />
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}

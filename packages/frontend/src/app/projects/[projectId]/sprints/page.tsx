"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layouts/app-layout";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ArrowLeft, Plus, Calendar } from "lucide-react";
import type { Sprint } from "@/types";

const statusBadge: Record<string, "default" | "secondary" | "outline"> = {
  planned: "secondary",
  active: "default",
  completed: "outline",
};

export default function SprintsPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const projectId = params.projectId as string;
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sprintName, setSprintName] = useState("");
  const [goal, setGoal] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { data: sprints, isLoading } = useQuery({
    queryKey: ["project-sprints", projectId],
    queryFn: () => apiClient.get<Sprint[]>(`/projects/${projectId}/sprints`),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiClient.post<Sprint>(`/projects/${projectId}/sprints`, {
        name: sprintName,
        goal,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project-sprints", projectId] });
      setDialogOpen(false);
      setSprintName("");
      setGoal("");
      setStartDate("");
      setEndDate("");
    },
  });

  if (isLoading) {
    return (
      <AppLayout>
        <Skeleton className="h-8 w-48 mb-4" />
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-lg" />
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
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Sprints</h1>
              <p className="text-sm text-muted-foreground">Plan and track sprints</p>
            </div>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Create Sprint
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Sprint</DialogTitle>
                <DialogDescription>Add a new sprint to this project.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    placeholder="Sprint 1"
                    value={sprintName}
                    onChange={(e) => setSprintName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="goal">Goal</Label>
                  <textarea
                    id="goal"
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    placeholder="Sprint goal"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="startDate">Start date</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="endDate">End date</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button
                  onClick={() => createMutation.mutate()}
                  disabled={!sprintName || createMutation.isPending}
                >
                  {createMutation.isPending ? "Creating..." : "Create"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {(!sprints || sprints.length === 0) ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">No sprints yet</p>
            <p className="text-sm text-muted-foreground">
              Create your first sprint to start planning.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {sprints.map((sprint) => {
              const total = sprint.tickets?.length || 0;
              const done =
                sprint.tickets?.filter(
                  (t) => t.status?.category === "done" || t.status?.name === "Done"
                ).length || 0;
              const progress = total > 0 ? (done / total) * 100 : 0;
              const variant = statusBadge[sprint.status] || "secondary";

              return (
                <Card
                  key={sprint.id}
                  className={`cursor-pointer transition-colors hover:bg-accent/50 ${
                    sprint.status === "active" ? "border-primary/50 ring-1 ring-primary/20" : ""
                  }`}
                  onClick={() =>
                    router.push(`/projects/${projectId}/sprints/${sprint.id}`)
                  }
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <CardTitle className="text-base">{sprint.name}</CardTitle>
                        <Badge variant={variant}>
                          {sprint.status.charAt(0).toUpperCase() + sprint.status.slice(1)}
                        </Badge>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {sprint.startDate
                          ? new Date(sprint.startDate).toLocaleDateString()
                          : "No start date"}
                        {" - "}
                        {sprint.endDate
                          ? new Date(sprint.endDate).toLocaleDateString()
                          : "No end date"}
                      </span>
                    </div>
                    {sprint.goal && (
                      <CardDescription className="mt-1">{sprint.goal}</CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4">
                      <div className="text-sm">
                        <span className="font-medium">{done}</span>
                        <span className="text-muted-foreground">/{total} done</span>
                      </div>
                      <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

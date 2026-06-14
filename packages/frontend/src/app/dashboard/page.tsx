"use client";

import { useQuery } from "@tanstack/react-query";
import { AppLayout } from "@/components/layouts/app-layout";
import { useCurrentUser } from "@/lib/hooks/use-current-user";
import { apiClient } from "@/lib/api-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TicketCard } from "@/components/features/tickets/ticket-card";
import type { Ticket, Sprint, Project } from "@/types";

export default function DashboardPage() {
  const { user } = useCurrentUser();

  const { data: assignedTickets, isLoading } = useQuery({
    queryKey: ["tickets", "assigned"],
    queryFn: () => apiClient.get<Ticket[]>("/tickets?assignedToMe=true"),
  });

  const { data: myTickets } = useQuery({
    queryKey: ["tickets", "my-open"],
    queryFn: () => apiClient.get<Ticket[]>("/tickets?reportedByMe=true"),
  });

  const { data: projects } = useQuery({
    queryKey: ["projects"],
    queryFn: () => apiClient.get<Project[]>("/projects"),
  });

  const { data: activeSprints } = useQuery({
    queryKey: ["sprints", "active"],
    queryFn: () => apiClient.get<Sprint[]>("/sprints?status=active"),
  });

  const displayName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(" ") || "User"
    : "";
  const recentTickets = assignedTickets?.slice(0, 5) || [];
  const assignedCount = assignedTickets?.length || 0;
  const openCount = myTickets?.length || 0;

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Welcome back{displayName ? `, ${displayName.split(" ")[0]}` : ""}
          </h1>
          <p className="text-muted-foreground">
            Here&apos;s an overview of your projects and tickets.
          </p>
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-5 w-32" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-16 mb-2" />
                  <Skeleton className="h-4 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Assigned Tickets</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{assignedCount}</div>
                <p className="text-xs text-muted-foreground">Tickets assigned to you</p>
                <div className="mt-4 space-y-2">
                  {recentTickets.length === 0 && (
                    <p className="text-sm text-muted-foreground">No tickets assigned</p>
                  )}
                  {recentTickets.map((ticket) => (
                    <TicketCard key={ticket.id} ticket={ticket} />
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">My Open Tickets</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{openCount}</div>
                <p className="text-xs text-muted-foreground">Reported by you</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Projects</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{projects?.length || 0}</div>
                <p className="text-xs text-muted-foreground">Active projects</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Active Sprint</CardTitle>
              </CardHeader>
              <CardContent>
                {!activeSprints || activeSprints.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No active sprint</p>
                ) : (
                  <>
                    <div className="text-lg font-semibold">{activeSprints[0].name}</div>
                    <p className="text-xs text-muted-foreground">
                      {activeSprints[0].tickets?.length || 0} tickets
                    </p>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Team Velocity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex h-24 items-center justify-center rounded-md border border-dashed">
                  <p className="text-sm text-muted-foreground">Chart placeholder</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Burn Down</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex h-24 items-center justify-center rounded-md border border-dashed">
                  <p className="text-sm text-muted-foreground">Chart placeholder</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

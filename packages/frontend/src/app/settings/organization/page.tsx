"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AppLayout } from "@/components/layouts/app-layout";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/lib/hooks/use-toast";
import { useCurrentUser } from "@/lib/hooks/use-current-user";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type OrgData = {
  id: string; name: string; slug: string;
  members: Array<{ id: string; email: string; firstName?: string; lastName?: string; avatarUrl?: string; role: string }>;
};

export default function OrganizationSettingsPage() {
  const { user } = useCurrentUser();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");

  const { data: orgData, isLoading: loadingOrg } = useQuery<OrgData>({
    queryKey: ["organization", "current"],
    queryFn: () => apiClient.get<OrgData>("/organizations/current"),
    enabled: user?.role === "admin",
  });

  const updateMutation = useMutation({
    mutationFn: () => apiClient.put("/organizations/current", { name, slug }),
    onSuccess: () => {
      toast({ title: "Organization updated" });
    },
  });

  if (user?.role !== "admin") {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center py-20">
          <p className="text-lg font-medium">Access denied</p>
          <p className="text-sm text-muted-foreground">
            Only organization administrators can access this page.
          </p>
        </div>
      </AppLayout>
    );
  }

  if (loadingOrg) {
    return (
      <AppLayout>
        <Skeleton className="h-8 w-48 mb-4" />
        <Skeleton className="h-64 w-full max-w-2xl" />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Organization Settings</h1>
          <p className="text-muted-foreground">Manage your organization</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>General</CardTitle>
            <CardDescription>Update your organization details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Organization name</Label>
              <Input
                id="name"
                defaultValue={orgData?.name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">Slug</Label>
              <Input
                id="slug"
                defaultValue={orgData?.slug}
                onChange={(e) => setSlug(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Used in URLs: /orgs/{orgData?.slug || "your-slug"}
              </p>
            </div>
            <Button
              onClick={() => updateMutation.mutate()}
              disabled={updateMutation.isPending}
            >
              {updateMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Members</CardTitle>
            <CardDescription>
              {orgData?.members?.length || 0} member{(orgData?.members?.length || 0) !== 1 ? "s" : ""}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {(orgData?.members || []).map((member: any) => {
                const initials =
                  (member.firstName?.[0] || "") + (member.lastName?.[0] || "") ||
                  member.email?.[0]?.toUpperCase() ||
                  "U";
                return (
                  <div
                    key={member.id}
                    className="flex items-center justify-between rounded-md border px-3 py-2"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={member.avatarUrl} />
                        <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">
                          {[member.firstName, member.lastName].filter(Boolean).join(" ") || member.email}
                        </p>
                        <p className="text-xs text-muted-foreground">{member.email}</p>
                      </div>
                    </div>
                    <span className="text-xs capitalize text-muted-foreground">
                      {member.role}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

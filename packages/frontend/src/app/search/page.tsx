"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { AppLayout } from "@/components/layouts/app-layout";
import { apiClient } from "@/lib/api-client";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { TicketCard } from "@/components/features/tickets/ticket-card";
import { ProjectCard } from "@/components/features/projects/project-card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { Search as SearchIcon } from "lucide-react";
import type { Ticket, Project, User } from "@/types";

interface SearchResults {
  tickets?: Ticket[];
  projects?: Project[];
  users?: User[];
}

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryParam = searchParams.get("q") || "";
  const [query, setQuery] = useState(queryParam);

  useEffect(() => {
    setQuery(queryParam);
  }, [queryParam]);

  const { data, isLoading } = useQuery({
    queryKey: ["search", query],
    queryFn: () => apiClient.get<SearchResults>(`/search?q=${encodeURIComponent(query)}`),
    enabled: query.length > 0,
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  }

  const tickets = data?.tickets || [];
  const projects = data?.projects || [];
  const users = data?.users || [];
  const hasResults = tickets.length > 0 || projects.length > 0 || users.length > 0;

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Search</h1>
          <p className="text-muted-foreground">Search across tickets, projects, and users</p>
        </div>

        <form onSubmit={handleSubmit} className="relative">
          <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search tickets, projects..."
            className="pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </form>

        {!query && (
          <div className="flex flex-col items-center justify-center py-20">
            <SearchIcon className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">Search everything</p>
            <p className="text-sm text-muted-foreground">
              Enter a search term to find tickets, projects, and users
            </p>
          </div>
        )}

        {query && isLoading && (
          <div className="space-y-4">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-24 w-full" />
          </div>
        )}

        {query && !isLoading && !hasResults && (
          <div className="flex flex-col items-center justify-center py-20">
            <p className="text-lg font-medium">No results found</p>
            <p className="text-sm text-muted-foreground">
              No results for &quot;{query}&quot;. Try a different search term.
            </p>
          </div>
        )}

        {query && !isLoading && hasResults && (
          <div className="space-y-8">
            {tickets.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-lg font-semibold">Tickets ({tickets.length})</h2>
                <div className="space-y-2">
                  {tickets.map((ticket) => (
                    <TicketCard key={ticket.id} ticket={ticket} />
                  ))}
                </div>
              </div>
            )}

            {projects.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-lg font-semibold">Projects ({projects.length})</h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {projects.map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
                </div>
              </div>
            )}

            {users.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-lg font-semibold">Users ({users.length})</h2>
                <div className="space-y-2">
                  {users.map((user) => {
                    const initials =
                      (user.firstName?.[0] || "") + (user.lastName?.[0] || "") ||
                      user.email?.[0]?.toUpperCase() || "U";
                    return (
                      <Link
                        key={user.id}
                        href={`/users/${user.id}`}
                        className="flex items-center gap-3 rounded-lg border bg-card p-3 transition-colors hover:bg-accent/50"
                      >
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={user.avatarUrl} />
                          <AvatarFallback>{initials}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">
                            {[user.firstName, user.lastName].filter(Boolean).join(" ")}
                          </p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <AppLayout>
        <div className="space-y-6">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-10 w-full" />
        </div>
      </AppLayout>
    }>
      <SearchContent />
    </Suspense>
  );
}

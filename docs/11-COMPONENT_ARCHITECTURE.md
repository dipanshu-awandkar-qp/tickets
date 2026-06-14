# React Component Architecture

## 1. Component Hierarchy Tree

```
<App>
  <Providers>                              -- Zustand, TanStack Query, Theme, Auth
    <RootLayout>                           -- src/app/layout.tsx
      <QueryProvider>
        <ThemeProvider>
          <AuthProvider>
            <NotificationProvider>
              <AppShell>                   -- Main app wrapper (sidebar + content)
                <Sidebar>
                  <SidebarNav />
                  <SidebarFooter />
                </Sidebar>
                <MainContent>
                  <TopHeader>
                    <Breadcrumbs />
                    <GlobalSearch />
                    <NotificationBell />
                    <UserMenu />
                  </TopHeader>
                  <PageContent>
                    {/* Page-level components rendered by App Router */}
                  </PageContent>
                </MainContent>
              </AppShell>
            </NotificationProvider>
          </AuthProvider>
        </ThemeProvider>
      </QueryProvider>
    </RootLayout>
  </Providers>
</App>
```

### Page-level Composition

```
/app/dashboard
  <DashboardPage>
    <DashboardHeader />
    <DashboardGrid>
      <WidgetCard title="My Tasks"><MyTasksWidget /></WidgetCard>
      <WidgetCard title="Sprint Progress"><SprintProgress /></WidgetCard>
      <WidgetCard title="Burndown"><BurndownChart /></WidgetCard>
      <WidgetCard title="Team Activity"><TeamActivityWidget /></WidgetCard>
    </DashboardGrid>
  </DashboardPage>

/app/projects/[id]/board
  <ProjectBoardPage>
    <ProjectHeader />
    <BoardViewToggle />
    <KanbanBoard>
      <KanbanColumn status="todo">
        <KanbanCard />
        <KanbanCard />
      </KanbanColumn>
      <KanbanColumn status="in_progress">
        <KanbanCard />
      </KanbanColumn>
      <KanbanColumn status="done">
        <KanbanCard />
      </KanbanColumn>
    </KanbanBoard>
  </ProjectBoardPage>

/app/tickets/[id]
  <TicketDetailPage>
    <TicketDetail>
      <TicketStatusBadge />
      <PriorityIndicator />
      <TicketMetadata />
      <TicketDescription />
      <TicketActivity>
        <CommentThread>
          <CommentItem />
          <CommentItem />
          <CommentForm>
            <MentionInput />
          </CommentForm>
        </CommentThread>
      </TicketActivity>
    </TicketDetail>
  </TicketDetailPage>
```

---

## 2. Directory Structure — `src/components/`

```
src/components/
├── ui/                          # Primitive, generic UI components (design system)
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Select.tsx
│   ├── Modal.tsx
│   ├── Dialog.tsx
│   ├── DropdownMenu.tsx
│   ├── Popover.tsx
│   ├── Tooltip.tsx
│   ├── Avatar.tsx
│   ├── Badge.tsx
│   ├── Card.tsx
│   ├── Tabs.tsx
│   ├── Table.tsx
│   ├── Toast.tsx
│   ├── Spinner.tsx
│   ├── Skeleton.tsx
│   ├── Icons.tsx
│   └── index.ts
│
├── shared/                      # Reusable cross-feature components
│   ├── DataTable/
│   │   ├── DataTable.tsx
│   │   ├── DataTablePagination.tsx
│   │   ├── DataTableToolbar.tsx
│   │   └── index.ts
│   ├── PageHeader.tsx
│   ├── EmptyState.tsx
│   ├── ErrorBoundary.tsx
│   ├── ConfirmDialog.tsx
│   ├── InfiniteScroll.tsx
│   ├── FileUploader.tsx
│   ├── DebouncedInput.tsx
│   └── index.ts
│
├── features/                    # Feature-specific components
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   ├── SignupForm.tsx
│   │   ├── OAuthButtons.tsx
│   │   ├── ForgotPasswordForm.tsx
│   │   ├── ResetPasswordForm.tsx
│   │   └── index.ts
│   │
│   ├── board/
│   │   ├── KanbanBoard.tsx
│   │   ├── KanbanColumn.tsx
│   │   ├── KanbanCard.tsx
│   │   ├── Swimlane.tsx
│   │   ├── BoardFilters.tsx
│   │   └── index.ts
│   │
│   ├── comments/
│   │   ├── CommentThread.tsx
│   │   ├── CommentItem.tsx
│   │   ├── CommentForm.tsx
│   │   ├── MentionInput.tsx
│   │   ├── MentionSuggestions.tsx
│   │   └── index.ts
│   │
│   ├── dashboard/
│   │   ├── DashboardGrid.tsx
│   │   ├── WidgetCard.tsx
│   │   ├── BurndownChart.tsx
│   │   ├── SprintProgress.tsx
│   │   ├── MyTasksWidget.tsx
│   │   ├── TeamActivityWidget.tsx
│   │   └── index.ts
│   │
│   ├── notifications/
│   │   ├── NotificationBell.tsx
│   │   ├── NotificationList.tsx
│   │   ├── NotificationItem.tsx
│   │   ├── NotificationPreferences.tsx
│   │   └── index.ts
│   │
│   ├── projects/
│   │   ├── ProjectList.tsx
│   │   ├── ProjectCard.tsx
│   │   ├── ProjectBoard.tsx
│   │   ├── ProjectCalendar.tsx
│   │   ├── ProjectTimeline.tsx
│   │   ├── ProjectSettings.tsx
│   │   ├── ProjectMembers.tsx
│   │   └── index.ts
│   │
│   ├── search/
│   │   ├── GlobalSearch.tsx
│   │   ├── SearchResults.tsx
│   │   ├── SearchFilters.tsx
│   │   ├── SearchResultItem.tsx
│   │   └── index.ts
│   │
│   ├── settings/
│   │   ├── SettingsNav.tsx
│   │   ├── UserProfileForm.tsx
│   │   ├── OrgSettings.tsx
│   │   ├── ProjectSettings.tsx
│   │   ├── NotificationPreferences.tsx
│   │   └── index.ts
│   │
│   ├── sprints/
│   │   ├── SprintList.tsx
│   │   ├── SprintPlanning.tsx
│   │   ├── SprintActive.tsx
│   │   ├── SprintProgressBar.tsx
│   │   ├── SprintGoals.tsx
│   │   └── index.ts
│   │
│   └── tickets/
│       ├── TicketList.tsx
│       ├── TicketCard.tsx
│       ├── TicketDetail.tsx
│       ├── TicketForm.tsx
│       ├── TicketStatusBadge.tsx
│       ├── PriorityIndicator.tsx
│       ├── TicketMetadata.tsx
│       ├── TicketActivity.tsx
│       ├── TicketFilters.tsx
│       └── index.ts
│
└── layouts/                     # Layout components
    ├── AppShell.tsx
    ├── Sidebar.tsx
    ├── SidebarNav.tsx
    ├── SidebarFooter.tsx
    ├── TopHeader.tsx
    ├── Breadcrumbs.tsx
    ├── UserMenu.tsx
    ├── AuthLayout.tsx
    └── index.ts
```

---

## 3. Component Patterns

### 3.1 Compound Components

Used when a parent manages implicit state shared by multiple children via React Context.

**Example — `KanbanBoard`:**

```tsx
// Parent provides DnD context, column order, drag state
<KanbanBoard projectId="123">
  <KanbanColumn status="todo" title="To Do">
    <KanbanCard ticketId="1" />
    <KanbanCard ticketId="2" />
  </KanbanColumn>
  <KanbanColumn status="in_progress" title="In Progress">
    <KanbanCard ticketId="3" />
  </KanbanColumn>
  <KanbanColumn status="done" title="Done">
    <KanbanCard ticketId="4" />
  </KanbanColumn>
</KanbanBoard>
```

```tsx
// Implementation pattern
// KanbanBoard.tsx
const KanbanBoardContext = createContext<KanbanBoardContextValue | null>(null);

export function KanbanBoard({ projectId, children }: Props) {
  const { data: columns } = useQuery(...);
  const [draggedItem, setDraggedItem] = useState<DragItem | null>(null);

  return (
    <KanbanBoardContext.Provider value={{ columns, draggedItem, setDraggedItem, projectId }}>
      <DndContext onDragStart={...} onDragEnd={...}>
        <div className="flex gap-4 overflow-x-auto">
          {children}
        </div>
      </DndContext>
    </KanbanBoardContext.Provider>
  );
}

export function KanbanColumn({ status, title, children }: ColumnProps) {
  const { columns, draggedItem } = useKanbanBoardContext();
  const columnTickets = columns[status];

  return (
    <div className="flex flex-col w-72">
      <h3>{title} ({columnTickets.length})</h3>
      <SortableContext items={columnTickets.map(t => t.id)}>
        {children}
      </SortableContext>
    </div>
  );
}

export function KanbanCard({ ticketId }: CardProps) {
  const { setDraggedItem } = useKanbanBoardContext();
  // ...
}
```

**Also used in:** `CommentThread` (expanded/reply state per thread), `Sidebar` (collapsed state), `DashboardGrid` (layout config).

### 3.2 Controlled / Uncontrolled Components

Components that can be used either with React state (uncontrolled) or external state (controlled).

**Example — `MentionInput`:**

```tsx
// Uncontrolled (internal state)
<MentionInput
  placeholder="Type @ to mention..."
  onMentionSelect={(user) => console.log(user)}
/>

// Controlled (external state)
<MentionInput
  value={commentBody}
  onChange={setCommentBody}
  mentions={filteredUsers}
  onMentionSelect={handleMention}
/>
```

```tsx
// Implementation pattern
export function MentionInput({
  value: controlledValue,
  onChange: controlledOnChange,
  mentions,
  onMentionSelect,
  placeholder,
}: MentionInputProps) {
  const isControlled = controlledValue !== undefined;
  const [internalValue, setInternalValue] = useState('');
  const value = isControlled ? controlledValue : internalValue;

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    if (!isControlled) setInternalValue(newValue);
    controlledOnChange?.(newValue);
    // Detect @ pattern and show mention suggestions
  };

  return (
    <div className="relative">
      <textarea value={value} onChange={handleChange} placeholder={placeholder} />
      {mentions && mentions.length > 0 && (
        <MentionSuggestions users={mentions} onSelect={onMentionSelect} />
      )}
    </div>
  );
}
```

**Also used in:** `TicketForm` (edit vs create), `SearchFilters`, `ProjectSettings` form fields.

### 3.3 Render Props

Used when a component's visual rendering needs to be customized by the consumer.

**Example — `DataTable`:**

```tsx
<DataTable data={tickets} columns={columns}>
  {(table) => (
    <>
      <DataTableToolbar table={table} />
      <Table>
        <TableHeader />
        <TableBody>
          {table.getRowModel().rows.map(row => (
            <TableRow key={row.id}>
              {row.getVisibleCells().map(cell => (
                <TableCell key={cell.id}>
                  <flexRender
                    content={cell.column.columnDef.cell}
                    props={cell.getContext()}
                  />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <DataTablePagination table={table} />
    </>
  )}
</DataTable>
```

**Also used in:** `InfiniteScroll` (render prop for load-more trigger), `ErrorBoundary` (fallback render), `EmptyState`.

---

## 4. State Management Approaches

| Component(s) | State Tool | Rationale |
|---|---|---|
| `KanbanBoard`, `KanbanColumn`, `KanbanCard` | **Local state** (`useState`) | Drag-and-drop state is ephemeral; no reason to persist or share globally. |
| `GlobalSearch` | **Local state** + **TanStack Query** (debounced) | Input state is local; search results fetched via query keyed on debounced input. |
| `LoginForm`, `SignupForm`, `TicketForm` | **Local state** (`useState`/`useReducer`) or **React Hook Form** | Form state is scoped to the form; submission calls TanStack Query mutations. |
| `NotificationBell`, `NotificationList` | **Zustand store** (`useNotificationStore`) | Unread count badge must update globally across layouts. |
| `TicketList`, `ProjectList`, `SprintList` | **TanStack Query** (`useQuery`/`useInfiniteQuery`) | Server-state caching, pagination, refetching, optimistic updates. |
| `TicketStatusBadge`, `PriorityIndicator` | **Derived from props** (pure components) | No internal state; render purely from `status`/`priority` props. |
| `DashboardGrid`, `WidgetCard` | **TanStack Query** + **Zustand** (layout preferences) | Widget data is server-state; layout configuration persisted in local store. |
| `Sidebar`, `SidebarNav` | **Zustand store** (`useUIStore`) | Sidebar collapsed/expanded state must be accessible from any component. |
| `CommentThread`, `CommentItem` | **Local state** (reply expansion) + **TanStack Query** (comment data) | UI state localized; comments fetched/mutated via queries. |
| `SprintPlanning` | **TanStack Query** (backlog/sprint data) + **Zustand** (selected tickets) | Selected tickets for sprint assignment held in local store during planning session. |
| `UserProfileForm`, `OrgSettings` | **React Hook Form** + **TanStack Query** (mutations) | Form validation via RHF; submit via `useMutation`. |
| `DataTable` | **TanStack Table** (headless UI state) | Table sorting, filtering, row selection, pagination state managed by `@tanstack/react-table`. |

### Store Structure

```ts
// src/lib/stores/ui-store.ts
interface UIState {
  sidebarCollapsed: boolean;
  sidebarWidth: number;
  theme: 'light' | 'dark' | 'system';
  toggleSidebar: () => void;
  setTheme: (theme: UIState['theme']) => void;
}

// src/lib/stores/notification-store.ts
interface NotificationState {
  unreadCount: number;
  notifications: Notification[];
  fetchUnreadCount: () => Promise<void>;
  markAsRead: (id: string) => void;
  addNotification: (n: Notification) => void;
}

// src/lib/stores/sprint-store.ts
interface SprintState {
  selectedTicketIds: Set<string>;
  toggleTicket: (id: string) => void;
  clearSelection: () => void;
}
```

---

## 5. Data Flow Patterns

### 5.1 Props (Parent → Child)

Data flows down from page components through the tree:

```
DashboardPage (fetches data via useQuery)
  └─ DashboardGrid (receives widgetConfigs as props)
      ├─ WidgetCard (receives title, children)
      │   └─ MyTasksWidget (receives userId, fetches own data)
      ├─ WidgetCard
      │   └─ SprintProgress (receives sprintId prop)
      └─ WidgetCard
          └─ BurndownChart (receives sprintId prop)
```

### 5.2 Callbacks (Child → Parent)

Child components communicate upward through callback props:

```tsx
// TicketCard → TicketList (→ page)
function TicketList() {
  const handleStatusChange = (ticketId: string, newStatus: Status) => {
    mutate({ ticketId, status: newStatus });
  };

  return (
    <div>
      {tickets.map(ticket => (
        <TicketCard
          key={ticket.id}
          ticket={ticket}
          onStatusChange={handleStatusChange}
          onAssign={handleAssign}
          onClick={() => router.push(`/tickets/${ticket.id}`)}
        />
      ))}
    </div>
  );
}
```

### 5.3 Context (Cross-cutting, implicit)

Contexts are created for concerns that span many levels of the tree without explicit prop drilling:

| Context | Provider Location | Consumers |
|---|---|---|
| `AuthContext` | `RootLayout` / `AuthProvider` | `Sidebar`, `TopHeader`, `UserMenu`, `OAuthButtons`, `ProtectedRoute` |
| `ThemeContext` | `RootLayout` / `ThemeProvider` | All UI components via `className` |
| `NotificationContext` | `AppShell` / `NotificationProvider` | `NotificationBell`, `NotificationList`, `NotificationItem` |
| `ProjectContext` | `ProjectLayout` | `ProjectBoard`, `ProjectCalendar`, `ProjectSettings`, `ProjectTimeline` |
| `BoardContext` | `KanbanBoard` | `KanbanColumn`, `KanbanCard` (compound) |

### 5.4 Zustand Store (Global application state)

Direct store access via hooks, bypassing prop drilling:

```tsx
// Sidebar.tsx
function Sidebar() {
  const collapsed = useUIStore(state => state.sidebarCollapsed);
  const toggle = useUIStore(state => state.toggleSidebar);

  return (
    <aside data-collapsed={collapsed}>
      <button onClick={toggle}>Toggle</button>
      <SidebarNav />
    </aside>
  );
}
```

### 5.5 TanStack Query (Server-state)

All server data flows through TanStack Query for caching, deduplication, and optimistic updates:

```tsx
// TicketList.tsx
function TicketList() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['tickets', { projectId, status, priority, assignee }],
    queryFn: () => ticketService.list({ projectId, status, priority, assignee }),
  });

  const createMutation = useMutation({
    mutationFn: ticketService.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tickets'] }),
  });

  // ...
}
```

---

## 6. Data Flow Diagram (Textual)

```
┌─────────────────────────────────────────────────────────────────┐
│                        Page Component                           │
│  (Server Component / Client boundary)                           │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  TanStack Query  ◄────  API Client (src/lib/api/)  ◄──  API ││
│  │  (useQuery/useMutation)                                    ││
│  │       │                                                    ││
│  │       ▼                                                    ││
│  │  Zustand Store  ◄────  UI Events / Side Effects             ││
│  │       │                                                    ││
│  │       ▼                                                    ││
│  │  React Context  ◄────  Shared cross-cutting state           ││
│  │       │                                                    ││
│  │       ▼                                                    ││
│  │  Local State  ◄────  Component-scoped state (forms, DnD)   ││
│  │       │                                                    ││
│  │       ▼                                                    ││
│  │  Props + Callbacks  ───►  Child Components                  ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

---

## 7. Key Design Decisions

| Decision | Choice | Rationale |
|---|---|---|
| State management | Zustand (client) + TanStack Query (server) | Minimal boilerplate; no Redux ceremony; built-in caching for server data. |
| Forms | React Hook Form + Zod | Performant (uncontrolled by default), type-safe validation, good DX. |
| Tables | TanStack Table (headless) | Full control over rendering; works with any UI library. |
| Drag-and-drop | @dnd-kit | Lightweight, accessible, composable, good React integration. |
| Component API | Variant prop pattern (design system) | Consistent API surface: `<Button variant="primary" size="sm" />`. |
| CSS | Tailwind CSS + Radix UI primitives | Utility-first for speed; Radix for accessible, unstyled behavior primitives. |
| Component exports | Barrel `index.ts` per directory | Clean imports: `import { TicketCard, TicketList } from '@/features/tickets'`. |

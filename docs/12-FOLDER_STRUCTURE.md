# Complete Folder Structure

## Project Root

```
tickets/
├── frontend/                     # Next.js frontend application
├── backend/                      # NestJS backend application
├── docs/                         # Project documentation
├── .github/                      # GitHub workflows, templates
│   ├── workflows/
│   │   ├── ci.yml
│   │   ├── cd.yml
│   │   └── pr-checks.yml
│   └── CODEOWNERS
├── .husky/                       # Git hooks
│   ├── pre-commit
│   └── commit-msg
├── docker/
│   ├── Dockerfile.frontend
│   ├── Dockerfile.backend
│   ├── docker-compose.yml
│   └── docker-compose.prod.yml
├── .env.example
├── .gitignore
├── .prettierrc
├── .eslintrc.js
├── commitlint.config.js
├── lerna.json                    # (if monorepo with Lerna/Nx)
├── nx.json                       # (if using Nx)
├── turbo.json                    # (if using Turborepo)
├── package.json                  # Root workspace package.json
├── pnpm-lock.yaml
└── README.md
```

---

## 1. Frontend — Next.js App Router

```
frontend/
├── src/
│   ├── app/                          # App Router (file-based routing)
│   │   ├── layout.tsx                # Root layout (Providers, AppShell)
│   │   ├── page.tsx                  # Home/Landing page
│   │   ├── loading.tsx               # Root loading state
│   │   ├── error.tsx                 # Root error boundary
│   │   ├── not-found.tsx             # 404 page
│   │   ├── globals.css               # Global styles / Tailwind imports
│   │   │
│   │   ├── (auth)/                   # Auth route group (no sidebar)
│   │   │   ├── layout.tsx            # AuthLayout (centered card)
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── signup/
│   │   │   │   └── page.tsx
│   │   │   ├── forgot-password/
│   │   │   │   └── page.tsx
│   │   │   └── reset-password/
│   │   │       └── page.tsx
│   │   │
│   │   ├── (dashboard)/              # Authenticated route group
│   │   │   ├── layout.tsx            # AppShell layout (sidebar + header)
│   │   │   │
│   │   │   ├── dashboard/
│   │   │   │   ├── page.tsx
│   │   │   │   └── loading.tsx
│   │   │   │
│   │   │   ├── projects/
│   │   │   │   ├── page.tsx          # Project list
│   │   │   │   ├── [projectId]/
│   │   │   │   │   ├── page.tsx      # Project detail
│   │   │   │   │   ├── board/
│   │   │   │   │   │   └── page.tsx  # Kanban board
│   │   │   │   │   ├── calendar/
│   │   │   │   │   │   └── page.tsx  # Calendar view
│   │   │   │   │   ├── timeline/
│   │   │   │   │   │   └── page.tsx  # Gantt/timeline view
│   │   │   │   │   ├── tickets/
│   │   │   │   │   │   └── page.tsx  # Tickets within project
│   │   │   │   │   ├── settings/
│   │   │   │   │   │   └── page.tsx  # Project settings
│   │   │   │   │   └── members/
│   │   │   │   │       └── page.tsx  # Project members
│   │   │   │   └── new/
│   │   │   │       └── page.tsx      # Create project
│   │   │   │
│   │   │   ├── tickets/
│   │   │   │   ├── page.tsx          # Ticket list (all projects)
│   │   │   │   ├── [ticketId]/
│   │   │   │   │   └── page.tsx      # Ticket detail
│   │   │   │   └── new/
│   │   │   │       └── page.tsx      # Create ticket
│   │   │   │
│   │   │   ├── sprints/
│   │   │   │   ├── page.tsx          # Sprint list
│   │   │   │   ├── [sprintId]/
│   │   │   │   │   └── page.tsx      # Sprint detail / active view
│   │   │   │   └── planning/
│   │   │   │       └── page.tsx      # Sprint planning board
│   │   │   │
│   │   │   ├── notifications/
│   │   │   │   └── page.tsx          # Full notification list
│   │   │   │
│   │   │   └── settings/
│   │   │       ├── page.tsx          # User profile
│   │   │       ├── organization/
│   │   │       │   └── page.tsx
│   │   │       └── project/
│   │   │           └── page.tsx
│   │   │
│   │   └── api/                      # Next.js API routes (if needed)
│   │       ├── auth/
│   │       │   └── [...nextauth]/
│   │       │       └── route.ts
│   │       ├── upload/
│   │       │   └── route.ts
│   │       └── webhooks/
│   │           └── route.ts
│   │
│   ├── components/
│   │   ├── ui/                       # Primitive design system components
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Select.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Dialog.tsx
│   │   │   ├── DropdownMenu.tsx
│   │   │   ├── Popover.tsx
│   │   │   ├── Tooltip.tsx
│   │   │   ├── Avatar.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Tabs.tsx
│   │   │   ├── Table.tsx
│   │   │   ├── Toast.tsx
│   │   │   ├── Spinner.tsx
│   │   │   ├── Skeleton.tsx
│   │   │   ├── Icons.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── shared/                   # Reusable cross-feature components
│   │   │   ├── DataTable/
│   │   │   │   ├── DataTable.tsx
│   │   │   │   ├── DataTablePagination.tsx
│   │   │   │   ├── DataTableToolbar.tsx
│   │   │   │   └── index.ts
│   │   │   ├── PageHeader.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── ErrorBoundary.tsx
│   │   │   ├── ConfirmDialog.tsx
│   │   │   ├── InfiniteScroll.tsx
│   │   │   ├── FileUploader.tsx
│   │   │   ├── DebouncedInput.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── features/                 # Feature-specific components
│   │   │   ├── auth/
│   │   │   │   ├── LoginForm.tsx
│   │   │   │   ├── SignupForm.tsx
│   │   │   │   ├── OAuthButtons.tsx
│   │   │   │   ├── ForgotPasswordForm.tsx
│   │   │   │   ├── ResetPasswordForm.tsx
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── dashboard/
│   │   │   │   ├── DashboardGrid.tsx
│   │   │   │   ├── WidgetCard.tsx
│   │   │   │   ├── BurndownChart.tsx
│   │   │   │   ├── SprintProgress.tsx
│   │   │   │   ├── MyTasksWidget.tsx
│   │   │   │   ├── TeamActivityWidget.tsx
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── projects/
│   │   │   │   ├── ProjectList.tsx
│   │   │   │   ├── ProjectCard.tsx
│   │   │   │   ├── ProjectBoard.tsx
│   │   │   │   ├── ProjectCalendar.tsx
│   │   │   │   ├── ProjectTimeline.tsx
│   │   │   │   ├── ProjectSettings.tsx
│   │   │   │   ├── ProjectMembers.tsx
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── tickets/
│   │   │   │   ├── TicketList.tsx
│   │   │   │   ├── TicketCard.tsx
│   │   │   │   ├── TicketDetail.tsx
│   │   │   │   ├── TicketForm.tsx
│   │   │   │   ├── TicketStatusBadge.tsx
│   │   │   │   ├── PriorityIndicator.tsx
│   │   │   │   ├── TicketMetadata.tsx
│   │   │   │   ├── TicketActivity.tsx
│   │   │   │   ├── TicketFilters.tsx
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── board/
│   │   │   │   ├── KanbanBoard.tsx
│   │   │   │   ├── KanbanColumn.tsx
│   │   │   │   ├── KanbanCard.tsx
│   │   │   │   ├── Swimlane.tsx
│   │   │   │   ├── BoardFilters.tsx
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── comments/
│   │   │   │   ├── CommentThread.tsx
│   │   │   │   ├── CommentItem.tsx
│   │   │   │   ├── CommentForm.tsx
│   │   │   │   ├── MentionInput.tsx
│   │   │   │   ├── MentionSuggestions.tsx
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── sprints/
│   │   │   │   ├── SprintList.tsx
│   │   │   │   ├── SprintPlanning.tsx
│   │   │   │   ├── SprintActive.tsx
│   │   │   │   ├── SprintProgressBar.tsx
│   │   │   │   ├── SprintGoals.tsx
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── notifications/
│   │   │   │   ├── NotificationBell.tsx
│   │   │   │   ├── NotificationList.tsx
│   │   │   │   ├── NotificationItem.tsx
│   │   │   │   ├── NotificationPreferences.tsx
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── search/
│   │   │   │   ├── GlobalSearch.tsx
│   │   │   │   ├── SearchResults.tsx
│   │   │   │   ├── SearchFilters.tsx
│   │   │   │   ├── SearchResultItem.tsx
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   └── settings/
│   │   │       ├── SettingsNav.tsx
│   │   │       ├── UserProfileForm.tsx
│   │   │       ├── OrgSettings.tsx
│   │   │       ├── ProjectSettings.tsx
│   │   │       └── index.ts
│   │   │
│   │   └── layouts/                  # Layout components
│   │       ├── AppShell.tsx
│   │       ├── Sidebar.tsx
│   │       ├── SidebarNav.tsx
│   │       ├── SidebarFooter.tsx
│   │       ├── TopHeader.tsx
│   │       ├── Breadcrumbs.tsx
│   │       ├── UserMenu.tsx
│   │       ├── AuthLayout.tsx
│   │       └── index.ts
│   │
│   ├── lib/                          # Shared utilities and configuration
│   │   ├── api/                      # API client layer
│   │   │   ├── client.ts             # Axios/fetch instance with interceptors
│   │   │   ├── auth.ts               # Auth API calls
│   │   │   ├── tickets.ts            # Ticket API calls
│   │   │   ├── projects.ts           # Project API calls
│   │   │   ├── comments.ts           # Comment API calls
│   │   │   ├── sprints.ts            # Sprint API calls
│   │   │   ├── notifications.ts      # Notification API calls
│   │   │   ├── users.ts              # User API calls
│   │   │   ├── search.ts             # Search API calls
│   │   │   ├── organizations.ts      # Organization API calls
│   │   │   ├── upload.ts             # File upload API calls
│   │   │   └── index.ts
│   │   │
│   │   ├── hooks/                    # Custom React hooks
│   │   │   ├── useAuth.ts
│   │   │   ├── useDebounce.ts
│   │   │   ├── useMediaQuery.ts
│   │   │   ├── useIntersectionObserver.ts
│   │   │   ├── useLocalStorage.ts
│   │   │   ├── useClickOutside.ts
│   │   │   ├── usePagination.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── stores/                   # Zustand state stores
│   │   │   ├── ui-store.ts           # Sidebar, theme, layout preferences
│   │   │   ├── notification-store.ts # Unread count, notification list
│   │   │   ├── sprint-store.ts       # Sprint planning selection state
│   │   │   └── index.ts
│   │   │
│   │   ├── utils/                    # Pure utility functions
│   │   │   ├── cn.ts                 # clsx + tailwind-merge helper
│   │   │   ├── date.ts               # Date formatting helpers
│   │   │   ├── formatters.ts         # Number, string formatters
│   │   │   ├── validators.ts         # Zod schemas / validation
│   │   │   ├── constants.ts          # App-wide constants
│   │   │   └── index.ts
│   │   │
│   │   └── providers/                # React context providers
│   │       ├── AuthProvider.tsx
│   │       ├── ThemeProvider.tsx
│   │       ├── QueryProvider.tsx
│   │       ├── NotificationProvider.tsx
│   │       └── index.ts
│   │
│   ├── types/                        # TypeScript type definitions
│   │   ├── api.ts                    # API response/request types
│   │   ├── models.ts                 # Domain model interfaces
│   │   ├── auth.ts                   # Auth-related types
│   │   ├── ticket.ts                 # Ticket types
│   │   ├── project.ts                # Project types
│   │   ├── comment.ts                # Comment types
│   │   ├── sprint.ts                 # Sprint types
│   │   ├── notification.ts           # Notification types
│   │   ├── user.ts                   # User types
│   │   ├── organization.ts           # Organization types
│   │   ├── common.ts                 # Shared utility types
│   │   ├── ui.ts                     # UI-related types
│   │   └── index.ts
│   │
│   └── middleware.ts                 # Next.js middleware (auth redirects)
│
├── public/                           # Static assets
│   ├── images/
│   │   ├── logo.svg
│   │   ├── logo-icon.svg
│   │   ├── avatar-placeholder.svg
│   │   └── og-image.png
│   ├── fonts/
│   │   └── inter-var.woff2
│   ├── favicon.ico
│   ├── manifest.json
│   └── robots.txt
│
├── __tests__/                        # Frontend tests
│   ├── unit/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   │   ├── Button.test.tsx
│   │   │   │   └── Modal.test.tsx
│   │   │   ├── features/
│   │   │   │   ├── LoginForm.test.tsx
│   │   │   │   ├── TicketCard.test.tsx
│   │   │   │   └── KanbanBoard.test.tsx
│   │   │   └── shared/
│   │   │       └── DataTable.test.tsx
│   │   ├── hooks/
│   │   │   ├── useDebounce.test.ts
│   │   │   └── usePagination.test.ts
│   │   ├── utils/
│   │   │   ├── cn.test.ts
│   │   │   └── date.test.ts
│   │   └── stores/
│   │       └── ui-store.test.ts
│   ├── integration/
│   │   ├── LoginFlow.test.tsx
│   │   ├── TicketCreation.test.tsx
│   │   └── SprintPlanning.test.tsx
│   └── e2e/
│       ├── auth.spec.ts
│       ├── projects.spec.ts
│       └── tickets.spec.ts
│
├── .env.local                        # Local environment variables
├── .env.example
├── next.config.ts
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.js
├── vitest.config.ts                   # (or jest.config.ts)
├── playwright.config.ts               # E2E test config
└── package.json
```

---

## 2. Backend — NestJS

```
backend/
├── src/
│   ├── main.ts                       # Entry point (bootstrap, Swagger, CORS, ValidationPipe)
│   ├── app.module.ts                 # Root module (imports all modules)
│   │
│   ├── modules/                      # Feature modules (domain-driven)
│   │   ├── auth/
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── strategies/
│   │   │   │   ├── jwt.strategy.ts
│   │   │   │   ├── jwt-refresh.strategy.ts
│   │   │   │   └── google.strategy.ts   # OAuth
│   │   │   ├── guards/
│   │   │   │   ├── jwt-auth.guard.ts
│   │   │   │   └── roles.guard.ts
│   │   │   ├── dto/
│   │   │   │   ├── login.dto.ts
│   │   │   │   ├── signup.dto.ts
│   │   │   │   ├── forgot-password.dto.ts
│   │   │   │   └── reset-password.dto.ts
│   │   │   ├── entities/
│   │   │   │   ├── user.entity.ts       # Prisma model reflection (if using)
│   │   │   │   └── session.entity.ts
│   │   │   └── tests/
│   │   │       ├── auth.controller.spec.ts
│   │   │       ├── auth.service.spec.ts
│   │   │       └── auth.integration.spec.ts
│   │   │
│   │   ├── users/
│   │   │   ├── users.module.ts
│   │   │   ├── users.controller.ts
│   │   │   ├── users.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-user.dto.ts
│   │   │   │   ├── update-user.dto.ts
│   │   │   │   └── user-query.dto.ts
│   │   │   ├── entities/
│   │   │   │   └── user.entity.ts
│   │   │   └── tests/
│   │   │       ├── users.controller.spec.ts
│   │   │       └── users.service.spec.ts
│   │   │
│   │   ├── tickets/
│   │   │   ├── tickets.module.ts
│   │   │   ├── tickets.controller.ts
│   │   │   ├── tickets.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-ticket.dto.ts
│   │   │   │   ├── update-ticket.dto.ts
│   │   │   │   ├── ticket-filter.dto.ts
│   │   │   │   └── bulk-update.dto.ts
│   │   │   ├── entities/
│   │   │   │   └── ticket.entity.ts
│   │   │   └── tests/
│   │   │       ├── tickets.controller.spec.ts
│   │   │       ├── tickets.service.spec.ts
│   │   │       └── tickets.integration.spec.ts
│   │   │
│   │   ├── projects/
│   │   │   ├── projects.module.ts
│   │   │   ├── projects.controller.ts
│   │   │   ├── projects.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-project.dto.ts
│   │   │   │   ├── update-project.dto.ts
│   │   │   │   └── project-filter.dto.ts
│   │   │   ├── entities/
│   │   │   │   └── project.entity.ts
│   │   │   └── tests/
│   │   │       ├── projects.controller.spec.ts
│   │   │       └── projects.service.spec.ts
│   │   │
│   │   ├── comments/
│   │   │   ├── comments.module.ts
│   │   │   ├── comments.controller.ts
│   │   │   ├── comments.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-comment.dto.ts
│   │   │   │   └── update-comment.dto.ts
│   │   │   ├── entities/
│   │   │   │   └── comment.entity.ts
│   │   │   └── tests/
│   │   │       └── comments.service.spec.ts
│   │   │
│   │   ├── notifications/
│   │   │   ├── notifications.module.ts
│   │   │   ├── notifications.controller.ts
│   │   │   ├── notifications.service.ts
│   │   │   ├── notifications.gateway.ts        # WebSocket gateway
│   │   │   ├── dto/
│   │   │   │   ├── create-notification.dto.ts
│   │   │   │   └── notification-filter.dto.ts
│   │   │   ├── entities/
│   │   │   │   └── notification.entity.ts
│   │   │   └── tests/
│   │   │       └── notifications.service.spec.ts
│   │   │
│   │   ├── organizations/
│   │   │   ├── organizations.module.ts
│   │   │   ├── organizations.controller.ts
│   │   │   ├── organizations.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-organization.dto.ts
│   │   │   │   └── update-organization.dto.ts
│   │   │   ├── entities/
│   │   │   │   └── organization.entity.ts
│   │   │   └── tests/
│   │   │       └── organizations.service.spec.ts
│   │   │
│   │   ├── workflows/
│   │   │   ├── workflows.module.ts
│   │   │   ├── workflows.controller.ts
│   │   │   ├── workflows.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-workflow.dto.ts
│   │   │   │   └── update-workflow.dto.ts
│   │   │   ├── entities/
│   │   │   │   ├── workflow.entity.ts
│   │   │   │   └── workflow-status.entity.ts
│   │   │   └── tests/
│   │   │       └── workflows.service.spec.ts
│   │   │
│   │   ├── sprints/
│   │   │   ├── sprints.module.ts
│   │   │   ├── sprints.controller.ts
│   │   │   ├── sprints.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-sprint.dto.ts
│   │   │   │   ├── update-sprint.dto.ts
│   │   │   │   └── add-tickets.dto.ts
│   │   │   ├── entities/
│   │   │   │   └── sprint.entity.ts
│   │   │   └── tests/
│   │   │       └── sprints.service.spec.ts
│   │   │
│   │   ├── releases/
│   │   │   ├── releases.module.ts
│   │   │   ├── releases.controller.ts
│   │   │   ├── releases.service.ts
│   │   │   ├── dto/
│   │   │   │   └── create-release.dto.ts
│   │   │   ├── entities/
│   │   │   │   └── release.entity.ts
│   │   │   └── tests/
│   │   │       └── releases.service.spec.ts
│   │   │
│   │   ├── search/
│   │   │   ├── search.module.ts
│   │   │   ├── search.controller.ts
│   │   │   ├── search.service.ts
│   │   │   ├── dto/
│   │   │   │   └── search-query.dto.ts
│   │   │   └── tests/
│   │   │       └── search.service.spec.ts
│   │   │
│   │   ├── reports/
│   │   │   ├── reports.module.ts
│   │   │   ├── reports.controller.ts
│   │   │   ├── reports.service.ts
│   │   │   ├── dto/
│   │   │   │   └── report-query.dto.ts
│   │   │   └── tests/
│   │   │       └── reports.service.spec.ts
│   │   │
│   │   ├── attachments/
│   │   │   ├── attachments.module.ts
│   │   │   ├── attachments.controller.ts
│   │   │   ├── attachments.service.ts
│   │   │   ├── dto/
│   │   │   │   └── upload-attachment.dto.ts
│   │   │   └── tests/
│   │   │       └── attachments.service.spec.ts
│   │   │
│   │   └── audit/
│   │       ├── audit.module.ts
│   │       ├── audit.service.ts
│   │       ├── audit.interceptor.ts        # Auto-logging changes
│   │       ├── entities/
│   │       │   └── audit-log.entity.ts
│   │       └── tests/
│   │           └── audit.service.spec.ts
│   │
│   └── shared/                       # Shared cross-cutting concerns
│       ├── database/
│       │   ├── database.module.ts
│       │   ├── database.service.ts      # Prisma client wrapper
│       │   └── prisma-client.ts         # Prisma client singleton
│       │
│       ├── config/
│       │   ├── config.module.ts
│       │   ├── config.service.ts        # Typed env var access
│       │   └── config.schema.ts         # Zod/env validation
│       │
│       ├── common/
│       │   ├── decorators/
│       │   │   ├── current-user.decorator.ts
│       │   │   ├── roles.decorator.ts
│       │   │   ├── public.decorator.ts
│       │   │   └── api-paginated.decorator.ts
│       │   ├── guards/
│       │   │   ├── jwt-auth.guard.ts
│       │   │   └── throttle.guard.ts
│       │   ├── interceptors/
│       │   │   ├── logging.interceptor.ts
│       │   │   ├── transform.interceptor.ts  # Response wrapping
│       │   │   └── audit.interceptor.ts
│       │   ├── filters/
│       │   │   ├── http-exception.filter.ts
│       │   │   ├── prisma-exception.filter.ts
│       │   │   └── validation-exception.filter.ts
│       │   ├── dto/
│       │   │   ├── pagination.dto.ts
│       │   │   └── api-response.dto.ts
│       │   └── interfaces/
│       │       ├── jwt-payload.interface.ts
│       │       ├── pagination.interface.ts
│       │       └── api-response.interface.ts
│       │
│       └── utils/
│           ├── slug.ts
│           ├── hash.ts                # bcrypt helpers
│           └── file-helper.ts
│
├── prisma/
│   ├── schema.prisma                  # Prisma schema (data model)
│   ├── migrations/                    # Auto-generated migration files
│   │   ├── 20240101000000_init/
│   │   │   └── migration.sql
│   │   └── ...
│   └── seed.ts                        # Database seeding script
│
├── __tests__/                         # Backend tests
│   ├── unit/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   │   └── auth.service.spec.ts
│   │   │   ├── tickets/
│   │   │   │   └── tickets.service.spec.ts
│   │   │   └── ...
│   │   └── shared/
│   │       └── utils/
│   │           └── slug.spec.ts
│   ├── integration/
│   │   ├── auth.e2e.spec.ts
│   │   ├── tickets.e2e.spec.ts
│   │   └── projects.e2e.spec.ts
│   └── e2e/
│       ├── jest-e2e.json
│       └── app.e2e.spec.ts
│
├── .env
├── .env.example
├── .env.test                          # Test environment variables
├── nest-cli.json
├── tsconfig.json
├── tsconfig.build.json
├── jest.config.ts
├── jest-e2e.json
├── eslint.config.js
├── Dockerfile
└── package.json
```

---

## 3. Root Configuration Files

```
tickets/
├── package.json                       # Workspace root (pnpm workspaces or npm workspaces)
│   {
│     "name": "tickets",
│     "private": true,
│     "workspaces": ["frontend", "backend"],
│     "scripts": {
│       "dev": "concurrently \"pnpm --filter frontend dev\" \"pnpm --filter backend dev\"",
│       "build": "pnpm --filter frontend build && pnpm --filter backend build",
│       "test": "pnpm --filter frontend test && pnpm --filter backend test",
│       "lint": "pnpm --filter frontend lint && pnpm --filter backend lint"
│     }
│   }
│
├── turbo.json                         # Turborepo pipeline config
│   {
│     "$schema": "https://turbo.build/schema.json",
│     "pipeline": {
│       "build": { "dependsOn": ["^build"], "outputs": [".next/**", "dist/**"] },
│       "test": { "dependsOn": ["build"] },
│       "lint": {},
│       "dev": { "cache": false }
│     }
│   }
│
├── docker/
│   ├── Dockerfile.frontend            # Multi-stage Next.js build
│   ├── Dockerfile.backend             # Multi-stage NestJS build
│   ├── docker-compose.yml             # Local dev (Postgres, Redis, services)
│   │   services:
│   │     - postgres (port 5432)
│   │     - redis (port 6379)
│   │     - backend (port 4000)
│   │     - frontend (port 3000)
│   └── docker-compose.prod.yml        # Production overrides
│
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                     # Lint, typecheck, unit test, build
│   │   ├── cd.yml                     # Deploy to staging/production
│   │   └── pr-checks.yml             # Required PR checks
│   └── CODEOWNERS                    # File-based ownership
│
├── .husky/
│   ├── pre-commit                    # lint-staged
│   └── commit-msg                    # commitlint
│
├── .eslintrc.js                      # Root ESLint config (extends frontend/backend)
├── .prettierrc                       # Shared Prettier config
├── commitlint.config.js              # Conventional commit enforcement
├── lerna.json                        # (optional, if using Lerna)
└── .gitignore
```

---

## 4. Test Files Structure

```
frontend/__tests__/
├── unit/                             # Pure unit tests (no API, no browser)
│   ├── components/
│   │   ├── ui/                       # Design system component tests
│   │   ├── features/                 # Feature component tests
│   │   └── shared/                   # Shared component tests
│   ├── hooks/                        # Custom hook tests
│   ├── utils/                        # Utility function tests
│   └── stores/                       # Zustand store tests
│
├── integration/                      # Integration tests (API mocking, component interaction)
│   ├── LoginFlow.test.tsx
│   ├── TicketCreation.test.tsx
│   └── SprintPlanning.test.tsx
│
└── e2e/                              # Playwright E2E tests (full browser)
    ├── auth.spec.ts                  # Login, signup, logout flows
    ├── projects.spec.ts             # CRUD project flows
    ├── tickets.spec.ts              # CRUD ticket + column drag
    ├── sprints.spec.ts              # Sprint planning and active sprint
    ├── search.spec.ts               # Global search functionality
    └── notifications.spec.ts        # Notification display and marking read

backend/__tests__/
├── unit/                             # Isolated service/controller tests
│   ├── modules/
│   │   ├── auth/
│   │   ├── tickets/
│   │   ├── projects/
│   │   └── ...
│   └── shared/
│       └── utils/
│
├── integration/                      # Module interaction tests (DB-backed)
│   ├── auth.e2e.spec.ts
│   ├── tickets.e2e.spec.ts
│   ├── projects.e2e.spec.ts
│   └── sprints.e2e.spec.ts
│
└── e2e/                              # Full request-response cycle (HTTP tests)
    ├── jest-e2e.json
    └── app.e2e.spec.ts
```

### Test File Naming Convention

| Test Type | Pattern | Tool |
|---|---|---|
| Unit (frontend) | `*.test.tsx` or `*.test.ts` | Vitest |
| Unit (backend) | `*.spec.ts` | Jest |
| Integration (frontend) | `*.test.tsx` with MSW handlers | Vitest + MSW |
| Integration (backend) | `*.e2e.spec.ts` with TestContainer | Jest + Supertest |
| E2E (frontend) | `*.spec.ts` in `__tests__/e2e/` | Playwright |

### Test Configuration Files

```
frontend/
├── vitest.config.ts                   # Unit + integration test config
├── playwright.config.ts               # E2E test config
└── src/
    └── __mocks__/                     # MSW handlers and manual mocks
        ├── handlers/
        │   ├── auth.ts
        │   ├── tickets.ts
        │   ├── projects.ts
        │   └── ...
        ├── server.ts                  # MSW server setup
        └── browser.ts                 # MSW browser setup

backend/
├── jest.config.ts                     # Unit test config
├── jest-e2e.json                      # E2E test config
└── prisma/
    └── test-schema.prisma             # Test database schema (if separate)
```

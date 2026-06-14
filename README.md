# Ticketing Platform

Enterprise-grade Ticket Management Platform inspired by Jira, Linear, and YouTrack.

## Tech Stack

- **Frontend:** React 19, Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, Zustand
- **Backend:** NestJS, TypeScript, Prisma ORM, PostgreSQL, Redis
- **Authentication:** JWT with Passport.js

## Quick Start

### Prerequisites

- Node.js >= 18
- PostgreSQL running (or Neon connection string)
- Redis (optional, for BullMQ)

### Setup

```bash
# Install dependencies
npm install

# Set up environment
cp packages/backend/.env.example packages/backend/.env

# Edit packages/backend/.env with your database URL
# DATABASE_URL=postgresql://user:password@localhost:5432/ticketing

# Generate Prisma client and push schema to DB
npm run prisma:generate
npm run prisma:push

# Seed data
npm run prisma:seed

# Start development servers
npm run dev
```

### Default Credentials

After seeding:
- **Admin:** admin@acme.com / password123
- **Developer:** dev@acme.com / password123
- **QA:** qa@acme.com / password123

## Project Structure

```
packages/
├── backend/           # NestJS API
│   ├── prisma/        # Schema & migrations
│   └── src/
│       ├── modules/   # Feature modules
│       │   ├── auth/
│       │   ├── organizations/
│       │   ├── users/
│       │   ├── projects/
│       │   ├── tickets/
│       │   ├── comments/
│       │   ├── workflows/
│       │   ├── sprints/
│       │   ├── notifications/
│       │   ├── search/
│       │   ├── attachments/
│       │   └── audit/
│       ├── common/    # Guards, decorators, interceptors
│       └── shared/    # Prisma module
└── frontend/          # Next.js App
    └── src/
        ├── app/       # Pages (App Router)
        ├── components/
        │   ├── ui/        # shadcn/ui components
        │   ├── layouts/   # Sidebar, Topbar
        │   └── features/  # Feature-specific components
        └── lib/           # API client, stores, utils
```

## Features

- Multi-tenant organizations
- Role-based access control (Super Admin, Org Admin, Project Manager, Developer, QA, Reporter)
- Project management with List, Board, Timeline views
- Ticket management with rich text editor
- Custom workflows with state transitions
- Sprint planning and management
- Kanban board with drag-and-drop
- Threaded comments with mentions
- Global search
- Notifications (in-app)
- File attachments
- Audit logging
- Reports and analytics (dashboard charts)

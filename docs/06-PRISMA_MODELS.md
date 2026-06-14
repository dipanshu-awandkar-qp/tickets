# Prisma Models - Enterprise Ticket Management Platform

## 1. Introduction

This document defines the Prisma schema models for the Enterprise Ticket Management Platform. These models directly correspond to the relational database schema designed for PostgreSQL, enabling type-safe database operations with Prisma ORM.

## 2. Prisma Schema (`schema.prisma` representation)

```prisma
// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL") // Use environment variable for connection
}

// --- Core Models ---

model Organization {
  id            String   @id @default(uuid())
  name          String   @unique
  slug          String   @unique
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  users         User[]
  projects      Project[]
  workflows     Workflow[]
  teams         Team[]
  auditLogs     AuditLog[]
  ticketTypes   TicketType[]
  ticketStatuses TicketStatus[]
  ticketPriorities TicketPriority[]
}

model User {
  id                 String    @id @default(uuid())
  organizationId     String
  organization       Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  email              String    @unique
  passwordHash       String?
  firstName          String?
  lastName           String?
  avatarUrl          String?
  designation        String?
  createdAt          DateTime  @default(now())
  updatedAt          DateTime  @updatedAt
  isActive           Boolean   @default(true)
  emailVerified      Boolean   @default(false)

  // Roles are managed via UserRole junction table
  roles              UserRole[]
  projects           ProjectMember[]
  ticketsAsReporter  Ticket[] @relation("reporter")
  ticketsAsAssignee  Ticket[] @relation("assignee")
  comments           Comment[]
  attachments        Attachment[]
  reactions          Reaction[]
  notifications      Notification[]
  auditLogs          AuditLog[]
  teamMembers        TeamMember[]
}

model Role {
  id          String     @id @default(uuid())
  name        String     @unique
  userRoles   UserRole[]
}

model UserRole {
  userId       String   @id
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  roleId       String
  role         Role     @relation(fields: [roleId], references: [id], onDelete: Cascade)
  assignedAt   DateTime @default(now())

  @@id([userId, roleId]) // Composite primary key
}

model Project {
  id            String          @id @default(uuid())
  organizationId String
  organization  Organization    @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  name          String
  key           String          @unique
  description   String?
  createdAt     DateTime        @default(now())
  updatedAt     DateTime        @updatedAt

  members       ProjectMember[]
  tickets       Ticket[]
  workflows     Workflow[]
  sprints       Sprint[]
  labels        Label[]
}

model ProjectMember {
  projectId      String   @id
  project        Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)
  userId         String   @id
  user           User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  roleInProject  String?
  addedAt        DateTime @default(now())

  @@id([projectId, userId]) // Composite primary key
}

// --- Ticket Management Models ---

model TicketType {
  id             String       @id @default(uuid())
  organizationId String?
  organization   Organization? @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  name           String
  tickets        Ticket[]

  @@unique([organizationId, name])
}

model TicketStatus {
  id             String       @id @default(uuid())
  organizationId String?
  organization   Organization? @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  name           String
  description    String?
  order          Int
  isDefault      Boolean      @default(false)
  tickets        Ticket[]

  @@unique([organizationId, name])
}

model TicketPriority {
  id             String       @id @default(uuid())
  organizationId String?
  organization   Organization? @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  name           String
  description    String?
  level          Int
  tickets        Ticket[]

  @@unique([organizationId, name])
}

model Ticket {
  id                  String           @id @default(uuid())
  projectId           String
  project             Project          @relation(fields: [projectId], references: [id], onDelete: Cascade)
  ticketTypeId        String
  ticketType          TicketType       @relation(fields: [ticketTypeId], references: [id])
  statusId            String
  status              TicketStatus     @relation(fields: [statusId], references: [id])
  priorityId          String
  priority            TicketPriority   @relation(fields: [priorityId], references: [id])
  title               String
  description         String?
  reporterId          String
  reporter            User             @relation("reporter", fields: [reporterId], references: [id])
  assigneeId          String?
  assignee            User?            @relation("assignee", fields: [assigneeId], references: [id])
  dueDate             DateTime? @map("due_date") // Map to snake_case if needed
  storyPoints         Int?
  sprintId            String?
  sprint              Sprint?          @relation(fields: [sprintId], references: [id])
  createdAt           DateTime         @default(now())
  updatedAt           DateTime         @updatedAt
  closedAt            DateTime?        @map("closed_at")
  uniqueTicketNumber  String           @unique @map("unique_ticket_number") // e.g., PROJ-123

  labels              TicketLabel[]
  relationshipsFrom   TicketRelationship[] @relation("from_ticket")
  relationshipsTo     TicketRelationship[] @relation("to_ticket")
  comments            Comment[]
  attachments         Attachment[]
}

model Label {
  id          String        @id @default(uuid())
  projectId   String
  project     Project       @relation(fields: [projectId], references: [id], onDelete: Cascade)
  name        String
  color       String?

  ticketLabels TicketLabel[]

  @@unique([projectId, name])
}

model TicketLabel {
  ticketId    String   @id
  ticket      Ticket   @relation(fields: [ticketId], references: [id], onDelete: Cascade)
  labelId     String   @id
  label       Label    @relation(fields: [labelId], references: [id], onDelete: Cascade)
  assignedAt  DateTime @default(now())

  @@id([ticketId, labelId]) // Composite primary key
}

model TicketRelationship {
  id              String   @id @default(uuid())
  fromTicketId    String
  fromTicket      Ticket   @relation("from_ticket", fields: [fromTicketId], references: [id], onDelete: Cascade)
  toTicketId      String
  toTicket        Ticket   @relation("to_ticket", fields: [toTicketId], references: [id], onDelete: Cascade)
  type            String   // e.g., 'BLOCKS', 'DEPENDS_ON', 'PARENT_OF', 'DUPLICATE_OF', 'RELATED_TO'
  createdAt       DateTime @default(now())

  @@unique([fromTicketId, toTicketId, type])
}

// --- Collaboration Models ---

model Comment {
  id                String    @id @default(uuid())
  ticketId          String
  ticket            Ticket    @relation(fields: [ticketId], references: [id], onDelete: Cascade)
  userId            String
  user              User      @relation(fields: [userId], references: [id])
  content           String
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
  parentCommentId   String?
  parentComment     Comment?  @relation("parentComment", fields: [parentCommentId], references: [id], onDelete: SetNull)
  replies           Comment[] @relation("parentComment")
  attachments       Attachment[]
  reactions         Reaction[]

}

model Reaction {
  id        String   @id @default(uuid())
  commentId String
  comment   Comment  @relation(fields: [commentId], references: [id], onDelete: Cascade)
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  type      String   // e.g., 'THUMBS_UP', 'HEART'
  createdAt DateTime @default(now())

  @@unique([commentId, userId, type])
}

// --- Workflow and Project Management Models ---

model Workflow {
  id            String         @id @default(uuid())
  organizationId String
  organization  Organization   @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  projectId     String
  project       Project        @relation(fields: [projectId], references: [id], onDelete: Cascade)
  name          String
  description   String?
  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt
  isDefault     Boolean        @default(false)

  states        WorkflowState[]
  transitions   WorkflowTransition[]

  @@unique([organizationId, projectId, name])
}

model WorkflowState {
  id          String             @id @default(uuid())
  workflowId  String
  workflow    Workflow           @relation(fields: [workflowId], references: [id], onDelete: Cascade)
  name        String
  description String?
  order       Int
  isInitial   Boolean            @default(false)
  isTerminal  Boolean            @default(false)

  fromTransitions WorkflowTransition[] @relation("fromState")
  toTransitions   WorkflowTransition[] @relation("toState")

  @@unique([workflowId, name])
}

model WorkflowTransition {
  id           String        @id @default(uuid())
  workflowId   String
  workflow     Workflow      @relation(fields: [workflowId], references: [id], onDelete: Cascade)
  fromStateId  String
  fromState    WorkflowState @relation("fromState", fields: [fromStateId], references: [id], onDelete: Cascade)
  toStateId    String
  toState      WorkflowState @relation("toState", fields: [toStateId], references: [id], onDelete: Cascade)
  name         String?
  description  String?
  createdAt    DateTime      @default(now())

  @@unique([workflowId, fromStateId, toStateId])
}

model Sprint {
  id            String   @id @default(uuid())
  projectId     String
  project       Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)
  name          String
  startDate     DateTime? @map("start_date")
  endDate       DateTime? @map("end_date")
  goal          String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  status        String?  // e.g., 'Planned', 'Active', 'Completed'

  tickets       Ticket[]

  @@unique([projectId, name])
}

// --- Other Models ---

model Team {
  id            String      @id @default(uuid())
  organizationId String
  organization  Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  name          String
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt

  teamMembers   TeamMember[]

  @@unique([organizationId, name])
}

model TeamMember {
  teamId    String   @id
  team      Team     @relation(fields: [teamId], references: [id], onDelete: Cascade)
  userId    String   @id
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  joinedAt  DateTime @default(now())

  @@id([teamId, userId]) // Composite primary key
}

model Notification {
  id                String   @id @default(uuid())
  userId            String
  user              User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  type              String   // e.g., 'in_app', 'email', 'slack'
  content           String
  readAt            DateTime? @map("read_at")
  createdAt         DateTime @default(now())
  relatedTicketId   String?
  relatedTicket     Ticket?  @relation(fields: [relatedTicketId], references: [id])
  relatedEntityType String?
  relatedEntityId   String?
}

model AuditLog {
  id          BigInt   @id @default(autoincrement())
  userId      String?
  user        User?    @relation(fields: [userId], references: [id])
  organizationId String?
  organization Organization? @relation(fields: [organizationId], references: [id], onDelete: SetNull)
  entityType  String
  entityId    String
  action      String
  details     Json? // Use Json for flexible JSON data
  timestamp   DateTime @default(now())
}

// --- Attachment and External Storage ---

model Attachment {
  id          String   @id @default(uuid())
  ticketId    String?
  ticket      Ticket?  @relation(fields: [ticketId], references: [id], onDelete: SetNull)
  commentId   String?
  comment     Comment? @relation(fields: [commentId], references: [id], onDelete: SetNull)
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  fileName    String   @map("file_name")
  fileUrl     String   @map("file_url") // URL to object storage
  fileType    String?  @map("file_type")
  fileSize    BigInt?  @map("file_size")
  uploadedAt  DateTime @default(now())

  @@CHECK([ticketId, commentId], "attachment must be linked to either a ticket or a comment")
}

// Note: Specific fields for AI features, custom fields, time tracking will be added as needed.
// For example, a CustomField model and TicketCustomFieldValue model could be introduced.

```

## 3. Key Considerations

*   **UUIDs for IDs:** Using UUIDs for primary keys enhances security and scalability by making IDs unpredictable and suitable for distributed systems.
*   **`@map` Directive:** Used where database column names might differ from model field names (e.g., `dueDate` mapped to `due_date`).
*   **`onDelete: Cascade`/`SetNull`:** Carefully defined to manage data integrity when related records are deleted.
*   **`@@unique` and `@@id`:** Used for composite unique constraints and primary keys in junction tables.
*   **`Json?` Type:** Used for flexible fields like `details` in `AuditLog`.
*   **Future Extensions:** Placeholder comments indicate where models for Custom Fields, Time Tracking, and AI features would be added.

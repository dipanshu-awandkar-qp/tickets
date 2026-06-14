# Low-Level Design Document - Enterprise Ticket Management Platform

## 1. Introduction

This document provides a low-level design for critical components of the Enterprise Ticket Management Platform. It elaborates on the internal structure, algorithms, data flow, and interfaces of key modules, building upon the System Design and High-Level Architecture documents.

## 2. Core Module Designs

### 2.1. Authentication Module (Auth.js integration)

*   **Core Logic:** Leverages Auth.js for handling authentication strategies (email/password, OAuth). Will configure adapters for Prisma to persist user data and sessions.
*   **JWT Handling:** Auth.js will manage JWT generation and refresh token mechanisms. Backend services will validate JWTs on incoming requests.
*   **MFA:** Integration with a 3rd-party MFA provider or a custom implementation using TOTP (e.g., `speakeasy` library).
*   **Password Reset:** A token-based flow involving email verification. Tokens will be stored securely with expiry, and associated with user accounts.

### 2.2. Ticket Module

*   **Ticket Entity:** A core entity representing a ticket with fields like `id`, `title`, `description`, `statusId`, `priorityId`, `assigneeId`, `reporterId`, `dueDate`, `sprintId`, `storyPoints`, etc.
*   **Status & Priority:** These will be managed as separate entities (`TicketStatus`, `TicketPriority`) with configurable options for administrators, linked to the `Ticket` entity via foreign keys.
*   **Rich Editor Integration:** Frontend will use a Markdown editor library (e.g., `react-markdown`, `remark-gfm`). Backend will store Markdown content and may sanitize it for security.
*   **Ticket Relationships:** A junction table (`TicketRelationship`) to model relationships like `parent_ticket_id`, `child_ticket_id`, `blocked_by_ticket_id`, etc., with a `relationship_type` field.
*   **Service Layer:** `TicketService` will contain methods for `createTicket`, `updateTicket`, `getTicketById`, `listTickets`, `assignTicket`, `changeStatus`, etc.
*   **Validation:** Input validation using Zod will occur at the API endpoint level and potentially within the service layer.

### 2.3. Workflow Engine

*   **Workflow Definition:** A `Workflow` entity with `name`, `organizationId`, `projectId`. It will contain `States` and `Transitions`.
    *   **State Entity:** `name`, `description`, `workflowId`, `isInitial`, `isTerminal`.
    *   **Transition Entity:** `name`, `fromStateId`, `toStateId`, `workflowId`, `conditions` (e.g., user role), `actions` (e.g., send notification).
*   **Visual Editor:** Frontend will use a library like `react-flow` or similar for drag-and-drop workflow definition.
*   **Runtime Engine:** Backend service will validate ticket state transitions against defined workflows. An `executeTransition` method in `WorkflowService` will handle state changes and associated actions.

### 2.4. Notification Module

*   **Notification Entity:** `id`, `userId`, `organizationId`, `type`, `content`, `readAt`, `createdAt`, `relatedTicketId`, `relatedEntityId`.
*   **Notification Service:**
    *   `sendInAppNotification(userId, notificationData)`: Creates an `in_app` notification record.
    *   `sendEmailNotification(userId, emailData)`: Enqueues an email job via BullMQ.
    *   `sendSlackNotification(userId, message)`: Enqueues a Slack notification job.
*   **Event Consumers:** Services will emit events (e.g., `ticket.assigned`, `comment.created`). Consumers will trigger appropriate notification methods.
*   **BullMQ Integration:** Jobs for email, Slack, etc., will be processed by workers that interface with Resend and respective platform APIs.

### 2.5. Search Module

*   **Initial (PostgreSQL FTS):
    *   Create appropriate GIN or GiST indexes on `tickets.title`, `tickets.description`, `users.name`, etc.
    *   Implement SQL queries using `tsvector` and `tsquery` for searching.
*   **Future (OpenSearch):
    *   A dedicated microservice or integration layer to index data from PostgreSQL to OpenSearch.
    *   An `OpenSearchService` for querying.
    *   Data synchronization mechanism (e.g., via event sourcing or periodic indexing).

## 3. Key Algorithms and Data Structures

*   **RBAC (Role-Based Access Control):**
    *   **Data Structure:** Permission Matrix stored in the database, mapping roles to permissions (e.g., `role_id`, `resource_type`, `resource_id`, `permission_type`).
    *   **Algorithm:** On any sensitive operation, check `can(user, action, resource)` function. This involves fetching user's roles, their associated permissions, and checking if the required permission is granted for the specific resource.
*   **Workload Distribution (Auto-Assignment):**
    *   **Round Robin:** Maintain a list of assignable users for a project/team. Cycle through the list for subsequent assignments.
    *   **Load-Based (Future):** Potentially consider factors like current ticket load, skill matching, etc.
*   **Data Fetching (TanStack Query):
    *   Frontend components will use TanStack Query hooks (`useQuery`, `useMutation`) to fetch and cache data from backend APIs. This ensures efficient data management, background refetching, and optimistic updates.

## 4. API Design (High-Level)

*   **RESTful Principles:** Use standard HTTP methods (GET, POST, PUT, DELETE) and clear resource naming conventions.
*   **Versioning:** API versioning (e.g., `/api/v1/...`).
*   **Authentication:** Bearer Token authentication using JWT.
*   **Error Handling:** Consistent error response format (e.g., `{ statusCode: 400, message: 'Invalid input', error: 'Bad Request' }`).

## 5. Security Considerations (Implementation Detail)

*   **Input Sanitization:** Use libraries like `dompurify` on the frontend and secure HTML parsing on the backend for rich text content.
*   **SQL Injection Prevention:** Prisma ORM inherently helps prevent SQL injection. Avoid raw SQL queries where possible.
*   **CSRF:** Implement CSRF tokens as part of the authentication flow (handled by Auth.js/NestJS integrations).


This document focuses on the *how* of implementing specific features and modules, providing a detailed blueprint for developers.

# High-Level Architecture Diagram - Enterprise Ticket Management Platform

## 1. Introduction

This document describes the high-level architecture of the Enterprise Ticket Management Platform. It outlines the main components, their responsibilities, and how they interact to fulfill the system's requirements.

## 2. Architectural Style

The architecture follows a **Modular Monolith** pattern initially, designed for easy transition to a **Microservices Architecture** in the future. This approach balances rapid development with long-term scalability.

## 3. Key Components and Interactions

```mermaid
graph TD
    A[User/Client Application] --> B(Frontend - Next.js/React SPA)
    B --> C(API Gateway / Backend Service - NestJS Monolith)
    C --> D(Database - PostgreSQL + Prisma)
    C --> E(Cache - Redis)
    C --> F(Queue - BullMQ)
    C --> G(Search Service - PostgreSQL FTS / OpenSearch)
    C --> H(Object Storage - S3 Compatible)
    F --> I(Notification Service - Email/Slack/Teams)
    subgraph Backend Services
        C
        G
        I
    end
    subgraph Data Stores
        D
        E
        G
        H
    end
    subgraph Asynchronous Processing
        F
    end
```

*   **User/Client Application:** Represents end-users interacting with the system through web browsers or mobile devices.
*   **Frontend (Next.js/React SPA):**
    *   Handles the user interface (UI) and user experience (UX).
    *   Built with React, TypeScript, and Next.js for SSR and routing.
    *   Utilizes Tailwind CSS, shadcn/ui for styling and components.
    *   Manages client-side state with Zustand and data fetching with TanStack Query.
    *   Communicates with the backend via REST APIs.
*   **Backend Service (NestJS Monolith):**
    *   A single, well-structured application housing all core business logic.
    *   Built with NestJS and TypeScript.
    *   Exposes RESTful APIs for the frontend and potential external integrations.
    *   Organized into modules (Auth, User Management, Projects, Tickets, etc.) for maintainability.
    *   Implements business logic, data validation, and RBAC.
*   **Database (PostgreSQL + Prisma):**
    *   The primary data store for all application data (users, tickets, projects, etc.).
    *   Managed via Prisma ORM for type-safe database interactions.
*   **Cache (Redis):**
    *   Used for caching frequently accessed data to improve performance (e.g., user session data, dashboard widgets).
*   **Queue (BullMQ):**
    *   Handles asynchronous tasks like sending notifications, background processing, and long-running operations.
    *   Leverages Redis as the message broker.
*   **Search Service (PostgreSQL FTS / OpenSearch):**
    *   Responsible for full-text search capabilities across tickets, users, etc.
    *   Initially uses PostgreSQL's built-in Full Text Search.
    *   Planned future integration with OpenSearch for enhanced search features.
*   **Object Storage (S3 Compatible):**
    *   Stores file attachments (images, documents, videos).
    *   Compatible with services like Cloudflare R2 or MinIO for cost-effective storage.
*   **Notification Service (Email/Slack/Teams):**
    *   A component or sub-module within the backend that handles sending notifications.
    *   Consumes messages from the queue (BullMQ).
    *   Integrates with email services (Resend) and potentially messaging platforms (Slack, Teams APIs).

## 4. Data Flow Example (Creating a Ticket)

1.  **User** interacts with the **Frontend** to fill out ticket details.
2.  **Frontend** sends a POST request to the **Backend Service API**.
3.  **Backend Service** validates input, checks permissions (RBAC).
4.  **Backend Service** saves ticket data to **Database** via Prisma.
5.  **Backend Service** might enqueue a task to **Queue** for notification.
6.  **Queue** triggers **Notification Service** to send an email/in-app notification.
7.  **Backend Service** responds to the **Frontend** with success confirmation.

## 5. Deployment Considerations

*   **Frontend:** Vercel
*   **Backend:** Railway, Render, Fly.io
*   **Database:** Neon PostgreSQL
*   **Cache/Queue:** Upstash Redis

This high-level diagram provides a blueprint for the system's structure, emphasizing modularity and scalability.

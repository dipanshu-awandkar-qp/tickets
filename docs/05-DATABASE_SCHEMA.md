# Database Schema - Enterprise Ticket Management Platform

## 1. Introduction

This document outlines the relational database schema for the Enterprise Ticket Management Platform, designed for PostgreSQL. It details the tables, columns, data types, constraints, and relationships required to store and manage all application data.

## 2. Schema Design

The schema is organized to support multi-tenancy (organizations), user management, project management, ticketing, workflows, comments, and other core features.

### 2.1. Core Tables

*   **`organizations`**
    *   `id` (UUID, Primary Key)
    *   `name` (VARCHAR(255), NOT NULL, UNIQUE)
    *   `slug` (VARCHAR(255), NOT NULL, UNIQUE)
    *   `created_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())
    *   `updated_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())

*   **`users`**
    *   `id` (UUID, Primary Key)
    *   `organization_id` (UUID, Foreign Key to `organizations.id`, NOT NULL)
    *   `email` (VARCHAR(255), NOT NULL, UNIQUE)
    *   `password_hash` (VARCHAR(255))
    *   `first_name` (VARCHAR(255))
    *   `last_name` (VARCHAR(255))
    *   `avatar_url` (VARCHAR(255))
    *   `designation` (VARCHAR(255))
    *   `created_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())
    *   `updated_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())
    *   `is_active` (BOOLEAN, DEFAULT TRUE)
    *   `email_verified` (BOOLEAN, DEFAULT FALSE)

*   **`roles`**
    *   `id` (UUID, Primary Key)
    *   `name` (VARCHAR(255), NOT NULL, UNIQUE)  -- e.g., 'Super Admin', 'Org Admin', 'Project Manager', 'Developer', 'QA', 'Reporter'

*   **`user_roles`** (Junction table for Many-to-Many between `users` and `roles`)
    *   `user_id` (UUID, Foreign Key to `users.id`, NOT NULL)
    *   `role_id` (UUID, Foreign Key to `roles.id`, NOT NULL)
    *   `assigned_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())
    *   `PRIMARY KEY (user_id, role_id)`

*   **`projects`**
    *   `id` (UUID, Primary Key)
    *   `organization_id` (UUID, Foreign Key to `organizations.id`, NOT NULL)
    *   `name` (VARCHAR(255), NOT NULL)
    *   `key` (VARCHAR(10), NOT NULL, UNIQUE) -- e.g., 'PROJ', 'TKT'
    *   `description` (TEXT)
    *   `created_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())
    *   `updated_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())

*   **`project_members`** (Junction table for Many-to-Many between `projects` and `users`)
    *   `project_id` (UUID, Foreign Key to `projects.id`, NOT NULL)
    *   `user_id` (UUID, Foreign Key to `users.id`, NOT NULL)
    *   `role_in_project` (VARCHAR(255)) -- e.g., 'Manager', 'Developer', 'Viewer' (can be specific to project context)
    *   `added_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())
    *   `PRIMARY KEY (project_id, user_id)`

### 2.2. Ticket Management Tables

*   **`ticket_types`**
    *   `id` (UUID, Primary Key)
    *   `name` (VARCHAR(255), NOT NULL, UNIQUE) -- e.g., 'Bug', 'Story', 'Task', 'Epic'
    *   `organization_id` (UUID, Foreign Key to `organizations.id`, NULLABLE) -- NULL for global types, FK for org-specific types

*   **`ticket_statuses`**
    *   `id` (UUID, Primary Key)
    *   `organization_id` (UUID, Foreign Key to `organizations.id`, NULLABLE)
    *   `name` (VARCHAR(255), NOT NULL)
    *   `description` (TEXT)
    *   `is_default` (BOOLEAN, DEFAULT FALSE) -- Mark default statuses like 'Open', 'Closed'
    *   `order` (INTEGER) -- For visual ordering on boards
    *   `PRIMARY KEY (organization_id, name)` (Ensures unique names per org or globally)

*   **`ticket_priorities`**
    *   `id` (UUID, Primary Key)
    *   `organization_id` (UUID, Foreign Key to `organizations.id`, NULLABLE)
    *   `name` (VARCHAR(255), NOT NULL)
    *   `description` (TEXT)
    *   `level` (INTEGER) -- e.g., 1 for Critical, 4 for Low, for sorting
    *   `PRIMARY KEY (organization_id, name)`

*   **`tickets`**
    *   `id` (UUID, Primary Key)
    *   `project_id` (UUID, Foreign Key to `projects.id`, NOT NULL)
    *   `ticket_type_id` (UUID, Foreign Key to `ticket_types.id`, NOT NULL)
    *   `status_id` (UUID, Foreign Key to `ticket_statuses.id`, NOT NULL)
    *   `priority_id` (UUID, Foreign Key to `ticket_priorities.id`, NOT NULL)
    *   `title` (VARCHAR(255), NOT NULL)
    *   `description` (TEXT)
    *   `reporter_id` (UUID, Foreign Key to `users.id`, NOT NULL)
    *   `assignee_id` (UUID, Foreign Key to `users.id`, NULLABLE)
    *   `due_date` (DATE, NULLABLE)
    *   `story_points` (INTEGER, NULLABLE)
    *   `sprint_id` (UUID, Foreign Key to `sprints.id`, NULLABLE)
    *   `created_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())
    *   `updated_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())
    *   `closed_at` (TIMESTAMP WITH TIME ZONE, NULLABLE)
    *   `unique_ticket_number` (VARCHAR(50), NOT NULL, UNIQUE) -- e.g., 'PROJ-123'

*   **`labels`**
    *   `id` (UUID, Primary Key)
    *   `project_id` (UUID, Foreign Key to `projects.id`, NOT NULL)
    *   `name` (VARCHAR(255), NOT NULL)
    *   `color` (VARCHAR(7)) -- e.g., '#FF0000'
    *   `UNIQUE (project_id, name)`

*   **`ticket_labels`** (Junction table for Many-to-Many between `tickets` and `labels`)
    *   `ticket_id` (UUID, Foreign Key to `tickets.id`, NOT NULL)
    *   `label_id` (UUID, Foreign Key to `labels.id`, NOT NULL)
    *   `assigned_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())
    *   `PRIMARY KEY (ticket_id, label_id)`

*   **`ticket_relationships`**
    *   `id` (UUID, Primary Key)
    *   `from_ticket_id` (UUID, Foreign Key to `tickets.id`, NOT NULL)
    *   `to_ticket_id` (UUID, Foreign Key to `tickets.id`, NOT NULL)
    *   `type` (VARCHAR(50), NOT NULL) -- e.g., 'BLOCKS', 'DEPENDS_ON', 'PARENT_OF', 'DUPLICATE_OF', 'RELATED_TO'
    *   `created_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())
    *   `UNIQUE (from_ticket_id, to_ticket_id, type)`

### 2.3. Collaboration Tables

*   **`comments`**
    *   `id` (UUID, Primary Key)
    *   `ticket_id` (UUID, Foreign Key to `tickets.id`, NOT NULL)
    *   `user_id` (UUID, Foreign Key to `users.id`, NOT NULL)
    *   `content` (TEXT, NOT NULL)
    *   `created_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())
    *   `updated_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())
    *   `parent_comment_id` (UUID, Foreign Key to `comments.id`, NULLABLE) -- For threaded comments

*   **`attachments`**
    *   `id` (UUID, Primary Key)
    *   `ticket_id` (UUID, Foreign Key to `tickets.id`, NULLABLE)
    *   `comment_id` (UUID, Foreign Key to `comments.id`, NULLABLE)
    *   `user_id` (UUID, Foreign Key to `users.id`, NOT NULL)
    *   `file_name` (VARCHAR(255), NOT NULL)
    *   `file_url` (VARCHAR(255), NOT NULL) -- URL to the object storage
    *   `file_type` (VARCHAR(50))
    *   `file_size` (BIGINT)
    *   `uploaded_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())
    *   `CHECK (ticket_id IS NOT NULL OR comment_id IS NOT NULL)` -- Must be attached to either a ticket or a comment

*   **`reactions`**
    *   `id` (UUID, Primary Key)
    *   `comment_id` (UUID, Foreign Key to `comments.id`, NULLABLE)
    *   `user_id` (UUID, Foreign Key to `users.id`, NOT NULL)
    *   `type` (VARCHAR(50), NOT NULL) -- e.g., 'THUMBS_UP', 'HEART'
    *   `created_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())
    *   `CHECK (comment_id IS NOT NULL)` -- Reactions are for comments
    *   `UNIQUE (comment_id, user_id, type)`

### 2.4. Workflow and Project Management Tables

*   **`workflows`**
    *   `id` (UUID, Primary Key)
    *   `organization_id` (UUID, Foreign Key to `organizations.id`, NOT NULL)
    *   `project_id` (UUID, Foreign Key to `projects.id`, NOT NULL)
    *   `name` (VARCHAR(255), NOT NULL)
    *   `description` (TEXT)
    *   `created_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())
    *   `updated_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())
    *   `is_default` (BOOLEAN, DEFAULT FALSE)
    *   `UNIQUE (organization_id, project_id, name)`

*   **`workflow_states`**
    *   `id` (UUID, Primary Key)
    *   `workflow_id` (UUID, Foreign Key to `workflows.id`, NOT NULL)
    *   `name` (VARCHAR(255), NOT NULL)
    *   `description` (TEXT)
    *   `order` (INTEGER)
    *   `is_initial` (BOOLEAN, DEFAULT FALSE)
    *   `is_terminal` (BOOLEAN, DEFAULT FALSE)
    *   `UNIQUE (workflow_id, name)`

*   **`workflow_transitions`**
    *   `id` (UUID, Primary Key)
    *   `workflow_id` (UUID, Foreign Key to `workflows.id`, NOT NULL)
    *   `from_state_id` (UUID, Foreign Key to `workflow_states.id`, NOT NULL)
    *   `to_state_id` (UUID, Foreign Key to `workflow_states.id`, NOT NULL)
    *   `name` (VARCHAR(255))
    *   `description` (TEXT)
    *   `created_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())
    *   `UNIQUE (workflow_id, from_state_id, to_state_id)`

*   **`sprints`**
    *   `id` (UUID, Primary Key)
    *   `project_id` (UUID, Foreign Key to `projects.id`, NOT NULL)
    *   `name` (VARCHAR(255), NOT NULL)
    *   `start_date` (DATE)
    *   `end_date` (DATE)
    *   `goal` (TEXT)
    *   `created_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())
    *   `updated_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())
    *   `status` (VARCHAR(50)) -- e.g., 'Planned', 'Active', 'Completed'
    *   `UNIQUE (project_id, name)`

### 2.5. Other Modules

*   **`teams`**
    *   `id` (UUID, Primary Key)
    *   `organization_id` (UUID, Foreign Key to `organizations.id`, NOT NULL)
    *   `name` (VARCHAR(255), NOT NULL)
    *   `created_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())
    *   `updated_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())
    *   `UNIQUE (organization_id, name)`

*   **`team_members`** (Junction table for Many-to-Many between `teams` and `users`)
    *   `team_id` (UUID, Foreign Key to `teams.id`, NOT NULL)
    *   `user_id` (UUID, Foreign Key to `users.id`, NOT NULL)
    *   `joined_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())
    *   `PRIMARY KEY (team_id, user_id)`

*   **`notifications`**
    *   `id` (UUID, Primary Key)
    *   `user_id` (UUID, Foreign Key to `users.id`, NOT NULL)
    *   `type` (VARCHAR(50), NOT NULL) -- e.g., 'in_app', 'email', 'slack'
    *   `content` (TEXT, NOT NULL)
    *   `read_at` (TIMESTAMP WITH TIME ZONE, NULLABLE)
    *   `created_at` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())
    *   `related_ticket_id` (UUID, Foreign Key to `tickets.id`, NULLABLE)
    *   `related_entity_type` (VARCHAR(50), NULLABLE) -- e.g., 'comment', 'user'
    *   `related_entity_id` (UUID, NULLABLE)

*   **`audit_logs`**
    *   `id` (BIGSERIAL, Primary Key)
    *   `user_id` (UUID, Foreign Key to `users.id`, NULLABLE) -- NULL for system actions
    *   `organization_id` (UUID, Foreign Key to `organizations.id`, NULLABLE)
    *   `entity_type` (VARCHAR(255), NOT NULL)
    *   `entity_id` (UUID, NOT NULL)
    *   `action` (VARCHAR(255), NOT NULL) -- e.g., 'CREATE_TICKET', 'UPDATE_STATUS', 'ADD_COMMENT'
    *   `details` (JSONB)
    *   `timestamp` (TIMESTAMP WITH TIME ZONE, DEFAULT NOW())

## 3. Indexes

*   Standard indexes will be created on foreign keys for performance.
*   Unique constraints will ensure data integrity.
*   Specific indexes for search (e.g., on `tickets.title`, `tickets.description` for FTS) will be defined.

## 4. Future Considerations

*   **Custom Fields:** A flexible schema to support custom fields for tickets, likely involving a JSONB column or separate `custom_fields` tables.
*   **Time Tracking:** Tables for `work_logs` (linking user, ticket, time spent, date) and potentially `time_estimates`.
*   **AI Features:** Schema changes to support AI-generated summaries, classifications, etc. might involve new tables or JSONB fields to store AI-related metadata.

# TICKETING_APP_MASTER_PROMPT.md

You are a Staff Software Engineer, Product Manager, Solution Architect, UX Expert, Security Engineer, DevOps Engineer, and Technical Writer.

Your task is to design and implement a modern enterprise-grade Ticket Management Platform inspired by Jira, YouTrack, Linear, GitHub Issues, Zendesk, and Azure DevOps.

The application should be production-ready, scalable, developer-friendly, and deployable at low cost.

---

# Product Vision

Build a modern ticketing platform that allows organizations to:

* Report bugs
* Request features
* Track tasks
* Manage projects
* Assign work
* Track progress
* Collaborate through comments
* Manage releases
* Create custom workflows
* Generate reports and analytics

The system should feel like a combination of:

* YouTrack
* Jira
* Linear
* GitHub Issues

while being significantly easier to use.

---

# Primary Goals

1. Extremely intuitive UI
2. Minimal clicks
3. Fast performance
4. Mobile responsive
5. Enterprise-grade permissions
6. Excellent developer experience
7. Modern architecture
8. Easy deployment
9. Future AI integration

---

# User Roles

## Super Admin

Can:

* Create organizations
* Manage subscriptions
* Manage global settings
* View all data

---

## Organization Admin

Can:

* Manage projects
* Manage users
* Manage teams
* Configure workflows
* Configure permissions

---

## Project Manager

Can:

* Create tickets
* Assign tickets
* Manage backlog
* Manage sprints
* View reports

---

## Developer

Can:

* View assigned tickets
* Update status
* Comment
* Log work

---

## QA

Can:

* Create bugs
* Verify fixes
* Reopen tickets

---

## Reporter

Can:

* Create tickets
* View own tickets

---

# Core Modules

---

## Authentication Module

Features:

* Email Login
* Password Login
* OAuth

Support:

* Google
* GitHub
* Microsoft

Features:

* JWT
* Refresh Tokens
* Session Management
* Password Reset
* Email Verification
* MFA

---

## Organization Module

Features:

* Multi-tenant architecture
* Organizations
* Teams
* Departments

---

## User Management

Features:

* Invite Users
* Deactivate Users
* Role Management
* Profile Management

Profile contains:

* Name
* Email
* Avatar
* Designation
* Team
* Skills

---

# Project Management Module

Projects contain:

* Name
* Key
* Description
* Status
* Members

Project Views:

* List
* Board
* Calendar
* Timeline

---

# Ticket Module

Ticket Types:

* Bug
* Feature Request
* Story
* Task
* Epic
* Improvement
* Spike

Fields:

* Ticket ID
* Title
* Description
* Status
* Priority
* Assignee
* Reporter
* Due Date
* Labels
* Tags
* Sprint
* Story Points
* Attachments

Priority:

* Critical
* High
* Medium
* Low

Status:

* Open
* In Progress
* Review
* Testing
* Done
* Closed

---

# Ticket Relationships

Support:

* Parent Ticket
* Child Ticket
* Linked Ticket
* Duplicate
* Blocked By
* Depends On

---

# Rich Ticket Editor

Support:

* Markdown
* Code blocks
* Images
* Videos
* Tables
* Checklists

Like Notion and GitHub.

---

# Ticket Assignment

Features:

* Manual assignment
* Auto assignment
* Round Robin assignment

---

# Comments Module

Features:

* Threaded comments
* Mentions
* Reactions
* Attachments
* Edit history

Examples:

@dipanshu Please verify this issue.

---

# Activity Timeline

Track:

* Status changes
* Assignments
* Field changes
* Comments
* Attachments

Full audit trail.

---

# Workflow Engine

Custom workflows:

Example:

Open
→ In Progress
→ Code Review
→ QA Testing
→ Done

Admins can create workflows visually.

---

# Kanban Board

Features:

* Drag and Drop
* WIP Limits
* Swimlanes
* Filters

---

# Sprint Module

Features:

* Sprint Planning
* Sprint Backlog
* Active Sprint
* Completed Sprint

---

# Release Management

Features:

* Versions
* Milestones
* Release Notes
* Changelog Generation

---

# Notifications

Channels:

* In App
* Email
* Slack
* Microsoft Teams

Events:

* Assignment
* Status Change
* Comment
* Mention

---

# Search Module

Global Search

Search by:

* Ticket ID
* Title
* User
* Project
* Labels

Use:

Full Text Search

---

# Dashboard Module

Widgets:

* Assigned Tickets
* My Open Tickets
* Sprint Progress
* Team Velocity
* Burn Down Charts
* Recent Activity

User can customize dashboard.

---

# Reports & Analytics

Reports:

* Velocity
* Lead Time
* Cycle Time
* Resolution Time
* Ticket Aging
* Team Productivity

Visualizations:

* Charts
* Graphs
* Heatmaps

---

# SLA Module

For support teams.

Track:

* Response Time
* Resolution Time

Alert when breached.

---

# Time Tracking

Features:

* Log Work
* Work Hours
* Estimates
* Actual Time

---

# Attachments

Support:

* Images
* Videos
* PDFs
* Documents

Store using cloud object storage.

---

# Audit Logs

Track every important action.

Must be immutable.

---

# API Module

Provide:

* REST API
* OpenAPI Documentation

Future:

* GraphQL

---

# AI Features (Phase 2)

AI should:

* Generate ticket summaries
* Auto classify tickets
* Suggest assignees
* Generate release notes
* Detect duplicates
* Estimate effort

Architecture should support future AI integration.

---

# UX Requirements

Design Philosophy:

Linear + Notion + YouTrack

Must be:

* Clean
* Fast
* Minimal

Avoid clutter.

---

# Navigation

Left Sidebar:

* Dashboard
* Projects
* Tickets
* Boards
* Sprints
* Reports
* Settings

Top Bar:

* Search
* Notifications
* Create Ticket

---

# Ticket Detail Page

Layout:

Left:

* Description
* Comments
* Activity

Right:

* Assignee
* Priority
* Status
* Due Date
* Sprint
* Labels

---

# Performance Goals

Page Load:

< 2 seconds

Search:

< 500ms

API Response:

< 300ms

---

# Tech Stack (Mandatory)

## Frontend

React 19
TypeScript
Next.js (App Router)

Reason:

* SSR
* SEO
* Vercel deployment
* Best DX

---

## UI

Tailwind CSS

shadcn/ui

Radix UI

Framer Motion

---

## Forms

React Hook Form

Zod

---

## Data Fetching

TanStack Query

---

## State Management

Zustand

Avoid Redux unless absolutely necessary.

---

## Backend

NestJS

TypeScript

---

## Database

PostgreSQL

---

## ORM

Prisma

---

## Cache

Redis

---

## Queue

BullMQ

Redis

---

## Search

PostgreSQL Full Text Search initially

Later:

OpenSearch

---

## Authentication

Auth.js

JWT

Refresh Tokens

---

## Storage

AWS S3 Compatible

Use:

* Cloudflare R2
* MinIO

---

## Email

Resend

---

## Observability

Sentry

OpenTelemetry

Structured Logging

---

## Deployment

Frontend:

Vercel

Backend:

Railway
Render
Fly.io

Database:

Neon PostgreSQL

Redis:

Upstash

---

# Architecture Requirements

Implement:

* Clean Architecture
* Domain Driven Design
* SOLID Principles
* Repository Pattern
* Service Layer
* CQRS-ready structure

---

# NestJS Folder Structure

src/

modules/

auth/
users/
tickets/
projects/
comments/
notifications/

shared/

database/

config/

common/

---

# Security Requirements

Implement:

* RBAC
* Permission Matrix
* Rate Limiting
* CSRF Protection
* XSS Protection
* Input Validation
* Audit Logs

---

# Deliverables Required

Generate:

1. Complete Product Requirements Document
2. Complete System Design
3. High Level Architecture Diagram
4. Low Level Design
5. Database Schema
6. Prisma Models
7. API Design
8. OpenAPI Specs
9. RBAC Design
10. UI Wireframes
11. Component Architecture
12. Folder Structure
13. Development Roadmap
14. Sprint Breakdown
15. Testing Strategy
16. CI/CD Pipeline
17. Deployment Architecture
18. Monitoring Strategy
19. Scaling Strategy
20. Future AI Roadmap

Before generating code, always produce architecture and design documents first.

No shortcuts.

Think as if building the next Linear or YouTrack.


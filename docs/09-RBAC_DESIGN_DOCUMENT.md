# RBAC Design Document - Enterprise Ticket Management Platform

## 1. Introduction

This document details the Role-Based Access Control (RBAC) system for the Enterprise Ticket Management Platform. The RBAC system governs access to all platform resources, ensuring that users can only perform actions explicitly authorized by their assigned roles and permissions. The design supports fine-grained, policy-based authorization with role inheritance and hierarchical permission resolution.

## 2. RBAC Model Overview

The RBAC model is built on four core concepts:

- **Resources:** Entities that require protection (users, projects, tickets, comments, workflows, reports, settings, etc.).
- **Actions:** Operations that can be performed on resources (Create, Read, Update, Delete, Approve, Assign, Export, etc.).
- **Permissions:** A pairing of an action with a resource (e.g., `ticket:create`, `user:delete`). Permissions are the atomic unit of authorization.
- **Roles:** Named collections of permissions that define what a user is allowed to do. Roles are assigned to users at the organization level and optionally refined at the project level via project membership.

### 2.1. Role Hierarchy

Roles follow a hierarchical inheritance model. A role inherits all permissions from roles below it in the hierarchy:

```
Super Admin (Level 5)
  └── Org Admin (Level 4)
       └── Project Manager (Level 3)
            └── Developer (Level 2)
                 └── QA (Level 1.5)
                      └── Reporter (Level 1)
```

Lower-level roles inherit a subset of permissions from higher roles, but explicit deny policies can override inherited grants.

### 2.2. Role Definitions

#### Super Admin
- Scope: Global (cross-organization)
- Full, unrestricted access to all features, settings, and data across all organizations.
- Can manage system-wide configuration, audit logs, and platform settings.
- Typically limited to platform operators/internal administrators.

#### Org Admin
- Scope: Organization
- Full administrative access within a single organization.
- Can manage users, roles, billing, organization settings, projects, and all tickets.
- Cannot modify platform-level configuration.

#### Project Manager
- Scope: Project
- Manages project settings, workflows, sprints, and team membership.
- Full CRUD on tickets within the project.
- Can generate reports and configure project-level automation rules.

#### Developer
- Scope: Project / Assigned tickets
- Can create, update, and comment on tickets.
- Can transition tickets through workflows.
- Can manage their own assignments and view project reports.
- Cannot delete tickets or modify project settings.

#### QA
- Scope: Project / Assigned tickets
- Can update ticket status (primarily for testing workflows), add comments, and attach files.
- Can create bug tickets and link them to existing stories/tasks.
- Read access to all project tickets and reports.
- Cannot delete tickets or modify workflows.

#### Reporter
- Scope: Limited to own tickets
- Can create tickets and comment on their own tickets.
- Read-only access to tickets they are watching or reported.
- Cannot modify ticket status, assignments, or project settings.

## 3. Permission Matrix

The matrix below maps each role to allowed actions across all resource types. The legend is:
- **C** = Create
- **R** = Read (View)
- **U** = Update (Edit)
- **D** = Delete
- **A** = Approve/Reject
- **E** = Export
- **X** = Assign
- **—** = No Access

| Resource            | Action        | Super Admin | Org Admin | Project Manager | Developer | QA  | Reporter |
|---------------------|---------------|-------------|-----------|-----------------|-----------|-----|----------|
| **Users**           | Create        | C           | C         | —               | —         | —   | —        |
|                     | Read          | R           | R         | R               | R         | R   | R        |
|                     | Update        | U           | U         | —               | —         | —   | —        |
|                     | Delete        | D           | D         | —               | —         | —   | —        |
|                     | Assign Role   | A           | A         | —               | —         | —   | —        |
| **Projects**        | Create        | C           | C         | —               | —         | —   | —        |
|                     | Read          | R           | R         | R               | R         | R   | R        |
|                     | Update        | U           | U         | U               | —         | —   | —        |
|                     | Delete        | D           | D         | —               | —         | —   | —        |
|                     | Manage Members| A           | A         | U               | —         | —   | —        |
| **Tickets**         | Create        | C           | C         | C               | C         | C   | C        |
|                     | Read          | R           | R         | R               | R         | R   | R        |
|                     | Update        | U           | U         | U               | U         | U   | R        |
|                     | Delete        | D           | D         | D               | —         | —   | —        |
|                     | Assign        | X           | X         | X               | X (self)  | —   | —        |
|                     | Transition    | U           | U         | U               | U         | U   | —        |
|                     | Export        | E           | E         | E               | E         | E   | —        |
| **Comments**        | Create        | C           | C         | C               | C         | C   | C        |
|                     | Read          | R           | R         | R               | R         | R   | R        |
|                     | Update        | U           | U         | U               | U         | U   | U (own)  |
|                     | Delete        | D           | D         | D               | —         | —   | —        |
| **Workflows**       | Create        | C           | C         | C               | —         | —   | —        |
|                     | Read          | R           | R         | R               | R         | R   | R        |
|                     | Update        | U           | U         | U               | —         | —   | —        |
|                     | Delete        | D           | D         | D               | —         | —   | —        |
| **Sprints**         | Create        | C           | C         | C               | —         | —   | —        |
|                     | Read          | R           | R         | R               | R         | R   | R        |
|                     | Update        | U           | U         | U               | —         | —   | —        |
|                     | Delete        | D           | D         | D               | —         | —   | —        |
| **Reports**         | View          | R           | R         | R               | R         | R   | —        |
|                     | Create        | C           | C         | C               | —         | —   | —        |
|                     | Export        | E           | E         | E               | E         | E   | —        |
|                     | Schedule      | U           | U         | U               | —         | —   | —        |
| **Organization Settings** | Read    | R           | R         | —               | —         | —   | —        |
|                     | Update        | U           | U         | —               | —         | —   | —        |
|                     | Billing       | U           | U         | —               | —         | —   | —        |
| **Project Settings**| Read          | R           | R         | R               | R         | R   | R        |
|                     | Update        | U           | U         | U               | —         | —   | —        |
|                     | Delete        | D           | D         | —               | —         | —   | —        |
| **Labels**          | Create        | C           | C         | C               | —         | —   | —        |
|                     | Read          | R           | R         | R               | R         | R   | R        |
|                     | Update        | U           | U         | U               | —         | —   | —        |
|                     | Delete        | D           | D         | D               | —         | —   | —        |
| **Attachments**     | Create        | C           | C         | C               | C         | C   | C        |
|                     | Read          | R           | R         | R               | R         | R   | R        |
|                     | Delete        | D           | D         | D               | D (own)   | D (own) | —    |
| **Audit Logs**      | Read          | R           | R         | R               | —         | —   | —        |
|                     | Export        | E           | E         | —               | —         | —   | —        |
| **Webhooks / Integrations** | Create| C           | C         | C               | —         | —   | —        |
|                     | Read          | R           | R         | R               | —         | —   | —        |
|                     | Update        | U           | U         | U               | —         | —   | —        |
|                     | Delete        | D           | D         | D               | —         | —   | —        |

## 4. Database Schema (RBAC Tables)

The RBAC system is implemented using the following database tables:

### 4.1. `roles`

Stores the role definitions. Each role has a name and a hierarchy level.

| Column      | Type          | Constraints          |
|-------------|---------------|----------------------|
| id          | UUID          | PK, DEFAULT gen_random_uuid() |
| name        | VARCHAR(255)  | NOT NULL, UNIQUE     |
| level       | INTEGER       | NOT NULL, UNIQUE     |
| description | TEXT          |                      |
| created_at  | TIMESTAMPTZ   | DEFAULT NOW()        |
| updated_at  | TIMESTAMPTZ   | DEFAULT NOW()        |

### 4.2. `permissions`

Stores the atomic permission definitions (action + resource combinations).

| Column      | Type          | Constraints          |
|-------------|---------------|----------------------|
| id          | UUID          | PK, DEFAULT gen_random_uuid() |
| resource    | VARCHAR(100)  | NOT NULL             |
| action      | VARCHAR(100)  | NOT NULL             |
| name        | VARCHAR(255)  | NOT NULL, UNIQUE     |
| description | TEXT          |                      |
| created_at  | TIMESTAMPTZ   | DEFAULT NOW()        |

Unique constraint on (`resource`, `action`).

### 4.3. `role_permissions`

Junction table mapping roles to their granted permissions.

| Column        | Type    | Constraints                                  |
|---------------|---------|----------------------------------------------|
| role_id       | UUID    | FK → roles(id), NOT NULL                     |
| permission_id | UUID    | FK → permissions(id), NOT NULL               |
| granted_at    | TIMESTAMP| DEFAULT NOW()                               |

Composite primary key: (`role_id`, `permission_id`).

### 4.4. `role_hierarchy`

Stores the parent-child relationships for role inheritance.

| Column     | Type    | Constraints                                  |
|------------|---------|----------------------------------------------|
| parent_role_id | UUID | FK → roles(id), NOT NULL                    |
| child_role_id  | UUID | FK → roles(id), NOT NULL                    |

Composite primary key: (`parent_role_id`, `child_role_id`).

### 4.5. `user_roles`

Maps users to roles within a scope (organization or project).

| Column      | Type          | Constraints                                  |
|-------------|---------------|----------------------------------------------|
| user_id     | UUID          | FK → users(id), NOT NULL                     |
| role_id     | UUID          | FK → roles(id), NOT NULL                     |
| scope_type  | VARCHAR(20)   | NOT NULL (values: 'organization', 'project') |
| scope_id    | UUID          | NOT NULL (FK to organizations or projects)   |
| assigned_by | UUID          | FK → users(id)                               |
| assigned_at | TIMESTAMPTZ   | DEFAULT NOW()                                |

Composite primary key: (`user_id`, `role_id`, `scope_type`, `scope_id`).

### 4.6. `policies`

Stores policy-based authorization rules for fine-grained access control.

| Column       | Type          | Constraints          |
|--------------|---------------|----------------------|
| id           | UUID          | PK, DEFAULT gen_random_uuid() |
| name         | VARCHAR(255)  | NOT NULL             |
| description  | TEXT          |                      |
| resource     | VARCHAR(100)  | NOT NULL             |
| action       | VARCHAR(100)  | NOT NULL             |
| effect       | VARCHAR(10)   | NOT NULL (values: 'allow', 'deny') |
| conditions   | JSONB         | DEFAULT '{}'         |
| priority     | INTEGER       | DEFAULT 0            |
| role_id      | UUID          | FK → roles(id), nullable |
| user_id      | UUID          | FK → users(id), nullable |
| created_at   | TIMESTAMPTZ   | DEFAULT NOW()        |
| updated_at   | TIMESTAMPTZ   | DEFAULT NOW()        |

The `conditions` JSONB field stores policy conditions as structured expressions (see Section 6).

## 5. Implementation Architecture

### 5.1. Middleware Layer

All API requests pass through an RBAC middleware that performs the following steps:

1. **Authentication Extraction:** Extract the JWT from the `Authorization` header and validate it. Extract `userId` from the token claims.
2. **Role Resolution:** Query `user_roles` joined with `role_hierarchy` to resolve the user's effective roles and their inherited permissions. Cache the result in Redis with a TTL of 5 minutes.
3. **Permission Check:** For the requested resource and action, check against the resolved set of permissions. If a matching permission is found, proceed. If not, return 403 Forbidden.
4. **Policy Evaluation:** Before granting access, evaluate any applicable policies. If a deny policy matches, deny even if the role has the permission. If an allow policy with conditions matches, evaluate the condition expression.
5. **Audit Logging:** Log all authorization decisions (granted or denied) to the `audit_logs` table for compliance and troubleshooting.

### 5.2. Permission Cache

Permissions are cached in Redis with the following key structure:

```
rbac:user:{userId}:organization:{orgId}:permissions
rbac:user:{userId}:project:{projectId}:permissions
rbac:role:{roleId}:permissions
```

Cache entries are invalidated whenever:
- A user's role is assigned or revoked
- A role's permissions are modified
- A policy is created, updated, or deleted

### 5.3. Decorator-Based Authorization (Backend)

The backend (Node.js/Express or NestJS) uses decorators to protect routes:

```typescript
// Example decorator usage
@Controller('/api/v1/tickets')
export class TicketController {
  @Get('/:id')
  @RequirePermission('ticket', 'read')
  @RequirePolicy('ticket', 'read')
  async getTicket(@Param('id') id: string) {
    // ...
  }

  @Delete('/:id')
  @RequirePermission('ticket', 'delete')
  @RequireRole('Org Admin', 'Project Manager')
  async deleteTicket(@Param('id') id: string) {
    // ...
  }
}
```

Available decorators include:

| Decorator                     | Description                                      |
|-------------------------------|--------------------------------------------------|
| `@RequirePermission(resource, action)` | Checks the user has the specified permission    |
| `@RequireRole(...roleNames)`           | Checks the user has one of the specified roles  |
| `@RequireProjectAccess(level)`         | Checks project membership with minimum role level |
| `@RequirePolicy(resource, action)`     | Evaluates policy conditions before granting access |
| `@RequireSelf()`                       | Restricts access to the authenticated user's own data |

### 5.4. Permission Guard (GraphQL)

For GraphQL resolvers (if used), a permission guard wraps field resolvers:

```typescript
@Resolver(() => Ticket)
export class TicketResolver {
  @Query(() => Ticket)
  @UseGuards(RbacGuard)
  @SetMetadata('permission', { resource: 'ticket', action: 'read' })
  async ticket(@Args('id') id: string) {
    // ...
  }
}
```

The `RbacGuard` reads the permission metadata, validates against the user's roles, and evaluates applicable policies.

### 5.5. Frontend Authorization

The frontend uses a permission-based render strategy:

```typescript
// React hook example
function usePermission(resource: string, action: string): boolean {
  const { user } = useAuth();
  const permissions = usePermissionStore(state => state.permissions);
  return permissions.some(p => p.resource === resource && p.action === action);
}

// Component usage
function TicketActions({ ticket }) {
  const canDelete = usePermission('ticket', 'delete');
  const canAssign = usePermission('ticket', 'assign');

  return (
    <div>
      {canAssign && <Button onClick={assign}>Assign</Button>}
      {canDelete && <Button onClick={deleteTicket}>Delete</Button>}
    </div>
  );
}
```

Route-level guards in the frontend router redirect users or hide navigation items based on permissions.

## 6. Policy-Based Authorization

Policies enable fine-grained, context-aware access control beyond simple role-permission checks. A policy consists of:

- **Target:** The resource and action it applies to
- **Effect:** `allow` or `deny`
- **Conditions:** A JSON expression tree that must evaluate to true for the policy to apply
- **Priority:** Higher priority policies override lower priority ones

### 6.1. Condition Expression Syntax

Conditions are stored as a JSONB tree structure:

```json
{
  "operator": "and",
  "conditions": [
    {
      "operator": "eq",
      "field": "ticket.assigneeId",
      "value": "$currentUser.id"
    },
    {
      "operator": "in",
      "field": "ticket.status",
      "value": ["in_progress", "review"]
    }
  ]
}
```

Supported operators:
- `eq`, `neq` — Equality checks
- `gt`, `gte`, `lt`, `lte` — Numeric comparisons
- `in`, `notIn` — Set membership
- `contains`, `startsWith` — String matching
- `and`, `or`, `not` — Logical combinators
- `exists` — Field existence check

Variables prefixed with `$` are resolved at runtime:
- `$currentUser.id` — The authenticated user's ID
- `$currentUser.organizationId` — The user's organization ID
- `$currentUser.department` — The user's department
- `$resource.ownerId` — The resource owner's ID
- `$context.time` — Current server time (for time-based policies)
- `$context.ip` — Request IP address (for location-based policies)

### 6.2. Example Policies

**Policy: Developers can only transition their own tickets to "In Review"**

```json
{
  "name": "Developer self-transition to review",
  "resource": "ticket",
  "action": "transition",
  "effect": "allow",
  "conditions": {
    "operator": "and",
    "conditions": [
      { "operator": "eq", "field": "ticket.assigneeId", "value": "$currentUser.id" },
      { "operator": "eq", "field": "transition.to", "value": "in_review" }
    ]
  },
  "priority": 10,
  "roleId": "developer-role-uuid"
}
```

**Policy: Block ticket deletion during active sprint**

```json
{
  "name": "No deletion during active sprint",
  "resource": "ticket",
  "action": "delete",
  "effect": "deny",
  "conditions": {
    "operator": "eq",
    "field": "ticket.sprint.isActive",
    "value": true
  },
  "priority": 100,
  "roleId": null
}
```

### 6.3. Policy Evaluation Order

1. All policies matching the resource and action are collected.
2. Policies are sorted by priority (highest first).
3. For each policy, conditions are evaluated.
4. The first policy with matching conditions wins. If its effect is `deny`, access is denied. If `allow`, access is granted.
5. If no policy matches, the system falls back to the role-permission check.
6. If the role has the permission, access is granted; otherwise denied.

## 7. Permission Inheritance and Resolution

### 7.1. Role-Based Inheritance

When a user has multiple roles (e.g., both "Developer" and "QA"), permissions from all roles are unioned. The effective permissions set is the union of all individual role permissions.

Role hierarchy inheritance works as follows:

```
Given: Org Admin inherits from Project Manager
If Project Manager has permission "ticket:delete"
Then Org Admin also implicitly has "ticket:delete"
```

### 7.2. Scope Resolution

Permissions are resolved at two scopes:

1. **Organization-level:** Permissions inherited from organization-wide role assignments.
2. **Project-level:** Permissions from project-specific role assignments (via `ProjectMember.roleInProject`).

The effective permission for a user on a given resource within a project is:

```
Effective Permission = (Org Role Permissions) ∪ (Project Role Permissions)
```

Project-level assignments can grant additional permissions but cannot revoke organization-level permissions unless an explicit deny policy exists.

### 7.3. Permission Check Algorithm

```
function hasPermission(user, resource, action, context):
    // 1. Resolve all roles (including inherited)
    roles = getUserRoles(user)
    allRoles = roles ∪ getInheritedRoles(roles)

    // 2. Collect permissions from all roles
    permissions = getPermissionsForRoles(allRoles)

    // 3. Check if user has the base permission
    if not permissions.contains(resource, action):
        return false

    // 4. Evaluate policies
    policies = getPolicies(resource, action)
    policies.sortByPriority()

    for policy in policies:
        if evaluateConditions(policy.conditions, context):
            return policy.effect === 'allow'

    // 5. Fallback to permission check
    return true
```

## 8. Default Role Assignments

| Scenario                          | Role                         | Scope        |
|-----------------------------------|------------------------------|--------------|
| First user to create organization | Org Admin                    | Organization |
| User invited to organization      | Reporter (default)           | Organization |
| User added to project             | Developer (default)          | Project      |
| User creates a project            | Project Manager (for that project) | Project |
| Platform operator                 | Super Admin                  | Global       |

## 9. Audit Trail

All RBAC-related changes are logged to the `audit_logs` table:

| Event                                      | Fields Logged                                      |
|--------------------------------------------|----------------------------------------------------|
| Role assigned to user                      | userId, roleId, scopeType, scopeId, assignedBy     |
| Role revoked from user                     | userId, roleId, scopeType, scopeId, revokedBy      |
| Permission added to role                   | roleId, permissionId, addedBy                      |
| Permission removed from role               | roleId, permissionId, removedBy                    |
| Policy created/updated/deleted             | policyId, changedBy, oldValues, newValues          |
| Authorization denied                       | userId, resource, action, context, timestamp       |
| Authorization granted                      | userId, resource, action, context, timestamp       |

## 10. Performance Considerations

- **Redis Caching:** The resolved permission set for a user is cached for 5 minutes. The cache key includes the user ID and organization ID.
- **Database Indexing:** The `user_roles` table has composite indexes on (`user_id`, `scope_type`, `scope_id`) for fast role resolution. The `policies` table has indexes on (`resource`, `action`) for policy lookup.
- **Batch Resolution:** When loading a page with multiple resources (e.g., a board with 50 tickets), permissions are resolved in a single batch query to avoid N+1 lookups.
- **Lazy Loading:** Frontend permission stores are populated lazily — only when the user navigates to a section that requires specific permissions.

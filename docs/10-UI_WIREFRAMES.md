# UI Wireframes - Enterprise Ticket Management Platform

## 1. Introduction

This document describes the layout, key UI elements, and user interactions for all major screens of the Enterprise Ticket Management Platform. These wireframes serve as a blueprint for the frontend development team, providing a shared understanding of the visual structure and behavior of each page.

## 2. Global Layout Components

All authenticated pages share a consistent global layout structure.

### 2.1. Left Sidebar Navigation

The sidebar is a fixed, collapsible vertical panel on the left side of the screen.

**Layout:**
- **Organization Switcher:** Dropdown at the top showing the current organization name and logo. Clicking expands a list of organizations the user belongs to.
- **Main Navigation Menu:** Icon + label list items:
  - Dashboard (grid icon)
  - Projects (folder icon) — expands to show project list
  - Boards (columns icon)
  - Sprints (cycle icon)
  - Reports (chart icon)
  - Teams (users icon)
  - Calendar (calendar icon)
  - Timeline (clock icon)
- **Project Section:** If a project is selected, a second-level sidebar appears showing project-specific links: Board, Backlog, Active Sprint, Settings.
- **Favorites:** Collapsible section listing starred projects and saved views.
- **User Menu:** At the bottom: avatar, name, settings gear icon, logout.

**Interactions:**
- Hovering expands the sidebar from collapsed (icon-only) state.
- The sidebar can be pinned open via a toggle button.
- Active nav item is highlighted.
- Drag-and-drop to reorder favorites.

### 2.2. Top Bar

A horizontal bar spanning the full width above the content area.

**Layout:**
- **Left:** Breadcrumb navigation showing current location (e.g., Projects > My Project > Board).
- **Center (optional):** Search bar — click or press `/` to focus. Expands inline on focus.
- **Right:**
  - Create button (plus icon) — opens a dropdown: New Ticket, New Project, New Sprint.
  - Notification bell — badge count of unread notifications. Click opens a slide-over panel.
  - Help icon — opens quick help / keyboard shortcuts modal.
  - User avatar — same as sidebar user menu.

**Interactions:**
- Breadcrumb items are clickable for navigation.
- Search bar supports keyboard shortcut (`/`). Results appear in a dropdown as user types.
- Notification panel is a slide-over from the right edge.

### 2.3. Content Area

The remaining space after sidebar and top bar. Contains the page-specific content described in the sections below.

## 3. Login / Signup Page

A centered, single-column layout with no sidebar.

### 3.1. Login Screen

**Layout:**

```
┌──────────────────────────────────────────┐
│                                          │
│              [Logo / Brand]              │
│                                          │
│           Welcome back                   │
│        Sign in to your account           │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │  Email address                     │  │
│  │  [____________________________]    │  │
│  │                                     │  │
│  │  Password                          │  │
│  │  [____________________________]    │  │
│  │                                     │  │
│  │  [✓] Remember me        Forgot?    │  │
│  │                                     │  │
│  │  [     Sign In        ]            │  │
│  └────────────────────────────────────┘  │
│                                          │
│     Don't have an account? Sign up       │
│                                          │
│  ──── or continue with ────              │
│  [G] [GitHub] [M] [Microsoft]            │
│                                          │
└──────────────────────────────────────────┘
```

**Key Elements:**
- Brand logo/name at the top
- Email and password inputs with validation
- "Remember me" checkbox
- "Forgot password?" link → triggers password reset flow
- Social login buttons (Google, GitHub, Microsoft)
- Link to signup page

**Interactions:**
- Form validation on blur and submit.
- Show/hide password toggle.
- Error messages appear inline below inputs.
- Loading spinner on submit button during authentication.
- On success, redirect to dashboard.

### 3.2. Signup Screen

Same centered layout with fields for:
- Full name (first + last)
- Organization name (with slug preview)
- Email
- Password (with strength indicator)
- Confirm password
- Submit button → creates organization + user account
- Link back to login

## 4. Dashboard

The landing page after login. Displays a grid of widget cards.

**Layout:**

```
┌────────────────────────────────────────────────────────────┐
│ Top Bar                                                     │
├──────────────┬──────────────────────┬──────────────────────┤
│ Sidebar      │  Assigned Tickets    │  My Open Tickets     │
│              │  ┌────────────────┐  │  ┌────────────────┐  │
│              │  │ TKT-101 Fix    │  │  │ TKT-105 Setup  │  │
│              │  │   bug in auth  │  │  │   database     │  │
│              │  │   ⚠ High  📅2d │  │  │   🔵 Med  📅5d │  │
│              │  ├────────────────┤  │  ├────────────────┤  │
│              │  │ TKT-102 Add    │  │  │ TKT-106 API    │  │
│              │  │   tests        │  │  │   design       │  │
│              │  │   🔵 Med  📅3d │  │  │   🔴 Crit 📅1d │  │
│              │  └────────────────┘  │  └────────────────┘  │
│              │  View All →          │  View All →          │
│              ├──────────────────────┴──────────────────────┤
│              │  Sprint Progress     │  Team Velocity        │
│              │  ┌─────────────────────────────────────┐    │
│              │  │ [████████░░░░░░░░░░] 42%            │    │
│              │  │ Sprint: Sprint 5   Due: Jun 20      │    │
│              │  │ 12/28 issues completed              │    │
│              │  └─────────────────────────────────────┘    │
│              │  ┌──────────────┬──────────────────────┐    │
│              │  │ Week 1: 12   │ Week 2: 15           │    │
│              │  │ Week 3: 8    │ Week 4: 20           │    │
│              │  └──────────────┴──────────────────────┘    │
│              ├──────────────────────┬──────────────────────┤
│              │  Burndown Chart      │  Recent Activity     │
│              │  [📊 line chart]     │  ┌────────────────┐  │
│              │                      │  │ Alice created  │  │
│              │                      │  │  TKT-110       │  │
│              │                      │  │ Bob commented  │  │
│              │                      │  │  on TKT-105    │  │
│              │                      │  └────────────────┘  │
└──────────────┴──────────────────────┴──────────────────────┘
```

**Widgets:**

| Widget              | Content                                                      |
|---------------------|--------------------------------------------------------------|
| Assigned Tickets    | List of tickets assigned to current user, showing key, title, priority, due date. Limited to 5, with "View All" link. |
| My Open Tickets     | Tickets created by the user that are not yet resolved. Same format as Assigned Tickets. |
| Sprint Progress     | Progress bar for active sprint. Shows sprint name, due date, completion percentage, and completed/total count. |
| Team Velocity       | Bar chart showing story points completed per sprint for the last 4 sprints. |
| Burndown Chart      | Line chart showing ideal vs actual progress for the active sprint. |
| Recent Activity     | Chronological feed of recent actions (ticket created, status change, comment added) across the user's projects. |

**Interactions:**
- Widgets are draggable to reorder layout.
- Each ticket item is clickable → opens ticket detail.
- "View All" links navigate to the full filtered list page.
- Sprint progress bar is clickable → navigates to Active Sprint view.
- Velocity and burndown charts are interactive (hover for tooltips).

## 5. Project Views

When a user selects a project, the sidebar shows project-specific navigation. The content area shows one of the following views.

### 5.1. Project List View

**Layout:**

```
┌──────────────────────────────────────────────────────────────┐
│ Top Bar                                                       │
├──────────┬───────────────────────────────────────────────────┤
│ Sidebar  │  [Project Name]       [ Board ] [ List*] [Calendar] [Timeline] [ … ] │
│          │───────────────────────────────────────────────────│
│          │  Filters: [All Issues▼] [Status▼] [Priority▼] [Assignee▼] [ More Filters▼ ] │
│          │  Search: [___________________________]            │
│          │───────────────────────────────────────────────────│
│          │  [Create Issue ▼]  [Export]  [○ Select all]      │
│          │───────────────────────────────────────────────────│
│          │  □ │ Key      │ Title              │ Status    │ Priority │ Assignee  │ Due     │
│          │  □ │ TKT-101  │ Fix auth bug       │ In Progress│ ⚠ High  │ Alice     │ Jun 15  │
│          │  □ │ TKT-102  │ Add unit tests     │ To Do     │ 🔵 Med   │ Bob       │ Jun 18  │
│          │  □ │ TKT-103  │ Design API         │ Review    │ 🔴 Crit  │ Charlie   │ Jun 12  │
│          │  □ │ TKT-104  │ Update docs        │ Done      │ 🟢 Low   │ Alice     │ Jun 10  │
│          │───────────────────────────────────────────────────│
│          │  Showing 4 of 24 issues    ◀ 1 2 3 ... 6 ▶        │
└──────────┴───────────────────────────────────────────────────┘
```

**Key Elements:**
- **View Toggle:** Tabs to switch between Board, List, Calendar, and Timeline views.
- **Filter Bar:** Dropdown-based filters for status, priority, assignee, type, sprint, labels. Active filters shown as removable chips.
- **Search Bar:** Text search across ticket titles and descriptions. Supports advanced query syntax (e.g., `status:done assignee:me`).
- **Batch Actions:** Select checkboxes to perform bulk operations (change status, assign, add to sprint, delete).
- **Column Headers:** Key (sortable), Title (sortable), Status (sortable), Priority (sortable), Assignee, Due Date. Click column header to sort ascending/descending.
- **Pagination:** Page navigation at the bottom.
- **Quick Actions:** Click a ticket row to open a quick preview panel on the right. Double-click to open full detail.

### 5.2. Project Board View (Kanban)

See Section 7 for full detail.

### 5.3. Calendar View

**Layout:**

```
┌──────────────────────────────────────────────────────────────┐
│ Top Bar                                                       │
├──────────┬───────────────────────────────────────────────────┤
│ Sidebar  │  [Project Name]       [ Board ] [ List ] [Calendar*] [Timeline] [ … ] │
│          │───────────────────────────────────────────────────│
│          │  [< June 2026 >]  [Today]  [Month▼] [Filter]     │
│          │───────────────────────────────────────────────────│
│          │  Mon Jun 1 │ Tue Jun 2 │ Wed Jun 3 │ Thu Jun 4 │ Fri Jun 5 │
│          │────────────┼───────────┼───────────┼───────────┼───────────│
│          │            │           │ TKT-101   │           │ TKT-103   │
│          │            │           │ Due       │           │ Due       │
│          │            │           │ [🔴 Crit] │           │ [🔵 Med]  │
│          │────────────┼───────────┼───────────┼───────────┼───────────│
│          │ TKT-105    │           │           │ TKT-102   │           │
│          │ Sprint End │           │           │ Due       │           │
│          │            │           │           │ [⚠ High]  │           │
│          │────────────┼───────────┼───────────┼───────────┼───────────│
│          │            │           │           │           │           │
│          │            │           │           │           │           │
└──────────┴────────────┴───────────┴───────────┴───────────┴───────────┘
```

**Key Elements:**
- Month/Week/Day toggle for granularity.
- Navigation arrows to move between months/weeks.
- "Today" button jumps to current date.
- Each day cell shows tickets due on that date, color-coded by priority.
- Sprint start/end dates shown as colored bars spanning the date range.
- Tickets can be dragged from the backlog (off-calendar panel) onto dates to set due dates.

**Interactions:**
- Click a ticket to open quick preview.
- Drag a ticket to a different date to change its due date.
- Click an empty date cell to create a new ticket with that due date pre-filled.
- Hover over a sprint bar to see sprint details tooltip.

### 5.4. Timeline View (Gantt Chart)

**Layout:**

```
┌──────────────────────────────────────────────────────────────┐
│ Top Bar                                                       │
├──────────┬───────────────────────────────────────────────────┤
│ Sidebar  │  [Project Name]       [ Board ] [ List ] [Calendar] [Timeline*] │
│          │───────────────────────────────────────────────────│
│          │  [< Month >]  [Zoom:  Week | Month | Quarter ]    │
│          │───────────────────────────────────────────────────│
│          │  Epic/Ticket         │ Jun 1   Jun 8   Jun 15  Jun 22 │
│          │──────────────────────┼─────────────────────────────│
│          │  Sprint 5            │ [██████████████████░░░░░░░░]  │
│          │  ├ TKT-101 Fix auth  │   [████░░░░░░]                │
│          │  ├ TKT-102 Tests     │     [██████████░░]            │
│          │  ├ TKT-103 API design│        [████████░░░░]         │
│          │  └ TKT-104 Docs      │           [██████]            │
│          │                       │                              │
│          │  Sprint 6            │     [░░░░░░░░░░░░░░░░░░░░]    │
│          │  ├ TKT-105           │        [░░░░░░░░░░]          │
│          │  └ TKT-106           │           [░░░░░░░░░░]       │
└──────────┴──────────────────────┴──────────────────────────────┘
```

**Key Elements:**
- Hierarchy: Epics (parent rows) with child tickets nested underneath.
- Horizontal bars represent task duration (start date to due date).
- Sprint bars shown as colored bands spanning the full sprint duration.
- Dependencies shown as arrows connecting bars.
- Today marker as a vertical red line.
- Zoom controls (Week/Month/Quarter) adjust time scale.

**Interactions:**
- Drag bar edges to resize (change due date).
- Drag entire bar left/right to shift start and due dates.
- Click a bar → open ticket detail.
- Click dependency arrow → shows dependency details, click to remove.
- Collapse/expand epic rows.
- Scroll horizontally and vertically.

## 6. Ticket Detail Page

**Layout:**

```
┌─────────────────────────────────────────────────────────────────────┐
│ Top Bar                                                              │
├──────────┬───────────────────────────────────────────┬───────────────┤
│ Sidebar  │  ← Back to Board     [Edit] [Clone] [⋯]   │  [Right Panel]│
│          │───────────────────────────────────────────│───────────────│
│          │  TKT-101 · Bug · Fix auth bug             │  Assignee     │
│          │  [In Progress ▼] [High▼] [Sprint 5▼]     │  [  Alice    ]│
│          │───────────────────────────────────────────│───────────────│
│          │  Description                              │  Reporter     │
│          │  ┌─────────────────────────────────────┐  │  Bob          │
│          │  │ The authentication module fails...   │  │───────────────│
│          │  │ Steps to reproduce:                  │  │  Labels       │
│          │  │ 1. Navigate to /login                │  │  [auth] [bug] │
│          │  │ 2. Enter valid credentials           │  │  [urgent]     │
│          │  │ 3. Observe 500 error                 │  │───────────────│
│          │  └─────────────────────────────────────┘  │  Due Date     │
│          │  [Save] [Cancel]                          │  [Jun 15, 2026]│
│          │───────────────────────────────────────────│───────────────│
│          │  Comments (12)                            │  Sprint       │
│          │  ┌─────────────────────────────────────┐  │  Sprint 5     │
│          │  │ Alice · 2h ago                       │  │───────────────│
│          │  │ I've identified the root cause...    │  │  Story Points │
│          │  │ └─────────┐                          │  │  [5]         │
│          │  │   Bob · 1h ago                       │  │───────────────│
│          │  │   Great, let's fix it in...          │  │  Watchers     │
│          │  └─────────────────────────────────────┘  │  Alice, Bob   │
│          │  [Write a comment...] [Attach] [@mention] │  [+ Watch]    │
│          │───────────────────────────────────────────│───────────────│
│          │  Activity Log                             │  Attachments   │
│          │  ┌─────────────────────────────────────┐  │  screenshot.png│
│          │  │ Status changed: To Do → In Progress  │  │  error.log    │
│          │  │ Priority changed: Med → High         │  │───────────────│
│          │  │ Created by Bob on Jun 10             │  │  Linked Issues│
│          │  └─────────────────────────────────────┘  │  TKT-100 (block│
│          │                                           │  TKT-102 (blk)│
└──────────┴───────────────────────────────────────────┴───────────────┘
```

**Key Elements — Left Panel:**
- **Header:** Ticket key, type badge (Bug/Story/Task/Epic), title (inline editable).
- **Status/Priority/Sprint Selectors:** Dropdowns for quick updates. Changes are auto-saved on selection.
- **Description:** Rich text editor with markdown support. Toolbar includes bold, italic, lists, code blocks, image embedding, and @-mentions. Edit/Save toggle.
- **Comments:** Threaded (not flat). Each comment shows author avatar, name, relative timestamp. Supports rich text, @-mentions, and file attachments. Reactions with emoji. Edit and delete (own comments). Inline reply to specific comments.
- **Activity Log:** Chronological, non-editable feed of all changes to the ticket. Each entry shows field changed, old value → new value, timestamp, and who made the change.

**Key Elements — Right Panel:**
- **Assignee:** Dropdown to assign/change assignee. Shows avatar.
- **Reporter:** Read-only field showing who created the ticket.
- **Labels:** Multi-select tag input. Type to search existing labels or create new ones.
- **Due Date:** Date picker. Overdue dates shown in red.
- **Sprint:** Dropdown to assign to a sprint (only active/planned sprints shown).
- **Story Points:** Number input. Shown as estimate.
- **Watchers:** List of users watching. "+ Watch" button to add self.
- **Attachments:** List of attached files with download links. Drag-and-drop to add.
- **Linked Issues:** Related tickets with relationship type (blocks, is blocked by, relates to, duplicates). Click to add links.

**Interactions:**
- Inline editing of title and description (click to edit, click away to save).
- Dropdown changes auto-save (no separate save button).
- Comments load with pagination/infinite scroll.
- Right panel is collapsible for more horizontal space.
- Keyboard shortcuts: `E` to edit, `S` to change status, `M` to comment, `Enter` to save.

## 7. Kanban Board

**Layout:**

```
┌──────────────────────────────────────────────────────────────────────────────────────┐
│ Top Bar                                                                               │
├──────────┬───────────────────────────────────────────────────────────────────────────┤
│ Sidebar  │  [Project Name]           [ Board*] [ List ] [Calendar] [Timeline]         │
│          │───────────────────────────────────────────────────────────────────────────│
│          │  [Sprint: Sprint 5 ▼]  [Create Issue ▼] [ 🔍 ] [WIP: 12/28] [⋯]         │
│          │───────────────────────────────────────────────────────────────────────────│
│          │                                                                           │
│          │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│          │  │ To Do    │  │ In Prog  │  │ Review   │  │ Testing  │  │ Done     │   │
│          │  │ WIP: 3/5 │  │ WIP: 4/4 │  │ WIP: 2/3 │  │ WIP: 1/3 │  │          │   │
│          │  ├──────────┤  ├──────────┤  ├──────────┤  ├──────────┤  ├──────────┤   │
│          │  │ TKT-105  │  │ TKT-101  │  │ TKT-103  │  │ TKT-104  │  │ TKT-100  │   │
│          │  │ Setup DB │  │ Fix auth │  │ API des  │  │ Update   │  │ Init     │   │
│          │  │ 🔵 Med   │  │ 🔴 Crit  │  │ 🔵 Med   │  │ 🟢 Low   │  │ 🟢 Low   │   │
│          │  │ 👤 Bob   │  │ 👤 Alice │  │ 👤Charlie│  │ 👤 Bob   │  │ 👤 Alice │   │
│          │  │ 5 pts    │  │ 8 pts    │  │ 3 pts    │  │ 2 pts    │  │ 1 pt     │   │
│          │  ├──────────┤  ├──────────┤  ├──────────┤  ├──────────┤  ├──────────┤   │
│          │  │ TKT-107  │  │ TKT-102  │  │ TKT-106  │  │          │  │ TKT-98   │   │
│          │  │ Design   │  │ Tests    │  │ API doc  │  │          │  │ Setup CI │   │
│          │  │ ⚠ High   │  │ 🔵 Med   │  │ ⚠ High   │  │          │  │ 🔵 Med   │   │
│          │  │ 👤 Alice │  │ 👤Charlie│  │ 👤 Alice │  │          │  │ 👤Charlie│   │
│          │  │ 3 pts    │  │ 5 pts    │  │ 2 pts    │  │          │  │ 3 pts    │   │
│          │  ├──────────┤  ├──────────┤  ├──────────┤  ├──────────┤  ├──────────┤   │
│          │  │ TKT-108  │  │          │  │          │  │          │  │ TKT-95   │   │
│          │  │ Write    │  │          │  │          │  │          │  │ Research │   │
│          │  │ 🟢 Low   │  │          │  │          │  │          │  │ 🔵 Med   │   │
│          │  │ 👤 Bob   │  │          │  │          │  │          │  │ 👤 Alice │   │
│          │  │ 1 pt     │  │          │  │          │  │          │  │ 2 pts    │   │
│          │  └──────────┘  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│          │                                                                           │
│          │  Swimlane: Bugs (collapsed)                                               │
│          │  [  _____  ]  [  _____  ]  [  _____  ]  [  _____  ]  [  _____  ]         │
│          │                                                                           │
│          │  Swimlane: Tasks                                                          │
│          │  [ TKT-105 ]  [ TKT-101 ]  [ TKT-103 ]  [        ]  [        ]           │
│          │  [ TKT-107 ]  [ TKT-102 ]  [ TKT-106 ]  [        ]  [ TKT-95 ]           │
│          │  [ TKT-108 ]  [          ]  [          ]  [        ]  [        ]           │
│          │                                                                           │
└──────────┴───────────────────────────────────────────────────────────────────────────┘
```

**Key Elements:**
- **Columns:** Each workflow status is a column. Column header shows status name and WIP limit (e.g., "In Progress · WIP: 4/4"). When limit is reached, column header turns red.
- **Cards:** Each ticket is a card showing:
  - Ticket key and title
  - Priority indicator (color-coded left border)
  - Assignee avatar
  - Story points (badge in corner)
  - Label chips (truncated)
- **WIP Count:** Displayed per column as `current/max`. Exceeding max shows a warning indicator.
- **Swimlanes:** Horizontal rows grouping tickets by category (e.g., Bugs, Tasks, Stories, Epics). Each swimlane has its own set of columns. Collapsible via the swimlane header.
- **Backlog Panel:** Collapsible panel on the left side showing unassigned tickets that can be dragged onto the board.

**Interactions:**
- **Drag and Drop:** Cards can be dragged horizontally between columns to change status. Also vertically within a column to reorder (priority stack rank). Drag from backlog panel onto the board to assign to sprint.
- **WIP Limit Enforcement:** Dropping a card onto a column that is at WIP capacity triggers a warning dialog: "This column is at its WIP limit. Add anyway?" with options to proceed or cancel.
- **Card Click:** Click a card to open quick preview (slide-over panel). Double-click to open full ticket detail.
- **Swimlane Toggle:** Click swimlane header to collapse/expand.
- **Column Menu:** Three-dot menu on column header for: "Clear column", "Set WIP limit", "Move all to..."
- **Quick Create:** Click the "+" icon in a column header to create a new ticket with that status pre-selected.
- **Scroll:** Horizontal scroll if columns exceed viewport width.

## 8. Sprint Views

### 8.1. Sprint Planning View

**Layout:**

```
┌────────────────────────────────────────────────────────────────────────────┐
│ Top Bar                                                                     │
├──────────┬─────────────────────────────────────────────────────────────────┤
│ Sidebar  │  [Project Name]                 [Active Sprint] [Planning*]     │
│          │─────────────────────────────────────────────────────────────────│
│          │  Sprint: Sprint 6  [Jun 22 - Jul 5]    Duration: 2 weeks        │
│          │  Goal: Complete Q2 feature release                               │
│          │─────────────────────────────────────────────────────────────────│
│          │  ┌─ Backlog ─────────┐ │ ┌─ Sprint 6 ───────────┐              │
│          │  │  Search backlog   │ │ │  To Do (4)            │              │
│          │  │  [____________]   │ │ │  ┌────────────────┐   │              │
│          │  │                    │ │ │  │ TKT-109 ──────┐│   │              │
│          │  │  TKT-110  5 pts   │ │ │  │ TKT-110 ──────┘│   │              │
│          │  │  TKT-111  8 pts   │ │ │  ├────────────────┤   │              │
│          │  │  TKT-112  3 pts   │ │ │  │ TKT-111 ──────┐│   │              │
│          │  │  TKT-113  2 pts   │ │ │  │ In Progress (2)│   │              │
│          │  │  TKT-114  5 pts   │ │ │  │ ┌────────────┐ │   │              │
│          │  │                    │ │ │  │ │ TKT-101   │ │   │              │
│          │  │  Total: 23 pts    │ │ │  │ └────────────┘ │   │              │
│          │  └──────────────────┘ │ │  │ ┌────────────┐ │   │              │
│          │                       │ │  │ │ TKT-102   │ │   │              │
│          │                       │ │  │ └────────────┘ │   │              │
│          │                       │ │  └────────────────┘   │              │
│          │                       │ │  Total: 18 pts        │              │
│          │                       │ │  Velocity: 22 pts     │              │
│          │                       │ │  Capacity: 82% ▓▓▓░░  │              │
│          │                       │ └──────────────────────┘              │
└──────────┴─────────────────────────────────────────────────────────────────┘
```

**Key Elements:**
- **Sprint Header:** Name, date range, goal text input (editable).
- **Backlog Panel (Left):** All unassigned tickets for the project, sorted by priority. Searchable and filterable. Shows story points per ticket.
- **Sprint Panel (Right):** Tickets already assigned to the sprint, grouped by status column (To Do, In Progress, etc.).
- **Stats Bar:** Total points in sprint, average team velocity, capacity percentage (current/target velocity). Progress bar.
- **Add to Sprint:** Drag from backlog or use "+" button.

**Interactions:**
- Drag tickets from backlog into sprint columns.
- Remove tickets from sprint via right-click menu or drag back to backlog.
- Edit sprint goal inline.
- Adjust sprint dates via date picker.
- Warning when sprint total exceeds team velocity capacity.
- Auto-save on any change.

### 8.2. Active Sprint View

**Layout:**

```
┌────────────────────────────────────────────────────────────────────────────┐
│ Top Bar                                                                     │
├──────────┬─────────────────────────────────────────────────────────────────┤
│ Sidebar  │  [Project Name]                 [Active Sprint*] [Planning]     │
│          │─────────────────────────────────────────────────────────────────│
│          │  Sprint 5   [Jun 8 - Jun 21]   ⏱ 4 days remaining               │
│          │  Goal: Deliver authentication module                             │
│          │  Progress: [████████████░░░░░░░░░░] 12/28 issues (43%)          │
│          │─────────────────────────────────────────────────────────────────│
│          │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐        │
│          │  │ To Do    │  │ In Prog  │  │ Review   │  │ Done     │        │
│          │  │ WIP: 2/5 │  │ WIP: 3/4 │  │ WIP: 2/3 │  │          │        │
│          │  ├──────────┤  ├──────────┤  ├──────────┤  ├──────────┤        │
│          │  │ TKT-110  │  │ TKT-101  │  │ TKT-103  │  │ TKT-100  │        │
│          │  │ ───────  │  │ ───────  │  │ ───────  │  │ ───────  │        │
│          │  │          │  │ TKT-102  │  │          │  │ TKT-98   │        │
│          │  │          │  │ ───────  │  │          │  │ ───────  │        │
│          │  └──────────┘  └──────────┘  └──────────┘  └──────────┘        │
│          │─────────────────────────────────────────────────────────────────│
│          │  Burndown: [📊 line chart showing actual vs ideal]              │
│          │─────────────────────────────────────────────────────────────────│
│          │  Quick Stats:  Open: 7 | In Progress: 3 | Review: 2 | Done: 5  │
│          │  Blocked: TKT-103 (waiting on API team)    [Resolve →]          │
└──────────┴─────────────────────────────────────────────────────────────────┘
```

**Key Elements:**
- **Sprint Header:** Name, date range, countdown of remaining days.
- **Goal:** Display-only (editable via settings).
- **Progress Bar:** Overall completion percentage.
- **Board:** Same Kanban board layout but limited to sprint tickets. Shows only columns relevant to the sprint's workflow.
- **Burndown Chart:** Real-time chart below the board showing actual progress vs ideal line.
- **Quick Stats:** Summary bar showing ticket counts per status.
- **Blocked Tickets:** Warning section listing tickets with blocker flag.

**Interactions:**
- Same drag-and-drop as the Kanban board.
- Click burndown data points to see daily details.
- "Complete Sprint" button triggers a confirmation dialog and then the sprint completion workflow (move unresolved tickets to backlog, etc.).

## 9. Settings Pages

### 9.1. Organization Settings

**Layout:**

```
┌──────────────────────────────────────────────────────────────────────────┐
│ Top Bar                                                                   │
├──────────┬───────────────────────────────────────────────────────────────┤
│ Sidebar  │  Settings > Organization                                      │
│          │───────────────────────────────────────────────────────────────│
│          │  [General] [Billing] [Users & Roles] [Security] [Audit Log]   │
│          │───────────────────────────────────────────────────────────────│
│          │  Organization Name: [Acme Corp________________]               │
│          │  Slug: [acme-corp________________________________]           │
│          │  Logo: [   Upload   ] [  Current logo preview  ]             │
│          │  Timezone: [(UTC+5:30) Chennai, Kolkata________▼]            │
│          │  Language: [English_____________________________▼]           │
│          │───────────────────────────────────────────────────────────────│
│          │  [Save Changes]  [Cancel]                                     │
└──────────┴───────────────────────────────────────────────────────────────┘
```

**Tabs:**
| Tab            | Content                                                                        |
|----------------|--------------------------------------------------------------------------------|
| General        | Name, slug, logo, timezone, default language, date format                     |
| Billing        | Plan type, payment method, invoice history, usage stats, upgrade/downgrade    |
| Users & Roles  | User list with search/filter. Each user row: name, email, role, status. Invite button, edit role dropdown, remove user. |
| Security       | Password policy (min length, complexity), 2FA enforcement, session timeout, IP allowlist |
| Audit Log      | Searchable, filterable log of all organization-level changes (user added, role changed, settings modified) |

### 9.2. Project Settings

**Layout:**

```
┌──────────────────────────────────────────────────────────────────────────┐
│ Top Bar                                                                   │
├──────────┬───────────────────────────────────────────────────────────────┤
│ Sidebar  │  [Project Name] > Settings                                    │
│          │───────────────────────────────────────────────────────────────│
│          │  [General] [Workflow] [Sprints] [Members] [Automation] [Integrations] │
│          │───────────────────────────────────────────────────────────────│
│          │  Name: [My Project___________________________________]       │
│          │  Key:  [PROJ_________________________________________]       │
│          │  Description: [______________________________________]       │
│          │  Avatar: [   Upload   ]                                       │
│          │  Default Assignee: [Unassigned_____________▼]                │
│          │───────────────────────────────────────────────────────────────│
│          │  [Save Changes]  [Archive Project]  [Delete Project]          │
└──────────┴───────────────────────────────────────────────────────────────┘
```

**Tabs:**
| Tab         | Content                                                                                      |
|-------------|----------------------------------------------------------------------------------------------|
| General     | Name, key, description, avatar, default assignee, project category                           |
| Workflows   | Visual workflow editor showing status columns and transitions. Add/edit/delete statuses. Configure transition rules. |
| Sprints     | List of sprints with name, date range, status (Active/Planned/Completed). Create new sprint. Edit/delete existing. |
| Members     | List of project members with role in project. Add/remove members, change roles.             |
| Automation  | Rule-based automation (e.g., "When status changes to Done, assign to reporter"). Create/edit/delete rules. |
| Integrations| Webhook configuration, Slack integration, GitHub/GitLab integration settings.                |

### 9.3. User Profile Settings

**Layout:**

```
┌──────────────────────────────────────────────────────────────────────────┐
│ Top Bar                                                                   │
├──────────┬───────────────────────────────────────────────────────────────┤
│ Sidebar  │  Settings > My Profile                                        │
│          │───────────────────────────────────────────────────────────────│
│          │  [Profile] [Notifications] [Preferences] [Security]           │
│          │───────────────────────────────────────────────────────────────│
│          │  Avatar: [   Upload   ]  [avatar preview]                     │
│          │  First Name: [John__________________________________]        │
│          │  Last Name:  [Doe___________________________________]        │
│          │  Email:      [john@acme.com________________________]        │
│          │  Designation: [Senior Developer_____________________]        │
│          │  Timezone:    [(UTC-5) Eastern Time______________▼]         │
│          │───────────────────────────────────────────────────────────────│
│          │  [Save Changes]                                               │
└──────────┴───────────────────────────────────────────────────────────────┘
```

**Tabs:**
| Tab          | Content                                                                      |
|--------------|------------------------------------------------------------------------------|
| Profile      | Avatar, name, email, designation, timezone                                   |
| Notifications| Per-event type toggles (email, in-app, push). Digest frequency (immediate, daily, weekly). |
| Preferences  | Theme (light/dark/system), sidebar default state, default project landing page, keyboard shortcuts reference. |
| Security     | Change password, 2FA setup, active sessions list (with revoke), API tokens management. |

## 10. Search Results Page

**Layout:**

```
┌──────────────────────────────────────────────────────────────────────────┐
│ Top Bar                                                                   │
├──────────┬───────────────────────────────────────────────────────────────┤
│ Sidebar  │  Search Results                                               │
│          │───────────────────────────────────────────────────────────────│
│          │  [Search: fix auth bug__________________________________] [🔍]│
│          │───────────────────────────────────────────────────────────────│
│          │  42 results for "fix auth bug"                                │
│          │───────────────────────────────────────────────────────────────│
│          │  Filters: [Project▼] [Type▼] [Status▼] [Assignee▼] [More▼]   │
│          │───────────────────────────────────────────────────────────────│
│          │                                                               │
│          │  [●] TKT-101  Fix auth bug          · Bug    · In Progress    │
│          │      Project: Auth Module   Updated: 2h ago   Assignee: Alice │
│          │      ─────────────────────────────────────────                │
│          │      ...authentication module fails when...                   │
│          │                                                               │
│          │  [●] TKT-201  Fix login redirect    · Bug    · To Do          │
│          │      Project: Web Portal   Updated: 1d ago   Assignee: Bob    │
│          │      ─────────────────────────────────────────                │
│          │      ...after fixing the auth bug, users are...               │
│          │                                                               │
│          │  [📄] DOC-05   Auth Architecture    · Doc    · Published      │
│          │      Project: Auth Module   Updated: 5d ago                   │
│          │      ─────────────────────────────────────────                │
│          │      ...overview of the authentication bug fix...             │
│          │                                                               │
│          │───────────────────────────────────────────────────────────────│
│          │  Showing 1-10 of 42 results   ◀ 1 2 3 4 5 ▶                  │
└──────────┴───────────────────────────────────────────────────────────────┘
```

**Key Elements:**
- **Search Bar:** Prominently displayed at top, pre-filled with the search query.
- **Result Count:** "X results for 'query'" summary line.
- **Filter Bar:** Dropdown filters to narrow results by project, type, status, assignee, date range, labels.
- **Result Items:** Each item shows:
  - Icon indicating type (ticket, document, project, comment)
  - Key/ID and title (linked)
  - Metadata row: type badge, project name, relative update time, assignee
  - Context snippet showing the matching text with highlighted terms
- **Pagination:** Standard page navigation at the bottom.
- **Sidebar:** Recent searches, saved searches, search tips.

**Interactions:**
- Results update as user types (debounced, 300ms).
- Keyboard navigation: arrow keys move through results, `Enter` opens selected item.
- Filters are reflected in the URL for shareable search URLs.
- Click a result opens the item in its detail view.

## 11. Mobile Responsive Considerations

### 11.1. Breakpoints

| Breakpoint | Width      | Layout Changes                                                  |
|------------|------------|----------------------------------------------------------------|
| Desktop    | ≥ 1024px   | Full sidebar, multi-column layouts, rich interactions           |
| Tablet     | 768-1023px | Collapsed sidebar (icon-only), reduced column count, touch-friendly targets |
| Mobile     | < 768px    | Bottom navigation bar, single column, full-screen modals        |

### 11.2. Mobile-Specific Layout Changes

**Sidebar:**
- Desktop: Persistent vertical sidebar.
- Tablet: Collapsible to icon-only. Slide-over drawer on hamburger menu click.
- Mobile: Replaced by a bottom tab bar (4-5 icons: Dashboard, Projects, Board, Profile, More). Full slide-over drawer for secondary navigation.

**Top Bar:**
- Desktop: Full breadcrumbs, search bar, action buttons.
- Mobile: Reduced to hamburger menu icon (left), page title (center), search icon and create icon (right). Search opens as a full-screen overlay.

**Dashboard:**
- Desktop: 2-3 column widget grid.
- Tablet: 2 column grid.
- Mobile: Single column, stacked widgets. Charts simplified or removed.

**Kanban Board:**
- Desktop: Horizontal scroll with all columns visible.
- Tablet: Horizontal scroll with column snap. Cards show reduced info (no labels).
- Mobile: Single-column view — swipe left/right to switch columns. Cards are full-width with all details visible.

**Ticket Detail:**
- Desktop: Two-column layout (description + comments on left, metadata on right).
- Tablet: Two columns with right panel collapsible.
- Mobile: Single column, vertical stack. Metadata panel becomes a collapsible section below the description. Comments are full-width.

**Modals and Dialogs:**
- Desktop: Centered modals with overlay backdrop.
- Mobile: Bottom sheets sliding up from the bottom edge (full height for complex forms). Drag down to dismiss.

### 11.3. Touch Interactions

- **Drag and Drop:** Long-press to pick up a card, drag to target column, release to drop. Haptic feedback on supported devices.
- **Swiping:** Swipe on list rows to reveal quick actions (assign, change status, delete).
- **Pull to Refresh:** Supported on all list and board views.
- **Tap Targets:** Minimum 44×44px for all interactive elements. Adequate spacing between touch targets to prevent fat-finger errors.

### 11.4. Performance

- Lazy load images and heavy content below the fold.
- Virtual scrolling for long lists (infinite scroll on list view, comments, activity log).
- Reduced animation on mobile (prefer `transform` and `opacity` animations that use GPU compositing).
- Offline support: Critical data (current board, recent tickets) cached in IndexedDB. Queue mutations for when connectivity returns.

## 12. Loading States

- **Skeleton Screens:** All list and detail views show skeleton placeholders matching the layout structure while data loads.
- **Progressive Loading:** Page sections load independently. The sidebar and top bar render first, followed by the main content area.
- **Optimistic Updates:** Status changes, assignments, and comments update the UI immediately without waiting for server confirmation. Roll back on error with a toast notification.

## 13. Empty States

Each list/board view shows an empty state when no data exists:
- **No Tickets:** Illustration of an empty board with text "No tickets yet" and a "Create your first ticket" CTA button.
- **No Search Results:** "No results found for 'query'" with suggestions (check spelling, try different filters, or browse all tickets).
- **No Sprint:** "No active sprint" with a "Start a sprint" button.
- **No Notifications:** "All caught up!" with a checkmark illustration.

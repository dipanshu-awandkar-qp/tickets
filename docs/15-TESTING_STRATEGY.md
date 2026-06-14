# Testing Strategy

> **Last Updated:** 2026-06-14
> **Status:** Living document

---

## 1. Testing Philosophy

We follow the **testing trophy** model — prioritizing confidence over raw test count. Every test should justify its maintenance cost by catching real regressions.

### Guiding Principles

- **Test behavior, not implementation** — tests should break only when requirements change, not when we refactor
- **Shift left** — catch issues as early as possible (lint → typecheck → unit → integration → e2e)
- **Fast feedback** — unit tests complete in seconds, integration tests in minutes, e2e in CI only
- **Deterministic** — no flaky tests; use mocks for external services, seed data for database tests

---

## 2. Testing Pyramid

```
         /\           E2E (Playwright)
        /  \          5% of test suite
       /    \          Critical user journeys
      /      \
     /────────\        Integration (RTL + supertest)
    /          \       25% of test suite
   /            \      Component + API interaction tests
  /──────────────\
 /      Unit       \   Unit (Jest, Vitest)
/──────────────────\   70% of test suite
                        Pure logic, hooks, utils, models
```

| Layer | Tool | Scope | Speed | Run Frequency |
|-------|------|-------|-------|---------------|
| Unit | Jest / Vitest | Functions, hooks, utils, models, validation | < 10ms each | On every save (watch mode) |
| Integration | React Testing Library, supertest | Component interactions, API endpoints, DB queries | < 500ms each | On commit (pre-push) |
| E2E | Playwright | Critical user journeys | < 30s per spec | On PR merge to main |
| Visual | Percy / Chromatic | UI regression, component states | < 5s per snapshot | On PR |
| Performance | k6, Lighthouse CI | API throughput, page load | < 2min per suite | Nightly |

---

## 3. Unit Testing

### 3.1 Frontend (Vitest)

**Framework:** Vitest (Vite-native, Jest-compatible API)

**What to test:**
- Custom React hooks (`useTickets`, `useSprints`, `useDebounce`)
- Utility functions (`formatDate`, `generateTicketKey`, `cn()`)
- State management logic (Zustand stores, reducers, context providers)
- Validation schemas (zod schemas for forms)
- Conditional rendering logic in components
- Date/time manipulation (sprint dates, SLA calculations)

**What NOT to test:**
- shadcn/ui or third-party library internals
- Trivial one-line components (wrappers with no logic)
- Static markup that never changes

**Example — hook test:**
```typescript
import { renderHook, act } from '@testing-library/react';
import { useFilters } from '@/hooks/use-filters';

describe('useFilters', () => {
  it('toggles a filter value', () => {
    const { result } = renderHook(() => useFilters());
    act(() => result.current.toggle('status', 'done'));
    expect(result.current.active.status).toContain('done');
  });

  it('clears all filters', () => {
    const { result } = renderHook(() => useFilters());
    act(() => {
      result.current.toggle('status', 'done');
      result.current.clear();
    });
    expect(result.current.active).toEqual({});
  });
});
```

**Example — validation test:**
```typescript
import { createTicketSchema } from '@/lib/validations/ticket';

describe('createTicketSchema', () => {
  it('rejects empty title', () => {
    const result = createTicketSchema.safeParse({ title: '' });
    expect(result.success).toBe(false);
  });

  it('accepts valid ticket input', () => {
    const result = createTicketSchema.safeParse({ title: 'Fix login bug', projectId: 'proj_1' });
    expect(result.success).toBe(true);
  });
});
```

### 3.2 Backend (Jest / Vitest)

**What to test:**
- Service layer functions (`createTicket`, `transitionTicket`, `calculateSprintVelocity`)
- Business logic (workflow transitions, SLA timer, permission checks)
- Database query helpers and utilities
- Middleware (auth guard, rate limiter, audit logger)
- Email template rendering
- Webhook payload construction and signing

**What NOT to test:**
- Prisma client internals
- Database connection management
- Third-party SDK wrappers (test these in integration)

**Example — service test:**
```typescript
import { createTicket } from '@/server/services/ticket-service';
import { db } from '@/server/__mocks__/db';

jest.mock('@/server/db');

describe('createTicket', () => {
  it('creates a ticket with auto-generated key', async () => {
    db.project.findUnique.mockResolvedValue({ key: 'PROJ', counter: 5 });
    db.ticket.create.mockResolvedValue({ id: 'ticket_1', key: 'PROJ-6' });

    const ticket = await createTicket({
      title: 'Test ticket',
      projectId: 'proj_1',
      reporterId: 'user_1',
    });

    expect(ticket.key).toBe('PROJ-6');
  });

  it('throws if project does not exist', async () => {
    db.project.findUnique.mockResolvedValue(null);
    await expect(
      createTicket({ title: 'Test', projectId: 'bad_id', reporterId: 'user_1' })
    ).rejects.toThrow('Project not found');
  });
});
```

---

## 4. Integration Testing

### 4.1 API Integration (supertest + test database)

**Setup:**
- Isolated test database (PostgreSQL via Testcontainers or separate Neon branch)
- Prisma migrate + seed before test suite
- Transaction rollback after each test (or database cleanup)

**What to test:**
- Complete API request/response cycles (auth → create → read → update → delete)
- Error handling (validation errors, 404s, 403s, rate limiting)
- Pagination, filtering, sorting correctness
- Authentication and authorization flows
- Workflow state machine transitions
- Webhook delivery on ticket events

**Example — API integration test:**
```typescript
import request from 'supertest';
import { app } from '@/server/app';
import { createAuthenticatedUser } from '@/test/fixtures';

describe('POST /api/tickets', () => {
  it('creates a ticket and returns 201', async () => {
    const { cookie } = await createAuthenticatedUser();
    const res = await request(app)
      .post('/api/tickets')
      .set('Cookie', cookie)
      .send({ title: 'Fix auth bug', projectId: 'proj_1' });

    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe('Fix auth bug');
    expect(res.body.data.key).toMatch(/^PROJ-\d+$/);
  });

  it('returns 401 for unauthenticated requests', async () => {
    const res = await request(app)
      .post('/api/tickets')
      .send({ title: 'Test' });

    expect(res.status).toBe(401);
  });

  it('returns 400 for missing title', async () => {
    const { cookie } = await createAuthenticatedUser();
    const res = await request(app)
      .post('/api/tickets')
      .set('Cookie', cookie)
      .send({ projectId: 'proj_1' });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('title');
  });
});
```

### 4.2 Component Integration (React Testing Library)

**What to test:**
- Form submission flows (create ticket dialog, invite user form)
- Interactive components (drag-and-drop Kanban, date picker, multi-select)
- Stateful UI patterns (optimistic updates, loading states, error states)
- Component composition (Dialog + Form, Board + Card + DragHandle)
- Accessibility (keyboard navigation, ARIA attributes, focus management)

**Example — component integration test:**
```typescript
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CreateTicketDialog } from '@/components/tickets/create-ticket-dialog';
import { server } from '@/test/mocks/server';

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('CreateTicketDialog', () => {
  it('submits the form and shows success toast', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();

    render(<CreateTicketDialog projectId="proj_1" onSuccess={onSuccess} />);

    await user.click(screen.getByRole('button', { name: /create ticket/i }));
    await user.type(screen.getByLabelText(/title/i), 'New ticket');
    await user.click(screen.getByRole('button', { name: /submit/i }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(screen.getByText(/ticket created/i)).toBeInTheDocument();
  });

  it('shows validation errors for empty form', async () => {
    const user = userEvent.setup();
    render(<CreateTicketDialog projectId="proj_1" />);

    await user.click(screen.getByRole('button', { name: /create ticket/i }));
    await user.click(screen.getByRole('button', { name: /submit/i }));

    expect(screen.getByText(/title is required/i)).toBeInTheDocument();
  });
});
```

---

## 5. End-to-End Testing (Playwright)

### 5.1 Strategy

- **Critical paths only** — cover the 20% of flows that generate 80% of business value
- **Staged rollout** — start with auth and ticket creation, expand to board and sprint flows
- **Data-driven** — use API calls in `beforeEach` to set up test state, then assert in UI
- **Isolated** — each test uses its own org/project/ticket to avoid cross-contamination

### 5.2 Test Scenarios

| Scenario | Flow | Priority |
|----------|------|----------|
| Onboarding | Sign up → Verify email → Create org → Invite team → Create project | P0 |
| Ticket Lifecycle | Create ticket → Assign → Change status → Add comment → Close | P0 |
| Board Operations | View board → Drag ticket between columns → Verify status change | P0 |
| Sprint Management | Create sprint → Add tickets to sprint → Start sprint → Complete sprint | P1 |
| Search | Search by title → Filter by status → Navigate to result | P1 |
| Notifications | Comment on ticket → Verify notification appears → Open notification | P1 |
| Admin | Invite user → Change role → Verify permission enforcement | P2 |
| File Upload | Attach file → Verify preview → Delete attachment | P2 |

### 5.3 Example E2E Test

```typescript
import { test, expect } from '@playwright/test';
import { createOrgAndProject, createAuthenticatedSession } from './helpers';

test.describe('Ticket Lifecycle', () => {
  test('user creates, assigns, and closes a ticket', async ({ page }) => {
    const { orgSlug, projectKey } = await createOrgAndProject(page);

    // Create ticket
    await page.goto(`/${orgSlug}/${projectKey}`);
    await page.click('button:has-text("Create Ticket")');
    await page.fill('[name="title"]', 'E2E test ticket');
    await page.selectOption('[name="priority"]', 'high');
    await page.click('button:has-text("Create")');
    await expect(page.locator('text=E2E test ticket')).toBeVisible();

    // Change status
    await page.click('text=E2E test ticket');
    await page.selectOption('[data-testid="status-select"]', 'In Progress');
    await expect(page.locator('[data-testid="status-badge"]')).toHaveText('In Progress');

    // Add comment
    await page.fill('[data-testid="comment-editor"]', 'Working on this now');
    await page.click('button:has-text("Comment")');
    await expect(page.locator('text=Working on this now')).toBeVisible();
  });
});
```

---

## 6. Test Data Management

### 6.1 Factories (using `@faker-js/faker`)

Centralized factories for consistent test data generation:

```typescript
// test/factories/ticket.ts
import { faker } from '@faker-js/faker';
import type { Ticket } from '@prisma/client';

export const buildTicket = (overrides: Partial<Ticket> = {}): Ticket => ({
  id: `ticket_${faker.string.alphanumeric(8)}`,
  key: `PROJ-${faker.number.int({ min: 1, max: 9999 })}`,
  title: faker.lorem.sentence(),
  description: faker.lorem.paragraph(),
  status: 'OPEN',
  priority: 'MEDIUM',
  projectId: 'proj_1',
  reporterId: 'user_1',
  assigneeId: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});
```

### 6.2 Seeds

Database seed scripts for development and CI:

- `prisma/seed.ts` — Base seed (admin user, demo org, sample project)
- `prisma/seed-dev.ts` — Extended seed (50 tickets, 10 users, comments, activity)
- `prisma/seed-test.ts` — Minimal seed for test suites (single org, single project, test user)

### 6.3 Fixtures

Static test fixtures for files, images, and complex data:

```
test/fixtures/
  ├── users/           # Pre-authenticated session cookies
  ├── files/           # Sample upload files (image.png, document.pdf)
  ├── workflows/       # Workflow JSON for import tests
  └── responses/       # Mock API responses for offline testing
```

### 6.4 Mocking Strategy

| Layer | Tool | Scope |
|-------|------|-------|
| HTTP | MSW (Mock Service Worker) | API responses in component tests |
| Database | `jest.mock('@/server/db')` | Service unit tests |
| Auth | `createAuthenticatedUser()` helper | API integration tests |
| File Storage | `mockS3Upload()` | Upload handler tests |
| Email | `mockResend()` | Email notification tests |

---

## 7. CI/CD Integration

### GitHub Actions Workflow

```yaml
name: Test Suite

on:
  push:
    branches: [main]
  pull_request:

jobs:
  lint-typecheck:
    runs-on: ubuntu-latest
    steps:
      - run: pnpm lint && pnpm typecheck

  unit:
    runs-on: ubuntu-latest
    steps:
      - run: pnpm test:unit --coverage
      - uses: actions/upload-artifact@v4
        with:
          name: coverage-unit
          path: coverage/

  integration:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_DB: test
          POSTGRES_PASSWORD: test
    steps:
      - run: pnpm db:migrate && pnpm test:integration

  e2e:
    runs-on: ubuntu-latest
    steps:
      - run: pnpm build && pnpm test:e2e
      - uses: actions/upload-artifact@v4
        with:
          name: playwright-report
          path: playwright-report/

  visual:
    runs-on: ubuntu-latest
    steps:
      - run: pnpm percy:exec -- pnpm test:visual
```

### Test Execution Flow

1. **Pre-commit (Husky + lint-staged):** Lint + typecheck changed files only (< 30s)
2. **PR push (CI):** Lint → Typecheck → Unit tests → Build → Integration tests (~5min)
3. **PR merge to main (CI + CD):** Full suite + E2E + Visual regression (~15min)
4. **Nightly:** Full suite + Performance tests + Security scan (~45min)
5. **Pre-release:** Full suite + Load test + Penetration test (~2hr)

---

## 8. Coverage Targets

| Metric | Current | Target | Critical Paths |
|--------|---------|--------|----------------|
| Statements | 65% | 80% | 90% |
| Branches | 55% | 75% | 85% |
| Functions | 70% | 80% | 90% |
| Lines | 65% | 80% | 90% |

**Critical paths** (90%+ target):
- Authentication and session management
- Ticket CRUD and status transitions
- Workflow engine (transition rules, validation)
- Permission and role enforcement
- SLA calculation and breach detection
- Audit logging

---

## 9. Performance Testing

### 9.1 API Load Testing (k6)

Scenarios to test:

| Scenario | Target | Threshold |
|----------|--------|-----------|
| Ticket creation burst | 100 req/s | P95 < 500ms, error rate < 0.1% |
| Board view with 500 tickets | 50 concurrent users | P95 < 1s |
| Search query | 30 req/s | P95 < 300ms |
| Sprint report generation | 20 req/s | P95 < 2s |
| Bulk import (1000 tickets) | 1 request | Complete < 30s |

**Example k6 script:**
```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 50 },
    { duration: '1m', target: 100 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01'],
  },
};

export default function () {
  const res = http.post('https://staging.example.com/api/tickets', {
    title: 'Load test ticket',
    projectId: 'proj_1',
  }, { headers: { Authorization: 'Bearer token' } });
  check(res, { 'status 201': (r) => r.status === 201 });
  sleep(1);
}
```

### 9.2 Frontend Performance (Lighthouse CI)

- **Performance budget:** Total bundle < 500KB (gzip), LCP < 2.5s, TBT < 200ms, CLS < 0.1
- **Run on:** Main pages (dashboard, board, ticket detail, project settings)
- **Frequency:** On every PR (budget check) + nightly (full audit)

---

## 10. Security Testing

| Tool | Scope | Frequency |
|------|-------|-----------|
| OWASP ZAP | API scanning (SQLi, XSS, CSRF, IDOR) | Weekly |
| `pnpm audit` / Snyk | Dependency vulnerability scanning | On every install |
| Trivy | Container image scanning | On every build |
| TruffleHog | Secret scanning in git history | On every push |
| ESLint plugins | Security lint rules (`eslint-plugin-security`) | On every save |
| Manual pentest | Business logic flaws, auth bypasses | Pre-release |

### Security Test Cases

- JWT token tampering and expiration
- IDOR (Insecure Direct Object Reference) — user A cannot access user B's tickets
- Rate limiting on auth endpoints
- SQL injection via search and filter parameters
- XSS in rich text editor and comment rendering
- CSRF on state-changing endpoints
- File upload path traversal and malware
- SSRF in webhook and integration endpoints

---

## 11. Test Environment Setup

### 11.1 Local Development

```bash
# Start test database
docker compose up -d postgres_test

# Run all tests
pnpm test

# Run with coverage
pnpm test -- --coverage

# Run specific test file
pnpm test -- src/server/services/__tests__/ticket.test.ts

# Watch mode
pnpm test:watch
```

### 11.2 CI Environment

- **Database:** PostgreSQL 16 in GitHub Actions service container (or Neon ephemeral branch)
- **Cache:** `pnpm store` cached between runs
- **Secrets:** Test API keys in GitHub Actions secrets (S3 mock, email mock)
- **E2E:** Playwright browsers cached, `baseURL` points to preview deployment
- **Test isolation:** Each test file gets a fresh database transaction

### 11.3 Environment Variables

```bash
# Test configuration
DATABASE_URL="postgresql://test:test@localhost:5433/testdb"
NEXTAUTH_SECRET="test-secret-do-not-use-in-production"
NEXTAUTH_URL="http://localhost:3000"
REDIS_URL="redis://localhost:6380"
S3_ENDPOINT="http://localhost:9000"  # MinIO
S3_BUCKET="test-uploads"
RESEND_API_KEY="re_XXXXXXXXXX"
```

---

## 12. Testing Checklist for PRs

Before marking a PR as ready for review:

- [ ] Unit tests pass and coverage has not decreased
- [ ] Integration tests cover new API endpoints or modified flows
- [ ] E2E tests updated if user-facing behavior changed
- [ ] Visual regression snapshots reviewed and approved
- [ ] No new security vulnerabilities introduced (lint + audit)
- [ ] Test data factories updated for any new model fields
- [ ] No flaky tests — run the test suite 3 times locally

---

## 13. Tools & Dependencies

| Tool | Version | Purpose |
|------|---------|---------|
| Vitest | ^2.x | Frontend unit/integration tests |
| Jest | ^29.x | Backend unit tests |
| React Testing Library | ^16.x | Component integration tests |
| MSW | ^2.x | API mocking in component tests |
| Playwright | ^1.x | E2E tests |
| Percy / Chromatic | Latest | Visual regression |
| k6 | Latest | Performance/load testing |
| OWASP ZAP | Latest | Security scanning |
| Testcontainers | ^10.x | Database container management |
| Faker | ^9.x | Test data generation |
| supertest | ^7.x | API integration testing |

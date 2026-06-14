# Monitoring and Observability Strategy

## Overview

This document defines the monitoring and observability strategy for the Ticket Booking system. It covers error tracking, distributed tracing, structured logging, metrics, dashboards, alerting, uptime monitoring, and incident response.

---

## Sentry Setup

### Error Tracking

Sentry is used for real-time error tracking across both frontend and backend.

#### Frontend (Next.js)

```typescript
// sentry.client.config.ts
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NEXT_PUBLIC_APP_ENV,
  tracesSampleRate: 0.2,
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
  integrations: [Sentry.replayIntegration()],
});
```

```typescript
// sentry.server.config.ts
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.APP_ENV,
  tracesSampleRate: 0.2,
});
```

#### Backend (Node.js)

```typescript
import * as Sentry from "@sentry/node";
import { nodeProfilingIntegration } from "@sentry/profiling-node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.APP_ENV,
  integrations: [nodeProfilingIntegration()],
  tracesSampleRate: 0.1,
  profilesSampleRate: 0.1,
});
```

### Performance Monitoring

- **Frontend**: Web Vitals (LCP, FID, CLS, TTFB) tracked via Sentry Performance
- **Backend**: Transaction tracing for API endpoints, database queries, and external calls
- **Custom Instrumentation**: Business transactions (ticket creation, payment processing)

### Issue Management

- Errors grouped by fingerprint (message + stack trace)
- Assigned to team members via Sentry's issue assignment
- GitHub integration: create issues from Sentry errors
- Release tracking: errors linked to deployment versions

---

## OpenTelemetry Integration

### Architecture

```
Application → OpenTelemetry SDK → OTLP Exporter → OpenTelemetry Collector → Backends
                                                      ├── Jaeger (Traces)
                                                      ├── Prometheus (Metrics)
                                                      └── Loki (Logs)
```

### Setup

```typescript
import { NodeSDK } from "@opentelemetry/sdk-node";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { OTLPMetricExporter } from "@opentelemetry/exporter-metric-otlp-http";
import { HttpInstrumentation } from "@opentelemetry/instrumentation-http";
import { PrismaInstrumentation } from "@prisma/instrumentation";

const sdk = new NodeSDK({
  traceExporter: new OTLPTraceExporter({
    url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT,
  }),
  metricExporter: new OTLPMetricExporter({
    url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT,
  }),
  instrumentations: [
    new HttpInstrumentation(),
    new PrismaInstrumentation(),
  ],
  serviceName: "tickets-api",
});

sdk.start();
```

### Traces

- All HTTP requests traced with `traceparent` header propagation
- Database queries traced via Prisma instrumentation
- External API calls (Resend, Stripe, etc.) traced
- Background job processing traced (BullMQ)

### Metrics

- HTTP request duration (histogram)
- HTTP request count (counter)
- Database query duration (histogram)
- Active database connections (gauge)
- Queue size by job type (gauge)
- Memory and CPU usage (gauge)

---

## Structured Logging

### Format

All logs are output as JSON with consistent fields:

```json
{
  "timestamp": "2026-06-14T12:00:00.000Z",
  "level": "info",
  "message": "Ticket created successfully",
  "service": "tickets-api",
  "environment": "production",
  "correlationId": "abc-123-def-456",
  "userId": "user_abc123",
  "requestId": "req_xyz789",
  "duration": 145,
  "metadata": {
    "ticketId": "ticket_001",
    "eventId": "event_050"
  }
}
```

### Implementation (Pino)

```typescript
import pino from "pino";

const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  transport:
    process.env.NODE_ENV === "development"
      ? { target: "pino-pretty" }
      : undefined,
  serializers: {
    req: pino.stdSerializers.req,
    res: pino.stdSerializers.res,
    err: pino.stdSerializers.err,
  },
  redact: {
    paths: ["req.headers.authorization", "req.headers.cookie", "body.password"],
    censor: "[REDACTED]",
  },
});
```

### Log Levels

| Level | Usage |
|-------|-------|
| `trace` | Debugging only, high volume |
| `debug` | Development debugging |
| `info` | Normal operations (request start/end, ticket created) |
| `warn` | Unexpected but handled (rate limiting, retries) |
| `error` | Recoverable errors (DB timeout, payment failure) |
| `fatal` | Unrecoverable (process will exit) |

### Correlation IDs

- Generated per incoming request (UUID v4)
- Propagated via `x-request-id` header
- Forwarded to downstream services
- Included in all log entries, traces, and Sentry events

```typescript
app.use((req, res, next) => {
  const correlationId = req.headers["x-request-id"] || crypto.randomUUID();
  req.correlationId = correlationId;
  res.setHeader("x-request-id", correlationId);
  next();
});
```

---

## Key Metrics

### API Latency

| Metric | Target | Warning | Critical |
|--------|--------|---------|----------|
| P50 response time | < 200ms | > 500ms | > 1s |
| P95 response time | < 500ms | > 1s | > 2s |
| P99 response time | < 1s | > 2s | > 5s |

### Error Rates

| Metric | Target | Warning | Critical |
|--------|--------|---------|----------|
| HTTP 5xx rate | < 0.1% | > 0.5% | > 1% |
| HTTP 4xx rate | < 1% | > 2% | > 5% |
| Unhandled exceptions | 0 | > 0 | — |

### Database

| Metric | Target | Warning | Critical |
|--------|--------|---------|----------|
| Query latency (P95) | < 50ms | > 100ms | > 500ms |
| Connection pool usage | < 60% | > 80% | > 90% |
| Active connections | < 20 | > 30 | > 40 |

### Cache (Redis)

| Metric | Target | Warning | Critical |
|--------|--------|---------|----------|
| Hit rate | > 80% | < 70% | < 50% |
| Eviction rate | 0 | > 0 | — |
| Memory usage | < 60% | > 80% | > 90% |

### Business Metrics

| Metric | Description |
|--------|-------------|
| Tickets created per minute | Track spikes |
| Payment success rate | Should be > 98% |
| User signups per day | Growth tracking |
| Email delivery rate | Via Resend webhooks |

---

## Dashboard Setup

### Grafana Dashboard

Panels organized in rows:

**Row 1: Overview**
- API Requests per second (graph)
- P50/P95/P99 latency (graph)
- Error rate (graph)
- Uptime status (stat)

**Row 2: Database**
- Query duration (heatmap)
- Connection pool usage (gauge)
- Active queries (table)

**Row 3: Cache**
- Redis hit rate (gauge)
- Memory usage (gauge)
- Command rate (graph)

**Row 4: Business**
- Tickets created (stat)
- Revenue (stat)
- Active users (stat)
- Email sent count (stat)

**Row 5: Infrastructure**
- CPU / Memory (graph per pod)
- Node.js event loop lag (graph)
- GC pause duration (graph)

### Provisioning (Grafana Dashboard as Code)

```json
{
  "dashboard": {
    "title": "Tickets API - Production",
    "tags": ["tickets", "production"],
    "timezone": "browser",
    "panels": [
      {
        "title": "API Latency (P95)",
        "type": "graph",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[5m])) by (le))",
            "legendFormat": "P95"
          }
        ]
      }
    ]
  }
}
```

---

## Alerting Rules

### Alert Channels

| Channel | Priority | Use |
|---------|----------|-----|
| PagerDuty | P1/P2 | Production outages, critical errors |
| Slack (#alerts) | P3/P4 | Warnings, non-critical issues |
| Email | P5 | Daily digests, informational |

### Alert Rules (PagerDuty)

| Alert | Condition | Priority | Response Time |
|-------|-----------|----------|---------------|
| Production down | Health check fails for 5 min | P1 | 15 min |
| High error rate | 5xx > 1% for 5 min | P1 | 15 min |
| API latency high | P95 > 2s for 10 min | P2 | 30 min |
| Database connection pool full | Usage > 90% for 5 min | P2 | 30 min |
| High memory usage | > 90% for 10 min | P3 | 1 hour |
| Certificate expiring | < 14 days | P3 | 1 day |

### Alert Rules (Slack)

| Alert | Condition | Channel |
|-------|-----------|---------|
| Deploy started | Code push to main/staging | #deployments |
| Deploy completed | Deployment success | #deployments |
| Deploy failed | Deployment failure | #deployments |
| Dependabot PR opened | New dependency update | #dependencies |
| Budget threshold | Cost > 80% of monthly budget | #engineering |
| Preview ready | Vercel preview deployed | PR comments |

---

## Uptime Monitoring

### Health Check Endpoints

| Endpoint | Service | Interval |
|----------|---------|----------|
| `GET /api/health` | Backend | 1 min |
| `GET /api/health/db` | Database connectivity | 5 min |
| `GET /api/health/redis` | Redis connectivity | 5 min |
| `GET /api/health/storage` | R2/MinIO connectivity | 5 min |
| `GET /api/health/email` | Resend API test | 15 min |

### External Monitoring (Better Stack / Pingdom)

- Uptime monitoring from 3 global regions
- SSL certificate expiration checks (30-day warning)
- Response time tracking
- Status page: `status.example.com`

### Synthetic Monitoring (Checkly)

```typescript
import { BrowserCheck } from "checkly";

new BrowserCheck("login-flow", {
  name: "Login Flow",
  code: `
    const browser = await chromium.launch();
    const page = await browser.newPage();
    await page.goto('https://example.com/login');
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', process.env.TEST_PASSWORD);
    await page.click('button[type="submit"]');
    await page.waitForURL('https://example.com/dashboard');
    await browser.close();
  `,
  locations: ["us-east-1", "eu-west-1", "ap-southeast-1"],
  frequency: 10, // every 10 minutes
});
```

---

## Application Performance Monitoring (APM)

### Sentry Profiling

- CPU profiling for backend (sampled at 10%)
- Transaction tracing for all API routes (sampled at 20%)
- Database query spans with Prisma instrumentation

### Prisma Query Monitoring

```typescript
const prisma = new PrismaClient({
  log: [
    { emit: "event", level: "query" },
    { emit: "stdout", level: "info" },
    { emit: "stdout", level: "warn" },
    { emit: "stdout", level: "error" },
  ],
});

prisma.$on("query", (e) => {
  metrics.histogram("prisma_query_duration", e.duration, {
    model: e.query.split(" ")[0]?.toLowerCase(),
  });
});
```

### Event Loop Monitoring

```typescript
import * as perfHooks from "perf_hooks";

const observer = new perfHooks.PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    metrics.gauge("event_loop_lag", entry.duration);
  }
});

observer.observe({ entryTypes: ["function"], buffered: false });
```

---

## Log Aggregation

### Primary: Better Stack (formerly Logtail)

- JSON log ingestion via HTTP/HTTPS
- 30-day log retention (production)
- 7-day log retention (staging)
- Real-time log tailing for debugging

### Alternative: Grafana Loki

For self-hosted log aggregation:

```yaml
# promtail.yaml
scrape_configs:
  - job_name: tickets-api
    static_configs:
      - targets: [localhost]
        labels:
          job: tickets-api
          __path__: /var/log/tickets/*.log
```

### Search and Filtering

Common log queries in Better Stack:

```
level:error                        # All errors
service:tickets-api AND level:warn  # Backend warnings
correlationId:abc-123              # Trace specific request
environment:production AND level:error  # Production errors only
```

---

## Incident Response Process

### Severity Levels

| Severity | Definition | Example |
|----------|------------|---------|
| SEV-1 | Complete service outage | Site down, all users affected |
| SEV-2 | Major feature degraded | Ticket purchase failing |
| SEV-3 | Minor feature degraded | Search slow, non-critical |
| SEV-4 | Cosmetic / non-functional | UI typo, low-priority bug |

### Response Workflow

```
1. DETECT — Alert triggers (Sentry / Grafana / Uptime monitor)
2. ACKNOWLEDGE — Engineer acknowledges alert in PagerDuty (5 min SLA)
3. TRIAGE — Determine severity and affected scope (10 min)
4. INVESTIGATE — Check dashboards, logs, traces (15 min)
5. MITIGATE — Apply hotfix, rollback, or feature flag (30 min)
6. RESOLVE — Verify fix, update status page (15 min)
7. POSTMORTEM — Document root cause within 48 hours
```

### Postmortem Template

```markdown
## Incident Report: {TITLE}

- **Date**: YYYY-MM-DD
- **Duration**: X hours Y minutes
- **Severity**: SEV-{1-4}
- **Impact**: {number} users affected, {description}
- **Root Cause**: {summary}
- **Resolution**: {what was done}
- **Prevention**: {action items}
```

### Communication

- **#incidents** Slack channel for real-time coordination
- Status page updated for SEV-1 and SEV-2
- Customer-facing communication for prolonged outages (> 30 min)
- Postmortem shared in #engineering within 48 hours

---

## SLA Monitoring (Support Module)

### Support Ticket SLAs

| Priority | First Response | Resolution | Escalation |
|----------|---------------|------------|------------|
| Urgent | 15 min | 4 hours | After 1 hour |
| High | 1 hour | 8 hours | After 4 hours |
| Normal | 4 hours | 24 hours | After 12 hours |
| Low | 24 hours | 72 hours | After 48 hours |

### Monitoring

- Grafana dashboard panel: SLA breach rate by priority
- Alert when > 5% of tickets breach SLA in a hour
- Weekly report on SLA adherence sent to #support

### Metrics

| Metric | Target |
|--------|--------|
| SLA adherence | > 95% |
| First response within SLA | > 98% |
| Resolution within SLA | > 95% |
| CSAT score | > 4.5 / 5 |

---

## Tools Summary

| Tool | Purpose | Cost |
|------|---------|------|
| Sentry | Error tracking, APM, profiling | Free tier / Team ($26/mo) |
| Grafana | Metrics dashboards | Free (self-hosted) / Grafana Cloud free tier |
| Better Stack | Log aggregation, uptime monitoring | Free tier (20 GB/mo) |
| PagerDuty | Incident alerting and on-call | Free tier (5 users) |
| Checkly | Synthetic monitoring, browser checks | Free tier (50k checks/mo) |
| Prometheus | Metrics collection (self-hosted) | Free |
| OpenTelemetry | Distributed tracing | Free |

---

## Implementation Roadmap

### Phase 1 (Week 1)
- [ ] Sentry integration (frontend + backend)
- [ ] Structured logging with Pino
- [ ] Health check endpoints

### Phase 2 (Week 2)
- [ ] OpenTelemetry setup
- [ ] Grafana dashboard creation
- [ ] Basic alerting rules (PagerDuty)

### Phase 3 (Week 3)
- [ ] Log aggregation (Better Stack)
- [ ] SLA monitoring for support module
- [ ] Incident response documentation

### Phase 4 (Ongoing)
- [ ] Synthetic monitoring (Checkly)
- [ ] Performance baseline and optimization
- [ ] Postmortem process refinement

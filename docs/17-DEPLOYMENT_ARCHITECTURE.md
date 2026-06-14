# Deployment Architecture

## Overview

This document details the deployment architecture for the Ticket Booking system, covering frontend hosting on Vercel, backend deployment via containerized services, database with Neon PostgreSQL, Redis caching via Upstash, object storage, email services, DNS, and Infrastructure as Code.

---

## Frontend: Vercel Deployment

### Configuration

- Framework preset: Next.js
- Build command: `npm run build`
- Output directory: `.next`
- Install command: `npm ci`
- Node.js version: 20.x
- Root directory: `frontend/` (monorepo)

### Environment Variables

Managed via Vercel Project Dashboard / CLI. Sourced from:

| Variable | Source | Environments |
|----------|--------|-------------|
| `NEXT_PUBLIC_API_URL` | Vercel Env | All |
| `NEXT_PUBLIC_SENTRY_DSN` | Vercel Env | All |
| `DATABASE_URL` | Neon | Preview only (server-side) |
| `RESEND_API_KEY` | Vercel Env | Production only |

### Domains

| Environment | Domain |
|-------------|--------|
| Production | `example.com` |
| Staging | `staging.example.com` |
| Preview | `pr-{number}.project.vercel.app` |

### Vercel Configuration (`vercel.json`)

```json
{
  "framework": "nextjs",
  "regions": ["iad1"],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
      ]
    }
  ],
  "redirects": [
    { "source": "/api/(.*)", "destination": "https://api.example.com/$1", "permanent": false }
  ]
}
```

---

## Backend: Railway / Fly.io

### Primary Choice: Railway

Railway is chosen for its simplicity, built-in Docker support, and easy scaling.

### Dockerfile

```dockerfile
FROM node:20-alpine AS base
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM base AS build
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 appuser
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY --from=base /app/node_modules ./node_modules
USER appuser
EXPOSE 3001
ENV NODE_ENV=production
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3001/api/health || exit 1
CMD ["node", "dist/main.js"]
```

### Health Checks

Railway health check endpoint: `GET /api/health`

Response:
```json
{
  "status": "ok",
  "timestamp": "2026-06-14T12:00:00Z",
  "uptime": 3600,
  "version": "1.0.0",
  "checks": {
    "database": "connected",
    "redis": "connected",
    "storage": "connected"
  }
}
```

### Scaling

- **Horizontal**: Railway supports multiple replicas (2-4 for production)
- **Vertical**: CPU/memory scaling via Railway dashboard
- **Auto-scaling**: Based on CPU utilization (>70% triggers new replica)
- **Sleep**: Preview deployments sleep after 15 min of inactivity (Railway feature)

### Alternative: Fly.io

If Railway does not meet requirements:

```toml
# fly.toml
app = "tickets-api"

[build]
  dockerfile = "Dockerfile"

[http_service]
  internal_port = 3001
  force_https = true
  auto_stop_machines = false
  auto_start_machines = true
  min_machines_running = 2

[[services]]
  port = 443
  protocol = "tcp"
  [services.concurrency]
    type = "connections"
    hard_limit = 100
    soft_limit = 50
```

---

## Database: Neon PostgreSQL

### Connection

- Serverless PostgreSQL with built-in connection pooling
- Connection string format: `postgres://user:pass@ep-{project}.us-east-1.aws.neon.tech/neondb?sslmode=require`

### Connection Pooling (PgBouncer)

Neon provides PgBouncer-compatible pooled connections:

| Pool Mode | Use Case | Connection String |
|-----------|----------|-------------------|
| Transaction | Serverless / HTTP | `ep-{project}.pooler.us-east-1.aws.neon.tech` |
| Session | Long-running / workers | `ep-{project}.us-east-1.aws.neon.tech` |

### Branching for Preview

Each preview deployment gets an isolated database branch via Neon API:

```bash
curl -X POST https://console.neon.tech/api/v2/projects/{project_id}/branches \
  -H "Authorization: Bearer $NEON_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "branch": {
      "parent_id": "main",
      "name": "pr-{number}"
    }
  }'
```

- Auto-created on PR open
- Auto-deleted on PR merge/close
- Schema migrations run on branch creation

### Point-in-Time Recovery

- 7-day retention for production
- 1-day retention for staging
- No retention for preview branches

---

## Redis: Upstash

### Configuration

- Global replication enabled (multi-region reads)
- TLS required for all connections
- Max memory policy: `allkeys-lru`

### Connection

```env
UPSTASH_REDIS_REST_URL=https://{endpoint}.upstash.io
UPSTASH_REDIS_REST_TOKEN={token}
```

Alternatively, for ioredis:

```env
REDIS_URL=rediss://default:{token}@{endpoint}.upstash.io:6379
```

### Usage

| Purpose | Key Pattern | TTL |
|---------|-------------|-----|
| Session Store | `session:{userId}` | 24h |
| Rate Limiting | `ratelimit:{ip}:{endpoint}` | 1m |
| Cache (API) | `cache:{entity}:{id}` | 5m |
| Job Queue | BullMQ queue keys | Varies |
| Webhook Idempotency | `webhook:{idempotencyKey}` | 24h |

---

## Object Storage: Cloudflare R2

### Bucket Setup

```bash
# Using wrangler CLI
wrangler r2 bucket create tickets-uploads
wrangler r2 bucket create tickets-avatars
wrangler r2 bucket create tickets-backups
```

### CORS Configuration

```json
{
  "corsRules": [
    {
      "allowedOrigins": ["https://example.com", "https://*.vercel.app"],
      "allowedMethods": ["GET", "PUT", "POST", "DELETE"],
      "allowedHeaders": ["*"],
      "exposeHeaders": ["etag"],
      "maxAgeSeconds": 3600
    }
  ]
}
```

### Access Keys

Managed via Cloudflare Dashboard or API:

```env
R2_ACCESS_KEY_ID={access_key_id}
R2_SECRET_ACCESS_KEY={secret_access_key}
R2_ENDPOINT=https://{account_id}.r2.cloudflarestorage.com
R2_PUBLIC_URL=https://pub-{hash}.r2.dev
R2_REGION=auto
```

### Alternative: MinIO (Self-hosted)

If self-hosting object storage:

```env
MINIO_ENDPOINT=minio.example.com
MINIO_ACCESS_KEY={access_key}
MINIO_SECRET_KEY={secret_key}
MINIO_USE_SSL=true
MINIO_BUCKET=tickets
```

---

## Email: Resend

### Configuration

```env
RESEND_API_KEY=re_{api_key}
RESEND_FROM=notifications@example.com
RESEND_REPLY_TO=support@example.com
```

### Templates

- Transactional emails sent via Resend React Email templates
- Domain verified: `example.com`
- DKIM, SPF, DMARC configured via Resend DNS records

### Usage

```typescript
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

await resend.emails.send({
  from: "Ticket System <notifications@example.com>",
  to: ["user@example.com"],
  subject: "Your ticket confirmation",
  react: <TicketConfirmation ticket={ticket} />,
});
```

---

## DNS and Custom Domain

### DNS Provider

Cloudflare DNS (for production) — provides DDoS protection, SSL, and caching.

### DNS Records

| Type | Name | Value | Proxy |
|------|------|-------|-------|
| CNAME | `@` | `cname.vercel-dns.com` | Proxied |
| CNAME | `www` | `cname.vercel-dns.com` | Proxied |
| CNAME | `api` | `railway.app` | Proxied |
| CNAME | `staging` | `cname.vercel-dns.com` | Proxied |
| CNAME | `api-staging` | `railway.app` | Proxied |
| TXT | `@` | `v=spf1 include:resend.com ~all` | — |
| CNAME | `resend._domainkey` | `resend.com` | — |

### Subdomain Strategy

```
example.com          → Vercel (Frontend)
api.example.com      → Railway (Backend)
staging.example.com  → Vercel (Staging Frontend)
api-staging.example.com → Railway (Staging Backend)
admin.example.com    → Vercel (Admin Panel)
```

---

## HTTPS/SSL

- **Vercel**: Automatic SSL via Let's Encrypt (managed)
- **Railway**: Automatic SSL via Railway edge (managed)
- **Cloudflare**: SSL/TLS set to Full (Strict) — end-to-end encryption
- **Custom Domains**: All custom domains proxied through Cloudflare for SSL termination

---

## Deployment Scripts

### GitHub Actions (see 16-CICD_PIPELINE.md)

### Manual Deploy Commands

```bash
# Frontend — Vercel
vercel --prod

# Backend — Railway
railway up --service tickets-api

# Database migrations
npx prisma migrate deploy

# Seed data (staging only)
npx prisma db seed
```

### Pre-deploy Checklist

1. Run full CI locally: `npm run ci`
2. Verify database migrations are backward-compatible
3. Check environment variables are set in target environment
4. Review changelog and version bump
5. Notify team in #deployments

### Post-deploy Checklist

1. Verify health endpoint returns 200
2. Run smoke tests: `npm run test:smoke`
3. Check Sentry for new errors
4. Verify critical user flows (login, ticket purchase)
5. Monitor API latency in Grafana

---

## Infrastructure as Code

### Approach

Production infrastructure managed via Pulumi (TypeScript) — chosen for native TypeScript support and state management.

### Resources Managed

```typescript
import * as neon from "@pulumi/neon";
import * as upstash from "@pulumi/upstash";
import * as cloudflare from "@pulumi/cloudflare";

const project = new neon.Project("tickets", {
  name: "tickets-prod",
  regionId: "aws-us-east-1",
});

const database = new neon.Database("tickets-db", {
  projectId: project.id,
  name: "tickets",
});

const redis = new upstash.RedisDatabase("tickets-redis", {
  databaseName: "tickets-prod",
  region: "us-east-1",
  tls: true,
});

const record = new cloudflare.Record("api-record", {
  zoneId: cloudflareZone.id,
  name: "api",
  type: "CNAME",
  value: "railway.app",
  proxied: true,
});
```

### State Management

- Pulumi state stored in Pulumi Cloud (free tier)
- Staging and Production stacks separated
- Sensitive outputs encrypted at rest

### DRY Run

```bash
pulumi preview    # Preview changes
pulumi up         # Apply changes
pulumi destroy    # Tear down (non-production only)
```

### Alternative: Terraform

If team preference is Terraform:

```hcl
resource "neon_project" "tickets" {
  name      = "tickets-prod"
  region_id = "aws-us-east-1"
}

resource "cloudflare_record" "api" {
  zone_id = var.cloudflare_zone_id
  name    = "api"
  type    = "CNAME"
  value   = "railway.app"
  proxied = true
}
```

### Infrastructure Directory Structure

```
infra/
├── pulumi/
│   ├── index.ts
│   ├── Pulumi.yaml
│   ├── Pulumi.prod.yaml
│   └── Pulumi.staging.yaml
├── terraform/
│   ├── main.tf
│   ├── variables.tf
│   └── outputs.tf
└── scripts/
    ├── setup-db.sh
    ├── seed-data.sh
    └── rotate-keys.sh
```

---

## Cost Optimization

| Service | Plan | Monthly Est. |
|---------|------|-------------|
| Vercel | Pro | $20 |
| Railway | Pro | $25 |
| Neon | Scale | $25 |
| Upstash | Pay-as-you-go | $5 |
| Cloudflare R2 | Pay-as-you-go | $2 |
| Resend | Free (100 emails/day) | $0 |
| Pulumi | Free | $0 |
| **Total** | | **~$77** |

---

## Disaster Recovery

### RTO / RPO

| Tier | RTO | RPO |
|------|-----|-----|
| Production | 1 hour | 5 minutes |
| Staging | 4 hours | 1 hour |
| Preview | Not required | Not required |

### Recovery Plan

1. Database: Restore from Neon PITR to new branch
2. Backend: Re-deploy previous Docker image
3. Frontend: Vercel Instant Rollback
4. DNS: Update Cloudflare records if needed
5. Verify: Run smoke tests and monitoring checks

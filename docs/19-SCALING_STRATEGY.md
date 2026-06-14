# Scaling Strategy

## 1. Horizontal vs Vertical Scaling

| Aspect | Vertical Scaling (Scale Up) | Horizontal Scaling (Scale Out) |
|--------|----------------------------|-------------------------------|
| Approach | Add more CPU/RAM to existing instances | Add more instances behind a load balancer |
| Downtime | Requires downtime for hardware upgrades | Zero-downtime, instances added/removed on demand |
| Ceiling | Limited by physical machine capacity | Virtually unlimited |
| Cost | Expensive at high end (diminishing returns) | Cost-effective, commodity hardware |
| Complexity | Low | High (requires distributed system patterns) |
| Failure domain | Single point of failure | Built-in redundancy |

**Strategy**: Default to horizontal scaling for all stateless services. Use vertical scaling selectively for stateful services (e.g., database primary node) where horizontal scaling adds unacceptable complexity.

---

## 2. Database Scaling

### 2.1 Read Replicas

Deploy PostgreSQL read replicas to offload read traffic from the primary writer node.

**Architecture**:
- **Primary (Writer)**: Handles all INSERT/UPDATE/DELETE operations
- **Replicas (Readers)**: 2–3 replicas initially, auto-scaled based on read query latency
- **Replication**: Streaming replication (synchronous for critical data, asynchronous for acceptable staleness)

**Application-level routing**:
```
Prisma Client
  ├── PRIMARY_URL → Primary (writes)
  └── REPLICA_URLS → Read replicas (reads, round-robin)
```

**Implementation**:
- Configure Prisma to split read/write queries using `@prisma/extension-read-replicas`
- Use read replicas for: ticket listing, search queries, report generation, analytics
- Route all transactional writes to primary

### 2.2 Connection Pooling (PgBouncer)

PgBouncer sits between the application and PostgreSQL to manage connection limits.

**Configuration**:
```
[pgbouncer]
pool_mode = transaction
max_client_conn = 500
default_pool_size = 25
reserve_pool_size = 10
reserve_pool_timeout = 3.0
server_idle_timeout = 600
```

**Pool modes**:
- **Session pooling**: Connection held for entire session — high memory usage
- **Transaction pooling** (recommended): Connection released after each transaction — best for serverless/stateless
- **Statement pooling**: Connection released after each statement — risky with prepared statements

**Deployment**:
- Run PgBouncer as a sidecar container alongside each application pod, or as a dedicated deployment
- Use `transaction` mode for serverless and containerized environments
- Configure health checks to restart pool on saturation

### 2.3 Sharding Strategy

Sharding becomes necessary beyond ~5 TB data or when write throughput exceeds a single node's capacity.

**Sharding key**: `organization_id` (tenant-based sharding)

**Approach**: Application-level sharding via a routing layer.

```
client request
  → API Gateway
    → Shard Router (maps org_id → shard)
      → Shard 1 (orgs 1–1000)
      → Shard 2 (orgs 1001–2000)
      → Shard N
```

**Shard mapping**:
- Maintain a lightweight `shard_map` table in a metadata database
- Cache mapping in Redis (TTL: 5 minutes)
- Use consistent hashing to minimize rebalancing on shard add/remove

**When to shard**:
1. Database size exceeds 2 TB
2. Write throughput exceeds 10,000 writes/second
3. Read replica lag consistently exceeds 5 seconds
4. Query performance degrades despite indexing and optimization

**Migration plan**:
1. Identify sharding key and verify distribution uniformity
2. Set up shard databases with identical schema
3. Implement dual-write (old + new) during transition
4. Backfill historical data in batches
5. Flip reads to new sharded layout
6. Deprecate monolithic database

---

## 3. Caching Strategy

### 3.1 Redis Caching Layers

| Cache Type | Key Pattern | TTL | Size Estimate | Purpose |
|------------|-------------|-----|-------------|---------|
| Session cache | `session:{sid}` | 24h | ~2KB per session | User authentication state |
| Query cache | `query:{hash}:{params}` | 60s | Varies | Repeated identical query results |
| Page cache | `page:{path}:{locale}` | 300s | ~50KB per page | Rendered HTML fragments |
| Rate limit counter | `ratelimit:{ip}:{endpoint}` | 60s | ~50 bytes | Rate limiting counters |
| Job locks | `lock:{jobId}` | 30s (with auto-extend) | ~50 bytes | Distributed job coordination |

### 3.2 Session Caching

- Store session data in Redis (not in the database)
- Session identifier stored in HTTP-only, Secure, SameSite cookies
- On each request: decode JWT → extract session ID → fetch from Redis → hydrate user context
- Fallback to database if Redis is unavailable (graceful degradation)

### 3.3 Query Caching

- Cache layer between Prisma and PostgreSQL
- Cache key = hash of (query SQL + bind parameters)
- Automatic invalidation on table mutations (tracked via Redis pub/sub)
- Use write-through pattern: update cache on write, not just invalidate

### 3.4 Page Caching

- Cache full rendered pages for anonymous/public endpoints
- Cache fragments for authenticated pages (header, sidebar, ticket list)
- Implement with Next.js Incremental Static Regeneration (ISR) + Redis
- Edge caching via CDN (Vercel Edge Network) for static pages

---

## 4. CDN for Static Assets (Vercel Edge Network)

- **Static assets** (JS bundles, CSS, images, fonts): Served via Vercel Edge Network
- **Cache-Control**: Immutable, max-age=1 year with content hashing in filenames
- **Dynamic content**: Edge-cached with short TTL (60s) and `stale-while-revalidate`
- **Image optimization**: Vercel's built-in image optimization with WebP/AVIF conversion
- **Purge strategy**: On every deployment, Vercel automatically invalidates changed assets

---

## 5. Backend Scaling

### 5.1 Stateless Design

All application instances must be stateless:
- No local filesystem state (use S3-compatible object storage)
- No in-memory sessions (use Redis)
- No affinity to a specific instance (use distributes queues)
- Configuration injected via environment variables or a config service

### 5.2 Horizontal Pod Autoscaling (HPA)

**Kubernetes HPA Configuration**:

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api-server
spec:
  minReplicas: 2
  maxReplicas: 50
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
  - type: Pods
    pods:
      metric:
        name: http_requests_per_second
      target:
        type: AverageValue
        averageValue: 500
```

**Scaling triggers**:
- CPU utilization > 70%
- Memory utilization > 80%
- Requests per second > 500 per pod
- Queue depth > 1,000 (predictive scaling)

**Cooldown**:
- Scale up: 30s cooldown (fast response to traffic spikes)
- Scale down: 5 min cooldown (avoid thrashing)

---

## 6. Queue-Based Load Leveling with BullMQ

Use BullMQ (backed by Redis) to decouple request processing from background work.

**Architecture**:

```
Request → API Server → BullMQ Producer → Redis → BullMQ Worker → Processor
                                              │
                                              └→ Failure Queue → DLQ
```

**Job Queues**:

| Queue | Consumers | Priority | Retries | Description |
|-------|-----------|----------|---------|-------------|
| `email` | 2 | Low | 3 | Send transactional emails |
| `notification` | 3 | Medium | 3 | Push/webhook notifications |
| `report-generation` | 1 | Low | 2 | Heavy analytics reports |
| `import-processing` | 2 | Low | 1 | CSV/API bulk imports |
| `search-index` | 2 | Medium | 3 | Update search indexes |
| `webhook-delivery` | 3 | High | 5 | Outgoing webhooks |

**Load leveling**:
- Producers submit jobs without waiting for processing
- Workers consume at their own pace
- Backpressure: when queue exceeds threshold (10,000 jobs), return 429 to producers
- Job rate limiting per queue to protect downstream services

**Failure handling**:
- Dead Letter Queue (DLQ) after max retries
- Exponential backoff with jitter
- Alerting when DLQ grows beyond threshold

---

## 7. Search Scaling: PostgreSQL FTS → OpenSearch Migration

### Phase 1: PostgreSQL Full-Text Search (MVP)
- Built-in `tsvector`/`tsquery` for basic search
- Suitable up to ~500K documents
- No additional infrastructure required

### Phase 2: OpenSearch Migration (Growth)

**When to migrate**:
- Document count exceeds 1 million
- Query latency exceeds 500ms consistently
- Need for advanced relevance scoring (BM25, semantic search)
- Faceted search, aggregations, and analytics required

**Migration plan**:
1. Deploy OpenSearch cluster (3 nodes minimum, with 2 replicas)
2. Implement dual indexing: write to both PostgreSQL and OpenSearch
3. Backfill existing documents via batch jobs
4. Compare search result quality between systems
5. Switch frontend search queries to OpenSearch (feature-flagged)
6. Monitor and tune OpenSearch (index settings, shard count, refresh interval)
7. Add PostgreSQL FTS as fallback

**Index architecture**:

```
tickets_index
  ├── Shards: 3 (per data node)
  ├── Replicas: 2
  ├── Refresh interval: 5s (bulk indexing), 30s (incremental)
  ├── Analyzer: custom (standard + synonym + nGram for partial match)
  └── Mappings:
      ├── title (text, boosted 3x)
      ├── description (text)
      ├── comments (text, nested)
      ├── status (keyword)
      ├── priority (keyword)
      ├── assignee_id (keyword)
      └── created_at (date)
```

---

## 8. Microservices Transition Plan

### When to Split the Monolith

**Traffic thresholds** (any triggers the decision):
- > 50 active developers on the codebase
- > 5 million monthly active users
- > 200 database tables
- Deployment pipeline exceeds 30 minutes
- Team ownership conflicts arise frequently

**Extraction order** (by benefit-to-cost ratio):

1. **Notification service** — low coupling, high churn
2. **Search service** — separate scaling requirements
3. **Report generation** — CPU-intensive, can be isolated
4. **File/attachment service** — separate storage concerns
5. **Authentication service** — critical path, needs independent scaling
6. **Ticket management** — core domain, last to extract

**Pattern**: Strangler Fig pattern — incrementally extract functionality while routing traffic.

```
Monolith → Router → Monolith (old)
                      │
                      └→ New Service (new)
```

**Communication**: Start with synchronous HTTP (simple), migrate to gRPC (performance), then event-driven with Kafka (decoupling).

---

## 9. Rate Limiting and Throttling

**Strategy**: Token Bucket algorithm, implemented at multiple layers.

### Layer 1: Global (API Gateway)
```yaml
rate_limits:
  anonymous:
    requests_per_window: 100
    window_seconds: 60
  authenticated:
    requests_per_window: 1000
    window_seconds: 60
  premium:
    requests_per_window: 5000
    window_seconds: 60
```

### Layer 2: Per-Endpoint
| Endpoint | Limit | Window | Burst |
|----------|-------|--------|-------|
| `GET /api/tickets` | 100 | 10s | 150 |
| `POST /api/tickets` | 30 | 60s | 50 |
| `POST /api/auth/login` | 5 | 60s | 10 |
| `GET /api/search` | 60 | 60s | 100 |

### Layer 3: Per-User/Per-IP

- Authenticated users: limited by `user_id` (stored in Redis)
- Anonymous: limited by IP
- Response: `429 Too Many Requests` with `Retry-After` header
- Headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`

**Implementation**:
- Server-side: Redis-backed rate limiter middleware
- Notify users approaching limits via response headers
- Graduated enforcement: warn → soft block → hard block

---

## 10. Database Indexing Strategy

### Index Priority Matrix

| Table | Column(s) | Index Type | Justification |
|-------|-----------|------------|---------------|
| `tickets` | `organization_id, status` | B-tree composite | Primary listing query filter |
| `tickets` | `assignee_id, status` | B-tree composite | "My tickets" view |
| `tickets` | `created_at` | B-tree (desc) | Recent tickets listing |
| `tickets` | `(LOWER(title))` | Expression index | Case-insensitive search |
| `tickets` | `title, description` | GIN (tsvector) | Full-text search |
| `tickets` | `organization_id, priority, created_at` | B-tree composite | Priority-sorted org view |
| `users` | `email` | Unique B-tree | Login/lookup |
| `users` | `organization_id` | B-tree | Org member listing |
| `comments` | `ticket_id, created_at` | B-tree composite | Thread view ordering |
| `audit_logs` | `resource_type, resource_id` | B-tree | Entity history lookup |
| `audit_logs` | `created_at` | B-tree (desc) | Time-based audit queries |

### Indexing Guidelines

- **Selectivity first**: Index columns with high cardinality before low cardinality
- **Covering indexes**: Include all columns needed by frequent queries to avoid table scans
- **Partial indexes**: `WHERE status = 'open'` for active tickets
- **Monitoring**: Use `pg_stat_user_indexes` to track unused indexes
- **Maintenance**: Reindex during low-traffic windows, or use `CONCURRENTLY`
- **Limit per table**: Keep under 10 indexes per table to avoid write amplification

---

## 11. Query Optimization Techniques

### 11.1 N+1 Query Problem

**Problem**: Loading a list of entities and then loading related entities one-by-one.

**Detection**:
- Enable Prisma query logging in development
- Monitor `statement_timeout` logs
- Track number of queries per request

**Prevention**:
- Always use Prisma `include` or `select` for relations
- Use Prisma's `RelationLoadStrategy` (JOIN vs IN)
- Batch loading via DataLoader pattern for custom queries

**Example:**
```typescript
// Bad (N+1) — 1 query for tickets + N queries for assignees
const tickets = await prisma.ticket.findMany();
for (const ticket of tickets) {
  const assignee = await prisma.user.findUnique({ where: { id: ticket.assigneeId } });
}

// Good (2 queries) — batch loading
const tickets = await prisma.ticket.findMany({ include: { assignee: true } });
```

### 11.2 Eager Loading

- Load all needed relations in a single query
- Use Prisma `include` deeply but judiciously (avoid cartesian explosions)
- Break large queries into batched chunks

### 11.3 Pagination

- Use cursor-based pagination (keyset pagination) over offset-based
- Cursor-based: stable under data changes, faster on large datasets
- `LIMIT/OFFSET` acceptable only for small datasets (< 10K rows)

```sql
-- Cursor-based: efficient, stable
SELECT * FROM tickets
WHERE created_at < :cursor
ORDER BY created_at DESC
LIMIT 20;
```

### 11.4 Other Techniques

- **SELECT only needed columns**: Avoid `SELECT *` in production queries
- **Use materialized views**: For expensive aggregation queries (refresh periodically)
- **Batch inserts**: Use `createMany()` instead of looping `create()`
- **Raw SQL for complex queries**: Bypass ORM overhead for reporting queries
- **EXPLAIN ANALYZE**: Mandatory before deploying any new query to production

---

## 12. Connection Pooling Configuration

### Prisma Connection Pool

```typescript
import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
  // Pool configuration via connection string
});

// Connection string: postgresql://user:pass@host:5432/db?pool_timeout=10&connection_limit=20
```

**Recommended settings by environment**:

| Setting | Development | Staging | Production |
|---------|-------------|---------|------------|
| `connection_limit` | 5 | 20 | 50–100 |
| `pool_timeout` | 30s | 15s | 10s |
| `statement_timeout` | 30s | 15s | 10s |
| `idle_in_transaction_session_timeout` | 60s | 30s | 30s |
| `PgBouncer pool_size` | 10 | 50 | 100 |

**Connection pool per service**:
- Each service instance maintains its own connection pool
- Total connections = (connection_limit per instance) × (max instances)
- Ensure PostgreSQL `max_connections` accommodates total pool size

---

## 13. Caching Invalidation Strategies

| Strategy | Description | Use Case |
|----------|-------------|----------|
| TTL-based | Cache expires after fixed duration | Page cache, query cache |
| Write-through | Update cache on every write | Session cache |
| Write-behind | Async cache update after write | Analytics, trending data |
| Event-driven | Invalidate on data mutation events | Search index, related queries |
| Stale-while-revalidate | Serve stale + refresh in background | API responses, pages |

**Cache invalidation events**:
```
Ticket Created  → Invalidate: org ticket list, status counts
Ticket Updated  → Invalidate: single ticket, org ticket list
Ticket Deleted  → Invalidate: single ticket, org ticket list
Comment Added   → Invalidate: ticket comment thread
User Updated    → Invalidate: user profile, assigned tickets cache
```

**Tag-based invalidation**:
```typescript
// Set cache with tags
await redis.set(key, value);
await redis.sadd(`tag:ticket:${ticketId}`, key);
await redis.sadd(`tag:org:${orgId}`, key);

// Invalidate by tag
const keys = await redis.smembers(`tag:ticket:${ticketId}`);
await redis.del(...keys);
```

---

## 14. Multi-Region Deployment Considerations

### 14.1 Active-Passive (Primary-Failover)

- **Primary region**: us-east-1 (full deployment)
- **Passive region**: eu-west-1 (standby, read-only)
- DNS failover via Route53 health checks
- Database replication: cross-region streaming replication
- Cache (Redis): Active in primary, failover-only in secondary
- RPO: < 1 second (synchronous), RTO: < 5 minutes

### 14.2 Active-Active (Multi-Primary)

For global low-latency:
- Deploy in 3+ regions (us-east-1, eu-west-1, ap-southeast-1)
- Each region has its own PostgreSQL primary + replicas
- Cross-region replication via logical replication (bidirectional)
- CRDT-based conflict resolution or last-writer-wins
- Geo-routed DNS: users directed to nearest region
- Global Redis: write to local, replicate asynchronously

### 14.3 Data Sovereignty

- Data residency controls: store data only in approved regions
- Tenant-level region assignment
- Compliance: GDPR (EU), SOC2 (US), data localization laws

### 14.4 Consistency Considerations

- Accept eventual consistency between regions for non-critical reads
- Strong consistency required for: payments, authentication, ticket assignments
- Use read-after-write consistency via "write region" affinity (stickiness)

---

## 15. Cost Optimization at Scale

### 15.1 Compute

- **Reserved instances**: Commit to 1–3 year terms for baseline capacity (up to 60% savings)
- **Spot instances**: Use for batch jobs, workers, non-critical services (up to 90% savings)
- **Right-sizing**: Continuous monitoring of CPU/memory utilization; downsize over-provisioned instances
- **Autoscaling**: Scale to zero for non-production environments during off-hours

### 15.2 Database

- **Read replicas sizing**: Start small, scale based on query latency
- **Storage auto-scaling caps**: Set maximum storage limits to prevent runaway costs
- **Archival**: Move tickets older than 12 months to a cheaper "cold" storage tier
- **Data lifecycle**: Automated deletion of audit logs older than retention policy
- **Index bloat**: Regular `REINDEX` and `VACUUM` to reclaim storage

### 15.3 Caching

- **Redis instance sizing**: Monitor memory fragmentation, eviction rates
- **Instance tiering**: Smaller cache for hot data, larger for cold
- **TTL optimization**: Longer TTL for static data, shorter for dynamic

### 15.4 CDN and Bandwidth

- **Cache hit ratio**: Target > 90% for static assets
- **Image optimization**: Serve appropriately sized images based on device
- **Compression**: Enable Brotli compression for text assets
- **Asset bundling**: Minimize number of HTTP requests

### 15.5 Monitoring and Governance

- **Cost anomaly detection**: Budget alerts at 80%, 100%, and 120% of forecast
- **Resource tagging**: Tag all resources by service, environment, and team for cost allocation
- **Weekly cost reviews**: Track cost-per-tenant and cost-per-feature
- **Scheduled shutdown**: Non-production environments shut down on weekends and off-hours
- **Decommissioning**: Automated cleanup of orphaned resources (unattached volumes, stale load balancers)

### 15.6 Serverless Optimization

- **Lambda/Edge functions**: Optimize execution time; use provisioned concurrency only when needed
- **Cold start mitigation**: Keep-alive pings, SnapStart, or minimum concurrency
- **Database connections**: Use PgBouncer to limit concurrent connections from serverless functions

---

## Summary

| Layer | Primary Strategy | Secondary Strategy |
|-------|-----------------|-------------------|
| Application | Horizontal autoscaling | Stateless design |
| Database | Read replicas + PgBouncer | Sharding (at scale) |
| Cache | Redis (multi-layer) | CDN (static assets) |
| Search | PostgreSQL FTS (MVP) | OpenSearch (growth) |
| Background | BullMQ queues | Queue-based load leveling |
| Global | Active-passive multi-region | Active-active (future) |
| Cost | Reserved instances + spot | Auto-scaling right-sizing |

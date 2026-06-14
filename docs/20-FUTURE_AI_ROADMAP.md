# Future AI Integration Roadmap

## 1. AI Architecture Overview

The AI services integrate with the platform as a loosely coupled ecosystem of microservices, consuming and producing data through well-defined APIs and event-driven communication.

```
┌────────────────────────────────────────────────────────────────────┐
│                         Platform Core                               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌───────────┐ │
│  │ Tickets     │  │ Users       │  │ Projects    │  │ Comments  │ │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └─────┬─────┘ │
└─────────┼────────────────┼────────────────┼────────────────┼───────┘
          │                │                │                │
          ▼                ▼                ▼                ▼
┌────────────────────────────────────────────────────────────────────┐
│                       Event Bus (Kafka/Redis Pub-Sub)              │
└──────┬─────────────────────┬──────────────────────┬────────────────┘
       │                     │                      │
       ▼                     ▼                      ▼
┌──────────────┐   ┌──────────────────┐   ┌──────────────────┐
│ AI Orchestrator│   │  Vector Database  │   │ Feature Store    │
│  (API Router)  │   │  (pgvector/Pinecone) │   │  (Redis/Feast)    │
└──────┬───────┘   └──────────────────┘   └──────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    AI Microservices                                  │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ │
│  │Summarizer│ │Classifier│ │Assignee │ │Dup Detect│ │Estimator │ │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘ │
└─────────────────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────────┐
│                       Model Hosting                                  │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌──────────────┐ │
│  │ OpenAI API │  │ Anthropic  │  │ Self-hosted│  │ Hugging Face │ │
│  │ (GPT-4o)   │  │ (Claude)   │  │ (vLLM)     │  │ (Serverless) │ │
│  └────────────┘  └────────────┘  └────────────┘  └──────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
```

**Key design decisions**:
- AI services communicate with the platform exclusively via the event bus or REST API
- The AI Orchestrator handles routing, rate limiting, and caching of AI responses
- All AI operations are asynchronous — results are delivered via webhooks or polled via API
- A/B testing layer routes requests between model versions

---

## 2. Phase 2 AI Features

### 2.1 Ticket Summarization (LLM-Based)

**Purpose**: Generate concise summaries of long ticket threads to reduce reading time for support agents and managers.

**Implementation**:
```
────────────── FLOW ──────────────
Ticket Created/Updated → Event Bus → Summarizer Service → LLM Call
  → Summary stored in `ticket.ai_summary` field → UI badge shows summary
```

**Prompt design**:
```
You are a support ticket summarizer. Given the following ticket title, description,
and internal comments, produce:
1. A one-sentence summary (max 140 chars)
2. A 3-bullet key points list
3. The detected sentiment (frustrated/neutral/satisfied)

Ticket: {{title}}
Description: {{description}}
{{#each comments}}
[{{author}}]: {{body}}
{{/each}}
```

**Output schema**:
```typescript
interface TicketSummary {
  oneLiner: string;
  keyPoints: string[];
  sentiment: 'frustrated' | 'neutral' | 'satisfied';
  confidence: number; // 0–1
}
```

**Performance targets**:
- P95 latency < 3 seconds
- Summary regenerated on significant new activity (every 5+ comments or status change)
- Cache: store summary in PostgreSQL, invalidate on new comments

### 2.2 Auto-Classification of Tickets (NLP)

**Purpose**: Automatically assign category, priority, and tags to incoming tickets, reducing manual triage.

**Approach**:
- Multi-label classification model (e.g., BERT fine-tuned on historical tickets)
- Categories: Bug, Feature Request, Support Request, Billing, Security, Other
- Priority: Critical, High, Medium, Low
- Tags: auto-extracted keywords (up to 5)

**Training data**:
- Source: 10,000+ historically classified tickets
- Preprocessing: Strip PII, normalize text, tokenize
- Label validation: Expert review of 1,000 samples for quality assurance

**Deployment**:
```yaml
classifier:
  model: microsoft/deberta-v3-base
  batch_size: 16
  max_sequence_length: 512
  confidence_threshold: 0.7
  fallback: 'Uncategorized'  # below threshold
```

**Feedback loop**:
- If agent changes AI-assigned category, log the correction as training data
- Weekly retraining pipeline on new corrections
- Track accuracy metrics per category

### 2.3 Smart Assignee Suggestions

**Purpose**: Suggest the best assignee based on workload, expertise, and past performance.

**Data inputs**:
- Current workload count (open tickets per agent)
- Historical resolution time per agent per category
- Agent skill tags (manually set or inferred)
- Ticket priority and category
- Past assignment patterns (who works with which projects/clients)
- Current agent availability (status, working hours)

**Scoring model**:
```typescript
function scoreAgent(agent: Agent, ticket: Ticket): number {
  const baseScore = 0;
  const categoryMatch = agent.skills.includes(ticket.category) ? 40 : 0;
  const workloadPenalty = (agent.openTicketsCount / agent.maxCapacity) * -30;
  const speedBonus = (agent.p50ResolutionHours < 24) ? 15 : 0;
  const pastSuccess = historicalSuccessRate(agent.id, ticket.category) * 15;
  const tenureBonus = (agent.tenureDays > 90) ? 5 : 0;
  return baseScore + categoryMatch + workloadPenalty + speedBonus + pastSuccess + tenureBonus;
}
```

**Fallback**: If no clear winner (margin < 10 points), show top 3 and let the user decide.

**Ranking methods**:
1. **Weighted scoring** (above) — simple, interpretable
2. **Learning-to-rank model** (LambdaMART) — advanced, used when enough historical data exists

### 2.4 Automated Release Note Generation

**Purpose**: Generate human-readable release notes from merged tickets and pull requests.

**Trigger**: On release creation (GitHub/GitLab webhook → Event Bus)

**Pipeline**:
```
Release Created → Collect merged PRs → Collect associated tickets
  → For each ticket: summarize → Group by category → LLM prompt → Release notes
```

**Output format**:
```markdown
## v2.3.0 (2026-06-14)

### 🚀 New Features
- Ticket parents can now set custom SLA policies (TICKET-1234)
- Export tickets to PDF with attachments (TICKET-1238)

### 🐛 Bug Fixes
- Fixed incorrect timezone conversion in date filters (TICKET-1245)
- Resolved duplicate email notifications on ticket reassignment (TICKET-1250)

### 🔧 Improvements
- Reduced ticket listing page load time by 40% (TICKET-1260)

**Full Changelog**: https://github.com/org/repo/compare/v2.2.0...v2.3.0
```

**Human review step**:
- Generated notes are saved as draft
- Release manager reviews and edits before publishing
- Feedback (edits) used for fine-tuning

### 2.5 Duplicate Ticket Detection

**Purpose**: Identify potential duplicate tickets before they reach an agent, reducing redundant work.

**Approach**: Semantic similarity search on ticket title and description.

**Pipeline**:
```
Ticket Created → Embed text (title + description) → Search vector DB
  → If similarity > threshold → flag as potential duplicate → show UI warning
  → Agent can confirm "merge" or "not duplicate" (feedback)
```

**Similarity threshold**:
| Score Range | Action |
|-------------|--------|
| 0.0 – 0.7 | No match (pass through) |
| 0.7 – 0.85 | Warning badge ("Similar tickets exist") |
| 0.85 – 0.95 | Strong match ("Likely duplicate — merge?") |
| 0.95 – 1.0 | Auto-merge (with confirmation required) |

**Embedding model**: `text-embedding-3-small` (OpenAI) or `BAAI/bge-small-en-v1.5` (self-hosted)

**Vector index**: IVFFlat index (pgvector) for < 1M tickets, HNSW for larger datasets

**Performance**:
- P95 query time < 200ms (target)
- Index refresh: incremental (on ticket creation), full rebuild weekly

### 2.6 Effort Estimation from Ticket Description

**Purpose**: Predict the effort (in story points or hours) required to resolve a ticket, aiding sprint planning.

**Approach**:
- Regression model trained on historical tickets with known effort values
- Features: title + description (text), category, priority, number of comments, attached files count

**Model options**:
| Model | MAE (hours) | Pros | Cons |
|-------|-----------|------|------|
| Linear Regression + TF-IDF | ±5.2h | Simple, interpretable | Misses semantic nuance |
| XGBoost + Sentence embeddings | ±3.1h | Handles non-linearity | Requires feature engineering |
| Fine-tuned BERT (regression) | ±2.4h | Best accuracy | Higher compute cost |

**Implementation**:
```
Ticket Created → Feature extraction → Model inference → {estimated_hours, confidence}
  → Store in ticket.estimated_effort → UI shows estimate in sidebar
```

**Confidence intervals**:
- High confidence (prediction interval < 3h): Show estimate to planner
- Medium confidence (3–6h): Show with "+/– X hours" notation
- Low confidence (> 6h): Do not show automatically; available on demand

**Feedback loop**:
- After ticket closure, compare estimate with actual time logged
- Log discrepancy to training dataset
- Monthly model retraining

---

## 3. Data Preparation for AI

### 3.1 Collecting Training Data

**Data sources**:
- Historical tickets (title, description, comments, status, priority, category)
- User actions (assignments, merges, reclassifications)
- Time tracking records
- Search queries and click-through data
- Resolution paths (sequence of actions taken to resolve a ticket)

**Data pipeline**:
```
Raw DB → Data Extractor → Anonymizer (PII removal) → Validator
  → Feature Transformer → Label Enricher → Train/Test Split (80/20)
  → Store: S3 (Parquet) / Feature Store
```

**Minimum dataset sizes**:
| Feature | Minimum Samples | Target Samples |
|---------|----------------|----------------|
| Classification | 5,000 per category | 15,000+ |
| Summarization | 2,000 | 10,000+ |
| Effort estimation | 1,000 | 5,000+ |
| Duplicate detection | 500 duplicate pairs | 2,000+ pairs |

### 3.2 Labeling Strategy

**Approach**: Automated + Active Learning + Human-in-the-loop

| Tier | Method | Volume | Quality |
|------|--------|--------|---------|
| Tier 1 | Automated (rule-based heuristics) | 80% | 70–80% accuracy |
| Tier 2 | Active learning selection | 15% | 90–95% with human review |
| Tier 3 | Expert curation (domain experts) | 5% | 98%+ accuracy |

**Labeling tools**:
- Internal labeling UI (built into admin panel)
- Export for external labeling (Scale AI, Labelbox) if scale requires

### 3.3 Data Versioning

- Each training dataset snapshot is versioned (DVC or similar)
- Models are linked to the exact dataset version used
- Reproducibility: same dataset + same hyperparameters → same model

### 3.4 Data Privacy

- All PII removed before training data extraction
- Synthetic data generation for sensitive fields (names, emails, company names)
- Differential privacy guarantees for any released aggregate metrics
- Data residency: training data stays in the same region as source data

---

## 4. AI Service Architecture

### 4.1 Microservice Design

Each AI capability runs as an independent microservice.

**Common structure**:
```
ai-summarizer/
├── api/
│   ├── routes.ts          # REST endpoints
│   └── validators.ts      # Request/response validation
├── core/
│   ├── summarizer.ts      # Core logic (LLM calls, caching)
│   └── prompt-templates/  # Prompt templates
├── models/
│   ├── schema.ts          # Zod/Zodios schemas
│   └── types.ts           # TypeScript types
├── infrastructure/
│   ├── redis.ts           # Cache client
│   ├── queue.ts           # Background job queue
│   └── monitoring.ts      # Metrics, tracing
├── Dockerfile
└── package.json
```

**Communication patterns**:
1. **Synchronous REST** — for low-latency operations (classification, assignee suggestions)
2. **Async via Queue** — for heavy operations (summarization, release notes)
3. **Event-driven** — for fire-and-forget operations (training data collection)

**Graceful degradation**:
- If AI service is down, fall back to defaults: no summary, manual classification, random assignment
- Circuit breaker pattern: after 5 consecutive failures, stop calling the service for 60 seconds
- Health endpoint: `GET /health` returns model status, latency, and cache hit rate

### 4.2 API Integration

**AI Orchestrator API**:

```typescript
// POST /api/v1/ai/summarize
{
  "ticketId": "uuid",
  "text": "Ticket title and description...",
  "comments": ["Comment 1...", "Comment 2..."]
}
// Response:
{
  "summary": { "oneLiner": "...", "keyPoints": [...], "sentiment": "neutral" },
  "latencyMs": 1200,
  "modelVersion": "gpt-4o-2026-05-01",
  "cached": false
}

// POST /api/v1/ai/classify
{
  "ticketId": "uuid",
  "title": "...",
  "description": "..."
}
// Response:
{
  "category": "bug",
  "priority": "high",
  "tags": ["login", "oauth"],
  "confidence": 0.92
}

// POST /api/v1/ai/suggest-assignee
{
  "ticketId": "uuid",
  "organizationId": "uuid",
  "category": "bug",
  "priority": "high"
}
// Response:
{
  "suggestions": [
    { "userId": "uuid", "score": 85, "currentLoad": 8 },
    { "userId": "uuid", "score": 72, "currentLoad": 3 }
  ]
}
```

**Client-side integration**:
- Frontend calls AI endpoints through the platform API (not directly to AI services)
- Platform API handles authentication, rate limiting, and routing
- Results are cached at the API Gateway level (Redis, 1-minute TTL for repeated calls)

---

## 5. Model Hosting Options

| Provider | Pros | Cons | Best For |
|----------|------|------|----------|
| **OpenAI API** (GPT-4o, GPT-4o-mini) | Best-in-class quality, managed infrastructure, low ops burden | Cost per token, data privacy (data sent to OpenAI), vendor lock-in | Summarization, classification, release notes |
| **Anthropic** (Claude 3.5 Sonnet) | Large context window, strong safety, competitive pricing | Similar concerns to OpenAI | Long document analysis, complex reasoning |
| **Self-hosted (vLLM)** | Full data control, no per-token costs, low latency in-region | High ops overhead, GPU costs, capacity planning | High-volume inference, sensitive data |
| **Hugging Face Inference Endpoints** | Broad model selection, auto-scaling, serverless | Less control, cold starts, cost at scale | Rapid experimentation, niche models |

**Hybrid strategy**:

```
Low sensitivity / high complexity → OpenAI API (GPT-4o)
Low sensitivity / low complexity → GPT-4o-mini (cheaper, faster)
High sensitivity / high complexity → Anthropic (Claude)
High sensitivity / low complexity → Self-hosted (fine-tuned DeBERTa or BERT)
Batch processing → Self-hosted (vLLM + spot GPU instances)
```

**Cost projection** (at 1M tickets/month):

| Service | Tokens/Ticket | Model | Monthly Cost |
|---------|--------------|-------|-------------|
| Summarization | ~2,000 | GPT-4o-mini | ~$200 |
| Classification | ~500 | DeBERTa (self-hosted) | ~$50 (GPU) |
| Assignee scoring | — | Heuristic + Redis | ~$10 |
| Duplicate detection | ~400 | Embedding (OpenAI) | ~$80 |
| Effort estimation | ~1,000 | XGBoost | ~$20 |
| **Total** | | | **~$360/month** |

---

## 6. Vector Database for Semantic Search

### Requirements

| Requirement | Value |
|-------------|-------|
| Dimensions | 1536 (OpenAI) or 768 (BGE) |
| Index Type | HNSW for > 1M vectors, IVFFlat for < 1M |
| Query latency | < 200ms P95 |
| Write throughput | 100 vectors/second (peak) |
| Hybrid search | Dense + sparse (keyword) |
| Multi-tenancy | Filter by `organization_id` |

### Options

| Database | Pros | Cons | Decision |
|----------|------|------|----------|
| **pgvector** (PostgreSQL) | No new infrastructure, ACID compliance, works with existing ORM | Limited scaling (single node), no distributed index | **Choose for MVP** (up to 10M vectors) |
| **Pinecone** | Fully managed, auto-scaling, low latency | Costly at scale, vendor lock-in | **Choose for growth** (> 10M vectors) |
| **Weaviate** | Hybrid search, multi-tenancy, self-hosted option | Operational overhead | Alternative if self-hosting required |
| **Qdrant** | High performance, filtering, quantization | Smaller ecosystem | Consider for specialized use |

**Recommendation**: Start with **pgvector** (no additional infra). Migrate to **Pinecone** when vector count exceeds 5 million or query latency degrades.

**Schema**:
```sql
CREATE TABLE ticket_embeddings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id),
  embedding vector(1536),
  text_hash VARCHAR(64),          -- SHA-256 of source text (for cache)
  model_version VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ticket_embeddings_org ON ticket_embeddings(organization_id);
CREATE INDEX idx_ticket_embeddings_vector ON ticket_embeddings
  USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
```

---

## 7. Feature Store for ML Features

**Purpose**: Central repository for feature computation, storage, and serving, ensuring consistency between training and inference.

**Approach**: Start with **Redis** as the feature store. Migrate to **Feast** if feature engineering complexity grows.

**Feature examples**:

| Feature | Type | Source | Update Frequency | Serving |
|---------|------|--------|-----------------|---------|
| `agent_open_ticket_count` | Numeric | PostgreSQL | Real-time (event-driven) | Low-latency (Redis) |
| `agent_p50_resolution_hours` | Numeric | PostgreSQL | Batch (hourly) | Batch (Parquet) |
| `ticket_text_embedding` | Vector | OpenAI API | On ticket create/update | Low-latency (pgvector) |
| `category_success_rate` | Numeric | PostgreSQL | Batch (daily) | Batch + Redis cache |
| `time_to_first_response` | Numeric | PostgreSQL | Batch (daily) | Batch |

**Feature pipeline**:
```
Raw Data → Feature Computation → Validation → Feature Store
  ├── Online Store (Redis) → Real-time inference
  └── Offline Store (S3/Parquet) → Training
```

---

## 8. A/B Testing Framework for AI Features

**Approach**: Feature flags with experiment tracking.

```
User Request → Experiment Router → Variant A (control) or Variant B (treatment)
  → Metrics Collection → Statistical Analysis → Decision
```

### Experiment Configuration

```typescript
interface Experiment {
  name: string;
  feature: 'summarization' | 'classification' | 'assignee-suggestion' | 'duplicate-detection';
  variants: {
    control?: { model: string; config: Record<string, unknown> };  // current
    treatment: { model: string; config: Record<string, unknown> };  // new
  };
  trafficAllocation: number;  // % of users in treatment (5–50%)
  metrics: string[];
  startDate: Date;
  minSampleSize: number;
  confidenceLevel: 0.95;
}
```

### Key Metrics

| Feature | Primary Metric | Secondary Metrics |
|---------|---------------|-------------------|
| Summarization | Agent time-to-resolve (minutes) | Summary usefulness rating (1–5) |
| Classification | Manual reclassification rate (%) | Time to first assignment |
| Assignee suggestion | Acceptance rate (%) | Resolution time, reassignment count |
| Duplicate detection | Duplicate resolution time | False positive rate, user satisfaction |

### Experiment Lifecycle

1. **Design**: Define hypothesis, metrics, sample size, duration
2. **Deploy**: Feature flag enabled for treatment group
3. **Collect**: Real-time metrics pipeline (PostgreSQL analytics + Redis counters)
4. **Analyze**: Daily statistical significance check (t-test, chi-squared)
5. **Decide**: ship (if significantly better), iterate, or kill

### Guardrails

- Maximum 10% traffic for experimental features (unless confidence is high)
- Auto-rollback if primary metric degrades by > 5% (statistically significant)
- Experiment duration minimum: 7 days to account for weekly cycles

---

## 9. Privacy and Security Considerations

### 9.1 Data Privacy

- **No PII in prompts**: Strip names, emails, phone numbers from text before sending to any model
- **Synthetic anonymization**: Replace names with placeholders (`[CUSTOMER_NAME]`, `[AGENT_NAME]`)
- **Data retention**: AI service logs retained for max 30 days (debugging), then purged
- **Opt-out**: Organizations can opt out of AI processing entirely
- **Customer data isolation**: Multi-tenant vector indexes with organizational filters

### 9.2 Third-Party Model Risks

| Risk | Mitigation |
|------|-----------|
| Data sent to OpenAI/Anthropic for inference | Use API with data processing agreements (DPA) in place; anonymize all data |
| Model training on customer data | Opt out of model training in OpenAI API settings; use Azure OpenAI (data stays in Azure) |
| Vendor API outage | Graceful degradation; fallback models; circuit breakers |
| Model hallucination | Confidence thresholds; human review for critical actions (classification, assignment) |

### 9.3 Security

- **API key rotation**: All AI provider keys rotated quarterly, stored in Vault
- **Rate limiting**: Per-tenant AI call quotas to prevent abuse
- **Input validation**: Sanitize all inputs to AI services (prevent prompt injection)
- **Output validation**: Validate AI outputs before rendering (XSS prevention, format checking)
- **Audit logging**: All AI predictions logged with timestamps, model version, and confidence

### 9.4 Compliance

- **GDPR**: Right to explanation for automated decisions; data portability of AI-generated data
- **SOC2**: AI processing included in SOC2 scope; regular audits of AI data handling
- **HIPAA** (if applicable): BAAs with AI providers; use HIPAA-compliant models only
- **EU AI Act**: Documentation of AI system capabilities, limitations, and risk classification

---

## 10. Gradual Rollout Plan

### Phase 0: Foundation (Month 1–2)

- Set up AI Orchestrator service scaffolding
- Deploy vector database (pgvector)
- Establish data extraction pipeline from PostgreSQL
- Implement feature flag system
- Train baseline models on historical data

### Phase 1: Internal Alpha (Month 3–4)

- Classification: Roll out to internal team only (10 users)
- Duplicate detection: Active on new tickets, visible only to admins
- Collect feedback, measure accuracy, iterate
- **Go/No-go gate**: Classification accuracy > 85%

### Phase 2: Limited Beta (Month 5–6)

- Classification & duplicate detection: 10% of organizations (opt-in)
- Summarization: Internal team only
- Assignee suggestions: 5% of organizations (A/B test)
- **Go/No-go gate**: User satisfaction > 4.0/5.0, no PII incidents

### Phase 3: General Availability (Month 7–8)

- All features enabled by default for new organizations
- Existing organizations: opt-in via admin panel
- Effort estimation: Beta (10% of organizations)
- Release note generation: Alpha

### Phase 4: Optimization (Month 9+)

- Fine-tune models on platform-specific data
- A/B test self-hosted vs. API-hosted models
- Expand to more languages
- Real-time streaming predictions for webhook integrations
- Custom model training for enterprise customers

### Rollback Plan

- **Feature level**: Toggle any AI feature off via feature flag (instant)
- **Organization level**: Admin panel toggle to disable all AI features
- **Global level**: Kill switch at AI Orchestrator (reverts all to fallback behavior)
- **Automatic rollback**: If AI service error rate exceeds 5% for 5 consecutive minutes

---

## Summary

| Feature | Phase | Model | Infrastructure | Dependency |
|---------|-------|-------|---------------|------------|
| Classification | Internal Alpha (M3) | DeBERTa / GPT-4o-mini | Self-hosted or API | Labeled dataset |
| Duplicate Detection | Internal Alpha (M3) | BGE + pgvector | pgvector | Embedding API |
| Summarization | Limited Beta (M5) | GPT-4o-mini | OpenAI API | High-quality tickets |
| Assignee Suggestion | Limited Beta (M5) | Weighted scoring → LTR | Redis + PostgreSQL | Historical assignments |
| Effort Estimation | GA+ (M8) | XGBoost / BERT | Self-hosted or API | Time tracking data |
| Release Notes | GA+ (M8) | GPT-4o | OpenAI API | Release process |

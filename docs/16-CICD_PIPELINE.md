# CI/CD Pipeline Design

## Overview

This document describes the Continuous Integration and Continuous Deployment pipeline for the Ticket Booking system. The pipeline uses GitHub Actions for CI and automates deployments to Vercel (frontend), Railway (backend), and related infrastructure.

---

## CI Pipeline (GitHub Actions)

### Trigger

- Push to any branch (except `main` for full CI)
- Pull request opened/synchronized against `main`
- Manual trigger via `workflow_dispatch`

### Stages

| Stage | Command | Description |
|-------|---------|-------------|
| Lint | `npm run lint` | ESLint + Prettier check (frontend & backend) |
| Typecheck | `npm run typecheck` | TypeScript strict type checking |
| Unit Tests | `npm run test:unit` | Vitest/Jest unit tests with coverage |
| Integration Tests | `npm run test:integration` | API integration tests against test DB |
| Build | `npm run build` | Production build verification |

### Quality Gates

- All linting rules must pass (ESLint errors → pipeline failure)
- TypeScript compilation must succeed with `strict: true`
- Unit test coverage thresholds:
  - Lines: ≥ 80%
  - Branches: ≥ 75%
  - Functions: ≥ 80%
  - Statements: ≥ 80%
- Integration tests must pass (require a running test database)
- Build must complete without errors

### Caching

- `node_modules` cached via `actions/cache` (keyed by `package-lock.json` hash)
- Next.js `.next/cache` for build optimization
- TurboRepo remote caching (if monorepo)

---

## CD Pipeline

### Preview Deployments (Frontend — Vercel)

- Every push to a feature branch triggers a Vercel Preview deployment
- Each preview gets a unique URL: `pr-{number}.project.vercel.app`
- Environment variables injected from Vercel Project settings
- Database branching (Neon) creates an isolated preview DB
- Comment on the PR with the preview URL

### Staging Deployment (Backend — Railway)

- Push to `staging` branch triggers Railway deployment
- Uses staging environment variables
- Connected to staging Neon database and staging Redis
- Health check endpoint (`/api/health`) validated before marking as live

### Production Deployment

- Merge to `main` triggers the production deployment workflow
- Frontend: Vercel Production deployment (connected to custom domain)
- Backend: Railway production deployment with zero-downtime
- Database migrations run as a pre-deploy step
- Post-deploy smoke tests run against production URLs

---

## Security Scanning

### Dependency Vulnerabilities

- `npm audit` runs on every CI run (fail on critical/high)
- Dependabot enabled for automatic PR updates
- Weekly `npm audit --production` full report

### Secrets Detection

- `truffleHog` or `gitleaks` scan in CI
- Prevent commits containing secrets via pre-commit hook (husky + lint-staged)
- GitHub secret scanning enabled at repository level

### SAST / Linting

- ESLint security plugins (`eslint-plugin-security`)
- CodeQL analysis on push to `main`

---

## Docker Image Building

### Backend Docker Image

```dockerfile
FROM node:20-alpine AS base
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM base AS build
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY --from=base /app/node_modules ./node_modules
EXPOSE 3001
CMD ["node", "dist/main.js"]
```

### Image Registry

- Images pushed to GitHub Container Registry (`ghcr.io`)
- Tagged with:
  - `latest` (production)
  - `staging` (staging)
  - `pr-{number}` (preview)
  - `{commit-sha}` (unique)

---

## Environment Management

| Environment | Branch | Frontend URL | Backend URL | Database | Redis |
|-------------|--------|--------------|-------------|----------|-------|
| Development | feature/* | `pr-*.vercel.app` | Railway preview | Neon branch | Upstash dev |
| Staging | staging | `staging.example.com` | `api-staging.example.com` | Neon staging | Upstash staging |
| Production | main | `example.com` | `api.example.com` | Neon prod | Upstash prod |

---

## Rollback Strategy

### Frontend (Vercel)

- Vercel Instant Rollback: one-click rollback to any previous deployment
- Automatic rollback if post-deploy smoke tests fail (within 5 min window)
- Canary deployments via Vercel Flags (gradual traffic shift)

### Backend (Railway)

- Railway supports rolling back to any previous deployment
- Database migrations must be backward-compatible (no destructive changes without a migration window)
- Rollback procedure:
  1. Revert code to previous stable commit
  2. Re-deploy previous Docker image tag
  3. Run down-migration if needed (only additive changes by default)

### Database

- Point-in-Time Recovery (PITR) enabled on Neon (7-day retention)
- All migrations must be reversible
- Schema changes follow expand-migrate-contract pattern

---

## Example GitHub Actions Workflow

### Frontend Workflow (`.github/workflows/frontend.yml`)

```yaml
name: Frontend CI/CD

on:
  push:
    branches:
      - main
      - staging
    paths:
      - "frontend/**"
      - "packages/**"
  pull_request:
    branches:
      - main
    paths:
      - "frontend/**"
      - "packages/**"

env:
  NODE_VERSION: 20

jobs:
  ci:
    name: CI
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: frontend

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: "npm"
          cache-dependency-path: frontend/package-lock.json

      - run: npm ci

      - run: npm run lint
      - run: npm run typecheck
      - run: npm run test:unit -- --coverage
      - run: npm run build

  deploy-preview:
    name: Deploy Preview
    needs: ci
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: "--prebuilt"

  deploy-production:
    name: Deploy Production
    needs: ci
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: "--prod --prebuilt"
```

### Backend Workflow (`.github/workflows/backend.yml`)

```yaml
name: Backend CI/CD

on:
  push:
    branches:
      - main
      - staging
    paths:
      - "backend/**"
      - "packages/**"
  pull_request:
    branches:
      - main
    paths:
      - "backend/**"
      - "packages/**"

env:
  NODE_VERSION: 20
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}/backend

jobs:
  ci:
    name: CI
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: backend

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: "npm"
          cache-dependency-path: backend/package-lock.json

      - run: npm ci

      - run: npm run lint
      - run: npm run typecheck
      - run: npm run test:unit -- --coverage
      - run: npm run test:integration
      - run: npm run build

  docker-build:
    name: Build & Push Docker Image
    needs: ci
    if: github.ref == 'refs/heads/main' || github.ref == 'refs/heads/staging'
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write

    steps:
      - uses: actions/checkout@v4

      - uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - uses: docker/metadata-action@v5
        id: meta
        with:
          images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}
          tags: |
            type=ref,event=branch
            type=sha,format=short
            type=raw,value=latest,enable=${{ github.ref == 'refs/heads/main' }}

      - uses: docker/build-push-action@v5
        with:
          context: backend
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}

  deploy:
    name: Deploy
    needs: docker-build
    if: github.ref == 'refs/heads/main' || github.ref == 'refs/heads/staging'
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Deploy to Railway
        uses: bervProject/railway-deploy@v1
        with:
          railway-token: ${{ secrets.RAILWAY_TOKEN }}
          service: ${{ github.ref == 'refs/heads/main' && 'production' || 'staging' }}
```

---

## Notifications

- Slack notifications on pipeline success/failure via `slack-github-action`
- Deployment notifications to #deployments channel
- Security alert notifications to #security channel
- PR comment with preview URL and deployment status

---

## Pipeline Recovery

- Failed pipelines can be re-triggered via `workflow_dispatch`
- Auto-retry on transient failures (3 attempts with exponential backoff)
- Pipeline status badge in repository README

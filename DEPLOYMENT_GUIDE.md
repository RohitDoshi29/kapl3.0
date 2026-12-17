# KAPL 3.0 Deployment Guide

## Architecture & Prerequisites
- **Frontend**: React + Vite SPA hosted on **Vercel**
- **Backend / Database / Realtime**: **Cloudflare Workers** (`kapl3-api`) + **Cloudflare D1** (`kapl-season3-db`) + **Durable Objects** (`LiveSyncHub`)
- **Monitoring**: Sentry (`@sentry/react`)
- **Tools**: Node.js 18+ (Node 22.18+ for `cf` CLI), npm, Cloudflare CLI (`cf`), Vercel CLI (`vercel`)

---

## Environment Setup

### 1. Development Environment
```bash
# Install dependencies
npm install

# Create .env from template
cp .env.example .env

# Start dev server
npm run dev
```

Required frontend environment variable:
- `VITE_CLOUDFLARE_API_URL=https://kapl3-api.rohitdoshicolg.workers.dev` (or your Worker URL)

### 2. Staging Environment
Environment variables in `.env.staging`:
- `VITE_ENVIRONMENT=staging`
- `VITE_CLOUDFLARE_API_URL=<staging-worker-url>`
- `VITE_SENTRY_DSN=<staging-sentry-dsn>`

```bash
npm run build:staging
vercel --prod --env staging
```

### 3. Production Environment
Environment variables in `.env.production` (and Vercel Project Settings):
- `VITE_ENVIRONMENT=production`
- `VITE_CLOUDFLARE_API_URL=<prod-worker-url>`
- `VITE_SENTRY_DSN=<prod-sentry-dsn>`

```bash
npm run build:prod
vercel --prod
```

---

## Cloudflare Backend Setup (`cloudflare/`)

Configuration reference: `cloudflare/cloudflare.config.ts` (`kapl3-api` Worker, D1 binding `DB`, Durable Object `LIVE_HUB` -> `LiveSyncHub`).

### Worker Secrets
Configure required secrets on the Cloudflare Worker before deploying (`cf` uses `npx wrangler` for single-secret updates with `--name`):
```bash
npx wrangler secret put JWT_SECRET --name kapl3-api
npx wrangler secret put GROUND_ACCESS_PINS --name kapl3-api   # comma-separated ground access PINs
```

### D1 Migrations
Apply SQL migrations in order from `cloudflare/migrations/` to D1 database `kapl-season3-db` (`6268ff64-1160-481c-a825-12e5fe8ae024`):
1. `0001_initial.sql` — Schema, base tournaments, franchises, initial match/bracket states, governance roles
2. `0002_seed_final_squads.sql` — KAPL 3.0 Men's (8 teams, 64 players) & Women's (2 teams, 17 players) squads
3. `0003_update_tournament_rules_8_overs.sql` — 8-over / 7-wicket tournament rules update

```bash
# Apply individual SQL files to remote D1 via cf CLI
cf d1 raw 6268ff64-1160-481c-a825-12e5fe8ae024 --sql "$(cat cloudflare/migrations/0001_initial.sql)"
cf d1 raw 6268ff64-1160-481c-a825-12e5fe8ae024 --sql "$(cat cloudflare/migrations/0002_seed_final_squads.sql)"
cf d1 raw 6268ff64-1160-481c-a825-12e5fe8ae024 --sql "$(cat cloudflare/migrations/0003_update_tournament_rules_8_overs.sql)"

# Deploy Cloudflare Worker (from cloudflare/ where cloudflare.config.ts lives)
(cd cloudflare && cf deploy)
```

---

## Pre-Deployment Checklist

### Code Quality
- [x] `npm run lint` passes (0 errors)
- [x] No TypeScript errors: `npx tsc --noEmit`
- [x] Production build succeeds: `npm run build:prod`
- [ ] Ground readiness checks pass: `npm run verify`

### Security & Config
- [ ] Real `VITE_SENTRY_DSN` configured in `.env.staging` / `.env.production` and Vercel env vars (replace placeholder)
- [x] `JWT_SECRET` and `GROUND_ACCESS_PINS` set as Cloudflare Worker secrets
- [ ] Security headers active in `vercel.json`
- [ ] Hardcoded client emergency PINs in `src/components/auth/AuthGuard.tsx` reviewed/removed if not desired

### Database & Backend
- [x] D1 migrations `0001`, `0002`, and `0003` applied to `kapl-season3-db`
- [ ] Worker `/health` endpoint returns `"database": "connected"` and `"realtimeAvailable": true`
- [ ] Durable Object `LiveSyncHub` WebSocket (`/realtime`) tested across multiple clients

---

## Verification & Health Checks

### Cloudflare Worker Health Endpoint (JSON API)
```bash
curl https://kapl3-api.rohitdoshicolg.workers.dev/health
```

Expected response:
```json
{
  "status": "ok",
  "database": "connected",
  "provider": "cloudflare-d1",
  "realtimeAvailable": true,
  "environment": "production",
  "timestamp": "2026-12-15T10:00:00Z"
}
```

### Frontend Health Route (Browser)
Visit `https://<your-vercel-domain>/health` in a browser (rendered via the React SPA `Health` component).

### Ground Readiness Verification Script
```bash
npm run verify
```

---

## Rollback Procedure

### Frontend Rollback (Vercel)
```bash
vercel ls
vercel rollback
```

### Worker Rollback (Cloudflare)
```bash
npx wrangler deployments list --name kapl3-api
npx wrangler rollback --name kapl3-api
```

---

## Documentation Links
- [Vercel Deployment Docs](https://vercel.com/docs)
- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [Cloudflare D1 Docs](https://developers.cloudflare.com/d1/)
- [Sentry React Docs](https://docs.sentry.io/platforms/javascript/guides/react/)
- [Vite Docs](https://vitejs.dev)

# Cynophel API (Backend)

Node.js API gateway for the Cynophel travel platform. This layer will handle bookings, payments, notifications, and admin operations — the frontend talks to Supabase directly for auth and public content in Phase 1.

## Stack

| Layer | Choice |
|-------|--------|
| Runtime | Node.js + TypeScript |
| Framework | Express |
| Database | Supabase (PostgreSQL) |
| Migrations | `supabase/migrations/` |

## Getting started

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

API runs at [http://localhost:3001](http://localhost:3001).

- `GET /health` — service health check
- `GET /api/v1` — API info (scaffold)

## Database migrations

Run SQL files in **Supabase SQL Editor** (order matters):

1. `supabase/migrations/001_phase1_schema.sql`
2. `supabase/migrations/002_phase1_seed.sql`
3. `supabase/migrations/003_profile_account_type.sql`
4. `supabase/migrations/004_phase2_enums_and_users.sql`
5. `supabase/migrations/005_phase2_properties_and_content.sql`
6. `supabase/migrations/006_phase2_bookings_and_payments.sql`
7. `supabase/migrations/007_phase2_restaurants_reviews_favorites.sql`

Full schema docs: [database/README.md](../database/README.md)

## Environment variables

| Variable | Description |
|----------|-------------|
| `PORT` | API port (default `3001`) |
| `FRONTEND_URL` | CORS origin for the React app |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key (never put in frontend) |
| `AZAMPAY_APP_NAME` | AzamPay registered app name |
| `AZAMPAY_CLIENT_ID` | AzamPay client ID |
| `AZAMPAY_CLIENT_SECRET` | AzamPay client secret (server-only) |
| `AZAMPAY_ENVIRONMENT` | `sandbox` or `production` |
| `AZAMPAY_API_KEY` | Optional X-API-KEY for some sandbox calls |

## AzamPay token (sandbox)

Credentials live in `backend/.env` only. Never put AzamPay secrets in the frontend.

```bash
cd backend
cp .env.example .env
# fill AZAMPAY_APP_NAME, AZAMPAY_CLIENT_ID, AZAMPAY_CLIENT_SECRET
npm run azampay:token
```

Dev API check (while `NODE_ENV=development`):

```bash
curl -X POST http://localhost:3001/api/v1/payments/azampay/token
```

Service code: `src/services/azampay/token.service.ts`

## Phase 2 roadmap

- REST routes for bookings across product types
- M-Pesa STK push + Stripe webhooks
- PDF vouchers and email/WhatsApp notifications
- Admin CMS endpoints
- Restaurant reservations and food ordering

# Deployment Checklist — Cheese Hut (Vercel + PostgreSQL)

## 1. Environment Variables (Vercel Project Settings)
Configure the following variables in Vercel (`Settings -> Environment Variables`) — never commit secrets to Git:

- `DATABASE_URL` — PostgreSQL connection string (e.g. Neon, Supabase, or Vercel Postgres).
  - *Note:* When `DATABASE_URL` is unset on Vercel, the app boots cleanly in **Demo Read-Only Preview Mode** (catalog/scroll/pages work; database order placement & admin writes return `503 demoReadOnly` and checkout offers direct WhatsApp order inquiry instead of faking persistence).
- `AUTH_SECRET` — Cryptographic HMAC secret (`>= 32` random characters, e.g. `openssl rand -hex 32`).
- `NEXT_PUBLIC_SITE_URL` — Canonical deployment URL (e.g. `https://cheese-hut.vercel.app`).
- `NEXT_PUBLIC_WHATSAPP_NUMBER` — Verified owner WhatsApp digits (`923XXXXXXXXX`; currently defaults to `923215099156`).
- Optional online payments (disabled until set): `PAYMENT_PROVIDER`, `PAYMENT_WEBHOOK_SECRET`.

## 2. Database Bootstrap & Seed
1. Point `.env.local` or CI shell to production `DATABASE_URL`.
2. Run `npm run db:seed` (creates PostgreSQL schema tables idempotently via `src/lib/db/index.ts` and seeds initial categories, modifier groups, demo menu items, zones, settings, and bootstrap users).
   Alternatively, `prisma/schema.prisma` is included for standard Prisma PostgreSQL migrations (`npx prisma db push`).

## 3. Initial Staff Credentials (CHANGE IMMEDIATELY AFTER BOOTSTRAP)
Seeded development/bootstrap accounts (hashed via `crypto.scryptSync`):
- **Owner:** `owner@cheesehut.demo` (`SEED_OWNER_PASSWORD` env var or local bootstrap `CheeseHutOwner!2026`)
- **Manager:** `manager@cheesehut.demo` (`SEED_OWNER_PASSWORD` env var or local bootstrap `CheeseHutOwner!2026`)
- **Kitchen Display:** `kitchen@cheesehut.demo` (`SEED_KITCHEN_PASSWORD` env var or local bootstrap `CheeseHutKitchen!2026`)
- **Customer Demo:** `customer@cheesehut.demo` (`SEED_CUSTOMER_PASSWORD` env var or local bootstrap `CheeseHutGuest!2026`)

> Rotate all bootstrap passwords immediately in `/admin/staff` before sharing the live production URL with staff or customers.

## 4. Pre-Launch Owner Verification Gate
Before removing `DEMO` badges or advertising commercially:
1. Confirm WhatsApp number, branch address, phone, email, and hours in `/admin/settings`.
2. Confirm final PKR prices, sizes, allergens, and availability in `/admin/menu` and mark verified.
3. Confirm delivery zones and PKR fees in `/admin/delivery`.
4. Review `/privacy` and `/terms` drafts with legal counsel.

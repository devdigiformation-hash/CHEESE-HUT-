# Cheese Hut — Full-Stack Cinematic Restaurant Platform

A complete, production-structured Next.js App Router + TypeScript + Tailwind CSS restaurant ordering platform and scroll-driven cinematic showcase for **Cheese Hut** (`Pizza • Burgers • Shawarma • Fries • Nuggets • Wings • Drinks`), tailored for Pakistan (`PKR`).

> **Attribution:** Made by [DigiFormation](https://www.digiformation.co.uk). DigiFormation is the website creator — not Cheese Hut's parent company or official franchisor.

## Key Capabilities
- **Cinematic Scroll-Driven Storytelling (`/`)**: Three deterministic scroll-scrubbed chapters (`V1` exterior-to-interior hero, `V2` 4-phase kitchen craft zigzag, `V3` family dining zigzag with user-initiated audio modal), zero debug overlays, poster fallbacks, and full `prefers-reduced-motion` support.
- **Complete Public Commerce**: Searchable/filterable `/menu`, customizable `/menu/[slug]` with sizes/crust/add-ons/allergens, Interactive Pizza Builder, persistent cart drawer & `/cart`, server-validated PKR `/checkout` with idempotency keys, real `/order/confirmation/[id]`, and privacy-gated `/track-order`.
- **Staff Admin & Kitchen Display (`/admin/*`, `/kitchen`)**: Role-based access (`owner`, `manager`, `kitchen`, `cashier`, `delivery`), live KPI overview, order status transitions, menu CRUD, inventory thresholds, privacy-masked customer directory, delivery zones, promo coupons, editable CMS/FAQs, audit logs, settings verification diagnostics, and real **CSV / XLSX / PDF** report exports.
- **WhatsApp Integration**: Safe-area bottom-right floating WhatsApp widget (`https://wa.me/923215099156`, pending owner verification) with contextual prefilled messages and automatic overlap avoidance.

## Tech Stack
- **Framework**: Next.js 16 App Router, React 19, TypeScript (strict), Tailwind CSS v4
- **Database**: PostgreSQL (`pg` + `prisma/schema.prisma`) in production, `node:sqlite` (`data/cheese-hut.db`) in local dev, or honest read-only Demo Preview mode on Vercel if `DATABASE_URL` is unset
- **Validation & Auth**: Zod, Node `crypto.scryptSync` + HMAC-SHA256 HTTP-only cookies
- **Exports & QA**: `exceljs`, `jspdf` + `jspdf-autotable`, Vitest, Playwright

## Local Setup & Commands
```bash
cp .env.example .env.local
npm install
npm run db:seed
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### Verification Scripts
- `npm run typecheck` — TypeScript strict check (`tsc --noEmit`)
- `npm run lint` — ESLint
- `npm run test` — Vitest unit & commerce integration tests
- `npm run test:e2e` — Playwright real-browser desktop & mobile verification
- `npm run build` — Production build

## Documentation Index
- [`MEDIA_MANIFEST.md`](./MEDIA_MANIFEST.md) — Media provenance, optimization specs, and rights status
- [`SCROLL_ENGINE.md`](./SCROLL_ENGINE.md) — Frame mapping, LRU caching, and reduced-motion strategy
- [`CONTENT_VERIFICATION.md`](./CONTENT_VERIFICATION.md) — Owner verification checklist before launch
- [`DEPLOYMENT_CHECKLIST.md`](./DEPLOYMENT_CHECKLIST.md) — Vercel, PostgreSQL, and bootstrap credential rotation
- [`TEST_REPORT.md`](./TEST_REPORT.md) — Recorded command & browser verification results
- [`CHANGELOG.md`](./CHANGELOG.md) — Implementation changelog

# Test Report — Cheese Hut

**Execution Date:** 2026-12-03
**Database Under Local Test:** Local SQLite (`node:sqlite` at `data/cheese-hut.db` / `data/cheese-hut-unit-test.db`)

## Automated Verification Summary

| Check | Command | Outcome | Notes |
|---|---|---|---|
| TypeScript Strict Check | `npm.cmd run typecheck` (`tsc --noEmit`) | **PASS** | 0 errors across app, API routes, DB adapters, and components |
| ESLint | `npm.cmd run lint` | **PASS** | 0 errors, 0 warnings (`eslint-config-next/core-web-vitals` + `typescript`) |
| Unit & Integration Suite | `npm.cmd run test` (`vitest run`) | **PASS (7/7)** | Phone normalization, WhatsApp link encoding, scrypt password hashing, HMAC session tamper checks, server-side PKR quoting + `WELCOME10`, order creation idempotency, tracking privacy check, order status transition enforcement, and sales report totals |
| Production Build | `npm.cmd run build` (`next build`) | **PASS** | All routes (`24/24` static workers + dynamic App Router routes) compiled cleanly |
| End-to-End Browser Suite | `npx.cmd playwright test --reporter=list` | **PASS (8/8)** | Desktop Chromium (`1280×800`) and Mobile Chromium (`Pixel 5`) verifying automatic visibility playback (`0s` start, `1.0x` natural rate, `loop: false`, exit pause/reset, re-entry restart, free scroll) + reduced motion + cart/checkout/tracking + admin RBAC |
| Multi-Viewport QA (`scratch/qa_verify.mjs`) | 7 viewports (`1920×1080`, `1440×900`, `1366×768`, `768×1024`, `390×844`, `375×812`, `360×800`) | **PASS** | Zero console/network errors, zero horizontal overflow, zero header overlaps, V1 hero card positioned below video, V2/V3 60/40 Zigzag validated, complete V1 5s natural playback end-hold (`ended: true` on minor scroll) + exit reset + re-entry restart confirmed, `0` broken images across tested routes |

## Real-Browser E2E Scenarios Verified (`tests/e2e/cheese-hut.spec.ts`)
1. **Desktop & Mobile Automatic Video Playback & Free Scrolling (`V1`, `V2`, `V3`)**: Verified automatic playback from `0s` without scroll input (`playbackRate: 1`, `muted: true`, `loop: false`), Hero `"Freshly Made. Happily Shared."` card positioned cleanly below Video 1 (`top >= video.bottom`), pause/reset on exit (`currentTime < 0.2`), automatic restart on re-entry, zero console/page errors, zero horizontal overflow, presence of WhatsApp link (`https://wa.me/923215099156`), and `Made by DigiFormation` footer link (`https://www.digiformation.co.uk`).
2. **Reduced Motion Accessibility**: Verified homepage renders cleanly with hero headline and primary CTAs under `reducedMotion: "reduce"`.
3. **Catalog -> Cart -> Reload Persistence -> Checkout -> Confirmation -> Secure Tracking (Desktop)**: Verified menu search, quick-add, cart quantity increment, reload persistence via `localStorage`, delivery minimum order enforcement (PKR 800 zone minimum initially triggered on single PKR 590 item; succeeded with 2× items = PKR 1,180 + PKR 150 delivery), real `/order/confirmation/[id]` rendering, and privacy-safe `/track-order` rejecting mismatched mobile numbers while returning order details on exact match.
4. **Admin RBAC & Report Exports (Desktop)**: Verified unauthenticated `/admin` redirects to `/login`, demo owner sign-in succeeds, `/admin` dashboard renders, and `/api/admin/reports/export?format=csv|xlsx|pdf` return HTTP `200` with matching `text/csv`, `spreadsheetml`, and `application/pdf` content types.

## Known Gaps / Pre-Launch Owner Verification Items
- WebKit/Firefox cross-browser matrix and physical Android hardware benchmarks were not executed in this Windows environment (Chromium desktop & Pixel 5 emulation ran).
- Vercel cloud deployment without `DATABASE_URL` configured runs in Read-Only Preview Demo mode until PostgreSQL (`DATABASE_URL`) and `AUTH_SECRET` are added in Vercel Project Settings.
- Restaurant commercial launch remains blocked pending owner confirmation of WhatsApp number (`03215099156` placeholder), branch address, hours, official PKR prices, and media release (see `CONTENT_VERIFICATION.md`).

## Live Vercel Deployment Check (`https://cheese-hut.vercel.app`)
- Public routes verified returning `HTTP 200`: `/`, `/api/health`, `/menu`, `/order`, `/gallery`, `/track-order`, `/checkout`, `/contact`, `/faq`.
- `/api/health` confirms `demo-readonly` mode (`isDemoMode: true`, `canPersistWrites: false`) because `DATABASE_URL` is not yet configured in Vercel Environment Variables.

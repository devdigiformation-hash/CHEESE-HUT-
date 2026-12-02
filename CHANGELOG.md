# Changelog — Cheese Hut

## [1.0.0] — 2026-12-03
### Added
- **Media Optimization Pipeline**: Extracted 120-frame WebP sequences (12 fps, `1152×648`) and high-res posters from user-supplied V1/V2/V3 clips (`public/media/v1..v3`), audio-enabled V3 modal clip (`family-dining.mp4`), flood-fill transparent Cheese Hut emblem logo (`public/images/cheese-hut-logo.png`, `src/app/icon.png`), and authentic food & gallery photography crops.
- **Deterministic Scroll Engine (`ScrollVideoChapter.tsx`)**: Sticky canvas renderer with progressive prefetch, LRU eviction, poster baseline, reduced-motion accessibility fallback, and synchronized story copy for V1 (hero), V2 (4-phase kitchen zigzag), and V3 (family dining zigzag + optional user-initiated audio modal).
- **Full Public Storefront (15+ routes)**: `/`, `/menu`, `/menu/[slug]`, `/order`, `/cart`, `/checkout`, `/order/confirmation/[id]`, `/track-order`, `/about`, `/gallery`, `/contact`, `/faq`, `/privacy`, `/terms`, `/login`, `/register`, `/account`, `/account/orders`, `/account/profile`, `/404`.
- **Dual-Driver Relational Database**: PostgreSQL schema (`prisma/schema.prisma`) + SQLite (`node:sqlite`) local dev persistence + PostgreSQL (`pg`) runtime driver + honest Demo Read-Only Preview fallback when deployed on Vercel without `DATABASE_URL`.
- **Server-Validated Commerce & RBAC Operations**: Server-side PKR pricing & promo evaluation, idempotent order creation, strict order transition machine, privacy-safe order tracking, scrypt + HMAC-SHA256 cookie auth, 11 `/admin/*` views, `/kitchen` KDS display, and real CSV / XLSX / PDF report exports.
- **WhatsApp & Developer Attribution**: Safe-area floating WhatsApp CTA (`923215099156`, contextual messages, hidden when cart/keyboard overlaps) and `Made by DigiFormation` footer attribution linked to `https://www.digiformation.co.uk`.

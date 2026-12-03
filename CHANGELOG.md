# Changelog — Cheese Hut

## [1.2.0] — 2026-12-03
### Changed
- **Alternating 60/40 Cinematic Zigzag Architecture (`ScrollVideoChapter.tsx`, `src/app/page.tsx`)**: Preserved `V1` as a fullscreen scroll-pinned hero banner with compact crystal-clear glass card, and restructured `V2` and `V3` into alternating 5-column (`40% / 60%`) sticky Zigzag showcases on desktop (`lg:grid-cols-5`): `V2` places its crystal-clear glass story card on the left (`lg:col-span-2`) and a rounded-3xl `aspect-video` scroll-scrubbed canvas container on the right (`lg:col-span-3`); `V3` mirrors this with its rounded-3xl `aspect-video` container on the left and crystal-clear glass card on the right. On mobile and tablet viewports (`< lg`), `V2` and `V3` stack vertically without horizontal overflow or scroll trapping.

## [1.1.1] — 2026-12-03
### Fixed
- **Crystal-Clear Cinematic Glass Overlays (`globals.css`, `ScrollVideoChapter.tsx`)**: Replaced opaque dark frosted card backgrounds (`bg-black/62 backdrop-blur-md`) and stage-wide `scrimGradient` overlays across `V1`, `V2`, and `V3` with neutral transparent glass (`.cinematic-glass-card`: `background: rgba(255, 255, 255, 0.02)`, `backdrop-filter: blur(1px)`, `1px solid rgba(255, 255, 255, 0.2)`, `20px` radius) and restrained `.cinematic-text-shadow` so restaurant architecture, kitchen prep, and family dining visuals remain sharply visible through every overlay card.

## [1.1.0] — 2026-12-03
### Fixed & Improved
- **Video 1 Clean-Plate Reconstruction (`public/media/v1/`, `public/images/gallery/`)**: Removed all female subjects from Video 1's right storefront window and doorway edge using empty booth/interior clean-plate tracking, optical push-in (`1.0x -> 1.96x`), and bidirectional DIS optical-flow retiming across all 120 frames, plus synchronized `poster.webp` and the 3 V1-derived `/gallery` stills (`exterior-facade`, `entrance-walkthrough`, `interior-dining`). V2 and V3 clips kept untouched.
- **Compact Cinematic Overlay Cards (`ScrollVideoChapter.tsx`, `src/app/page.tsx`)**: Reduced overlay card widths (`max-w-[315px]` desktop, `max-w-[330px]` mobile), tightened padding/typography/badges, and positioned per-chapter anchors (`bottom-left` V1, `top-left` V2, `top-right` V3) so cards stay clear of focal subjects and occupy `~3.8%–7.8%` on desktop (`1366×768`–`1920×1080`).
- **Scroll Engine Smoothness & Mobile Framing (`globals.css`, `ScrollVideoChapter.tsx`)**: Removed `scroll-behavior: smooth` from `html`, refined mobile portrait framing (`Math.min(coverScale, containScale * 1.48)`), increased initial preload to 18 frames and LRU capacity to 96 frames, and added a progress-change threshold (`0.002`) to eliminate redundant React re-renders.
- **Menu Photography Upgrade (`public/images/menu/`, `src/lib/db/seed-data.ts`)**: Upgraded all 15 menu catalog images to uniform `960×720` (`4:3`) studio food WebPs with dark-slate backgrounds (incorporating clean unbranded studio shots alongside newly generated nuggets, BBQ wings, and peri-peri wings photography), preserved Cheese Hut PKR pricing/DEMO labels, and added explicit `width={960} height={720}` dimensions on product cards, Pizza Builder, and product detail views.
- **Playwright Config Windows Reliability (`playwright.config.ts`)**: Updated `webServer.command` to invoke `npm.cmd run start` cleanly and set `reuseExistingServer: !process.env.CI`.

## [1.0.0] — 2026-12-03
### Added
- **Media Optimization Pipeline**: Extracted 120-frame WebP sequences (12 fps, `1152×648`) and high-res posters from user-supplied V1/V2/V3 clips (`public/media/v1..v3`), audio-enabled V3 modal clip (`family-dining.mp4`), flood-fill transparent Cheese Hut emblem logo (`public/images/cheese-hut-logo.png`, `src/app/icon.png`), and authentic food & gallery photography crops.
- **Deterministic Scroll Engine (`ScrollVideoChapter.tsx`)**: Sticky canvas renderer with progressive prefetch, LRU eviction, poster baseline, reduced-motion accessibility fallback, and synchronized story copy for V1 (hero), V2 (4-phase kitchen zigzag), and V3 (family dining zigzag + optional user-initiated audio modal).
- **Full Public Storefront (15+ routes)**: `/`, `/menu`, `/menu/[slug]`, `/order`, `/cart`, `/checkout`, `/order/confirmation/[id]`, `/track-order`, `/about`, `/gallery`, `/contact`, `/faq`, `/privacy`, `/terms`, `/login`, `/register`, `/account`, `/account/orders`, `/account/profile`, `/404`.
- **Dual-Driver Relational Database**: PostgreSQL schema (`prisma/schema.prisma`) + SQLite (`node:sqlite`) local dev persistence + PostgreSQL (`pg`) runtime driver + honest Demo Read-Only Preview fallback when deployed on Vercel without `DATABASE_URL`.
- **Server-Validated Commerce & RBAC Operations**: Server-side PKR pricing & promo evaluation, idempotent order creation, strict order transition machine, privacy-safe order tracking, scrypt + HMAC-SHA256 cookie auth, 11 `/admin/*` views, `/kitchen` KDS display, and real CSV / XLSX / PDF report exports.
- **WhatsApp & Developer Attribution**: Safe-area floating WhatsApp CTA (`923215099156`, contextual messages, hidden when cart/keyboard overlaps) and `Made by DigiFormation` footer attribution linked to `https://www.digiformation.co.uk`.

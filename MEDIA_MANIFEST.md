# Media Manifest — Cheese Hut

All runtime media assets in `public/media/` and `public/images/` are derived directly from the owner-supplied master clips and reference logo in the project workspace. Zero unverified third-party stock images are used.

| Asset Group | Source File | Aspect / Dimensions | Optimization & Output | Intended Section | Verification / Rights Status |
|---|---|---|---|---|---|
| Brand Logo | `WhatsApp Image 2026-12-02 at 11.45.24 PM.jpeg` | ~1.28:1 (`925×719` cropped) | Flood-fill exterior black removal, PNG (`public/images/cheese-hut-logo.png`, `public/images/cheese-hut-icon.png`, `src/app/icon.png`) | Sticky navbar, footer, favicon | Owner-supplied reference; commercial sign-off tracked in `CONTENT_VERIFICATION.md` |
| V1 Exterior-to-Interior | `Restaurant_walkthrough_video_gen…_bb869fb2_1080p.mp4` (10.0s, 24fps, 1920×1080) | 16:9 (`1152×648` frames, `1600×900` poster) | 120 WebP frames (`12 fps`, q=70) at `public/media/v1/frame-001.webp`..`frame-120.webp` + `poster.webp` | Home Hero Cinematic Chapter (`V1`, muted) | Derived from user-provided clip; 7.98 MB sequence |
| V2 Kitchen Preparation | `Chef_preparing_pizza_and_food_75266672_1080p.mp4` (10.0s, 24fps, 1920×1080) | 16:9 (`1152×648` frames, `1600×900` poster) | 120 WebP frames (`12 fps`, q=70) at `public/media/v2/frame-001.webp`..`frame-120.webp` + `poster.webp` | Home Kitchen Zigzag Chapter (`V2`, muted) | Derived from user-provided clip; 4.70 MB sequence |
| V3 Family Dining | `Family_dining_at_restaurant_a74420b8_1080p.mp4` (10.0s, 24fps, 1920×1080) | 16:9 (`1152×648` frames, `1600×900` poster, `1280×720` audio MP4) | 120 WebP frames (`12 fps`, q=70) at `public/media/v3/` + `poster.webp` + `family-dining.mp4` (1.83 MB, user-triggered sound modal only) | Home Family Zigzag Chapter (`V3`) | Derived from user-provided clip; modesty & character continuity preserved |
| Gallery Stills | Extracted from V1, V2, V3 at key timestamps | 16:9 (`1280×720` WebP) | 10 stills in `public/images/gallery/` | `/gallery`, `/about`, homepage preview | Authentic frames from user-provided clips |
| Menu Item Crops | Cropped focal food shots from V2 & V3 high-res frames | ~4:3 (`≤960×720` WebP) | `public/images/menu/{pizza-signature,burger-crispy,burger-hero,shawarma-grilled,shawarma-hero,fries-golden,nuggets-crispy,wings-platter,wings-glazed,drinks-chilled}.webp` | Signature categories, `/menu`, `/menu/[slug]`, Pizza Builder | Authentic dish imagery from owner clips |

## Raw Asset Preservation
Original `.mp4`, `.zip`, and WhatsApp `.jpeg` files in the workspace root are left untouched and excluded from Git commits via `.gitignore` so repository size stays lean while `public/` holds all production-ready web media.

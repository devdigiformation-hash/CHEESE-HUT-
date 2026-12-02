# CHEESE HUT — COMPLETE CINEMATIC RESTAURANT WEBSITE
## Google Antigravity Hydrogen (High) — Autonomous Build Master Specification
**Version:** 1.0 | **Market:** Pakistan | **Currency:** PKR | **Primary language:** English (Urdu-ready) | **Delivery:** Working website, secure administration, tests, documentation, deployable source

> **EXECUTION DIRECTIVE:** You are the lead full-stack engineer, motion designer, QA engineer, and release engineer. Build and test the complete project, not a mockup or a plan. Research and inspect the workspace read-only before modifying anything. Preserve unrelated files and existing projects. Do not stop after a homepage, static prototype, or partial implementation. When information or credentials are missing, implement clearly labeled demo/disabled states and documented configuration, never invent live integrations or factual business details.

---

## 1. Business, source images and visual identity

- **Business:** Cheese Hut — Pakistani pizza, burgers, shawarma, fries, nuggets, wings and soft drinks.
- **Brand reference:** User-provided Cheese Hut exterior, kitchen, and family-dining images. Treat these three images as authoritative for restaurant architecture, logo, uniform, menu categories, colors, and character continuity. Locate the originals in the provided project assets; do not silently replace them with generic stock images.
- **Visual language:** Black/charcoal base, warm golden yellow, white, restrained red highlights, warm restaurant lighting; mid-range polished Pakistani fast-food restaurant, not an expensive international fine-dining venue.
- **Logo:** Recreate/use the reference's circular Cheese Hut logo: chef hat, pizza-slice motif, white “Cheese”, yellow “Hut”, red/yellow accents. Preserve its recognizable layout. Do not create a heavy unrelated emblem. Export optimized transparent PNG and SVG only if genuinely recreated and rights permit; do not falsely label generated art as official brand assets.
- **Identity consistency:** Exterior signage, website header, kitchen uniforms, packaging, favicon and menu graphics must not randomly change brand name, lettering, iconography or colors.
- **Developer credit:** Footer text `Made by DigiFormation` linked to `https://www.digiformation.co.uk`. DigiFormation is the website creator, **not** the restaurant's parent company or official franchisor.

### Contact configuration
- **Temporary customer contact / WhatsApp:** DigiFormation number `03215099156` (Pakistan international format `923215099156`), **requires owner verification before publication**. WhatsApp URL template: `https://wa.me/923215099156?text=<URL-encoded message>`.
- **Developer site:** `https://www.digiformation.co.uk`.
- **Restaurant address, phone, email, hours, branch location and social accounts:** Do not fabricate. Keep editable in admin settings, with clear unpublished placeholders until verified. Do not display DigiFormation's address as Cheese Hut's address.
- **WhatsApp widget:** Authentic WhatsApp icon, floating bottom-right, safe-area-aware, keyboard-accessible, prefilled contextual message (e.g., inquiry about order #), mobile and desktop. Show contact verification notice in admin; no claim of 24/7 response.

---

## 2. Non-negotiable cinematic storytelling and media

Three **separate** Google Flow/Veo clips already specified by the user. The agent must request/locate the final generated clips in the workspace; never pretend reference stills are finished video files. If missing, build stable placeholders with image/poster, correct durations, and clear replacement instructions. The clip timeline and source reference are:

| Clip | Duration | Source | Story | Audio |
|---|---:|---|---|---|
| V1 | 10 s | Cheese Hut exterior image | Full restaurant facade, entrance, smooth entry, pan left dining, pan right dining, settle on center interior | Silent / muted |
| V2 | 15 s | Cheese Hut kitchen image | Chef prepares pizza, sprinkles cheese, bakes in oven, kitchen prepares burger/shawarma/fries/wings, final food hero shot; no oversized kitchen logo | Silent / muted |
| V3 | 10 s | Cheese Hut family dining image | Father and two boys taste pizza, genuine smiles and subtle thumbs-up; mother in black niqab remains fully covered, does not eat; staff member serves; father says “Wow, amazing! Really delicious!” | Optional original spoken line if video has it; user can mute |

**V3 identity and modesty continuity:** Preserve the reference's same father, mother, two boys and male employee. Never uncover mother's face, mouth, nose, chin or hair; never show her eating. No random laughter, no overacting. Preserve all reference food and branded decor. All three videos must be visually consistent with one Cheese Hut location.

### 2.1 Scroll-driven video experience — essential

- V1 is a fullscreen hero storytelling chapter. V2 and V3 are alternating / zigzag narrative chapters with their own pinned media stages and copy panels.
- On desktop, video stage remains **pinned around the visual center**, respecting sticky header offset. On mobile, stage fits viewport safely without cropping crucial subjects; aspect-ratio-aware contain/cover strategy with focal points and adaptive typography.
- Scroll **progress drives actual video frame/time** deterministically: forward scroll advances, reverse scroll rewinds. User must scrub **all frames of each chapter** before the stage unpins; no skipping, no prematurely exiting while frames remain.
- Scroll chapters are independently addressable and reversible. Each pinned chapter has a defined start/end, progress indicator (subtle, not debug UI), adequate scroll distance, and content transitions synchronized with the frame timeline.
- Prefer robust native video time scrubbing (`currentTime`) when media seeking is reliable; for inconsistent browsers or heavy codecs, create optimized numbered WebP/AVIF/JPEG image sequences and render to canvas or image element with frame index mapped from scroll progress. Preload first/nearby frames; use progressive loading, LRU cache, `requestAnimationFrame` and cancellation of stale decode requests.
- **Do not create a 60fps set from 10s video unless performance budgets justify it.** Choose source-derived frame density after benchmarking (e.g., 12–24 fps with interpolation only if visually safe). Preserve high-quality poster stills. Avoid loading hundreds of 4K frames at once on mobile.
- Respect device pixel ratio, viewport resize, dynamic browser bars, orientation changes, low-memory devices and reduced-motion preferences. Under `prefers-reduced-motion`, replace pinned scrubbing with accessible still/video and normal page flow.
- Native page scroll remains usable; no hijacking wheel/touch, no scroll-jacking, no stuck pin, no blank stage, no excessive layout shift, no fixed element covering footer or navbar.
- Provide touch drag/swipe interactions only when they do not compete with normal scrolling; ensure reverse scrubbing works via mouse wheel, touch scroll and trackpad.
- No visible FPS counters, CH/FRAME overlays, loading debug labels, timestamps, watermarks or browser console errors.
- Videos are not background audio experiences. Muted autoplay is allowed for video playback; spoken V3 line should be user-controlled or remain muted in scroll mode. Do not autoplay spoken audio while scrubbing.
- Target smooth 60fps *UI responsiveness where hardware permits*, but never claim guaranteed 60fps video decoding on every device. Benchmark real midrange Android phones and laptop hardware.

### 2.2 Proposed narrative section order

1. Slim floating navigation with Cheese Hut logo, Menu, Our Story, Order Online, Locations, Contact, Cart.
2. V1 immersive exterior-to-interior hero; headline `Freshly Made. Happily Shared.`; two CTAs `Explore Menu` and `Order Now`.
3. Signature categories grid: Pizza, Burgers, Shawarma, Fries, Nuggets, Wings, Drinks.
4. Interactive menu highlights / featured items with real product photos and prices only when verified.
5. V2 pinned kitchen chapter, alternating left/right text panel with precise phase transitions: dough, cheese, oven, prepared meal.
6. Ingredient / food-quality section, with only substantiated claims.
7. Pizza builder and customization explainer; interactive functional selector if menu data exists.
8. V3 pinned family dining chapter; tasteful customer satisfaction copy; avoid fabricated customer quotes/reviews.
9. Order steps, delivery/pickup details, FAQs, gallery, contact, footer.

**Originality:** User's motion references establish interaction goals, not permission to copy another site's protected code, layout, animations, or assets verbatim. Create original compositions and implementation while retaining the requested scroll mechanics.

---

## 3. Full route/page inventory

Implement with React/Next.js + TypeScript and modern CSS/Tailwind, unless existing verified project architecture dictates a compatible alternative. All pages must have responsive layouts, loading/empty/error states, accessible controls and working links.

**Public**
1. `/` Home cinematic storytelling.
2. `/menu` Full searchable/filterable food catalog with categories and availability.
3. `/menu/[slug]` Food item detail with photos, options, allergens/ingredients when verified, size and add-ons.
4. `/order` Ordering hub (delivery / pickup where supported).
5. `/cart` Persistent editable cart, quantities, notes, validated totals.
6. `/checkout` Contact, order type, address/pickup, payment selection, confirmation; no fake payment success.
7. `/order/confirmation/[id]` Confirmation only for a genuinely created order.
8. `/track-order` Secure lookup by order ID + validated customer contact or authenticated account.
9. `/about` Restaurant story and verified information.
10. `/gallery` Authentic food and location photos, alt text.
11. `/contact` Inquiry form, verified contact details, WhatsApp CTA.
12. `/faq` Order, pickup, delivery, refunds and allergens, all editable.
13. `/privacy` and `/terms` Policy drafts clearly requiring legal/business review.
14. `/login`, `/register`, `/account`, `/account/orders`, `/account/profile` if customer accounts enabled.
15. `/404` and global error handling.

**Secure staff/admin**
16. `/admin` KPI overview: today's orders, open orders, sales, average order value, popular items; real data only.
17. `/admin/orders` Live order queue, statuses, search, customer notes, printing.
18. `/admin/menu` Categories, products, variants, modifiers, allergens, images, availability, prices.
19. `/admin/inventory` Optional ingredient stock and low-stock flags; don't pretend precise recipe depletion without configured recipes.
20. `/admin/customers` Privacy-aware customer directory and history.
21. `/admin/delivery` Delivery zones, fees, drivers/dispatch if business enables them.
22. `/admin/promotions` Coupons, date validity, usage limits.
23. `/admin/reports` Date range, daily/monthly/yearly, sales, tax fields if applicable, item trends; CSV/XLSX/PDF exports.
24. `/admin/content` Homepage sections, gallery, FAQ, contact settings, SEO.
25. `/admin/staff` Role-based access (owner, manager, kitchen, cashier, delivery).
26. `/admin/settings` Branch settings, business hours, WhatsApp, order policies, payment providers, media, integration credentials.

Optional staff kitchen display `/kitchen` with secure role access and order preparation queue. Do not add irrelevant enterprise complexity before core flows work.

---

## 4. Menu, product data and order logic

- Menu categories: Pizza, Burgers, Shawarma, Fries, Nuggets, Wings, Drinks; any additional categories only when owner confirms.
- **Never invent actual prices, promotional discounts, opening hours, food claims, stock, reviews, ratings or delivery coverage.** Seed illustrative records in clearly marked **DEMO** mode only; admin can publish verified records.
- Product schema: ID, slug, category, name, short/long description, verified ingredients/allergens, image/gallery, base price PKR, sizes, crust choices if relevant, spice level, extra cheese, add-ons, active/available status, prep-time estimate if configured, stock association, dietary info if verified, sort order.
- Pizza options: sizes and crust types only if enabled; modifier groups support min/max choices and price deltas; validate server-side.
- Burger/shawarma meal upgrades, fries and beverage add-ons must be driven by editable catalog, not hardcoded fictitious options.
- Cart persists across refreshes (local storage for guests; server for authenticated users). Revalidate item availability, price, quantity and modifier eligibility on checkout.
- Delivery/pickup: collect address only if delivery is enabled; calculate delivery zone and fee server-side. No imaginary live driver map.
- Order lifecycle: draft → placed → confirmed → preparing → ready → out-for-delivery (delivery only) → delivered/completed; canceled/refunded where permitted. Enforce valid transitions, timestamps and role authorization.
- Payment: cash on delivery/pickup may be configured; online payment must be disabled until approved provider credentials and real callbacks/webhooks are implemented and verified. Never collect raw card details.
- Generate unique order IDs; idempotent checkout; prevent duplicate charges and repeated order creation on retries.
- Email/SMS/WhatsApp order updates only after actual provider integration; otherwise in-app status only, with clear disclosure.
- Reviews only from verified customers if implemented; never fabricate testimonials.

---

## 5. Technical architecture and security

- Recommended stack: Next.js App Router, React, TypeScript strict mode, Tailwind CSS, lightweight motion/GSAP ScrollTrigger only if justified, Prisma or Drizzle ORM, PostgreSQL, Zod validation, secure session authentication, object storage for media, Vercel deployment.
- If no database is configured, include a runnable local development database / seeded **DEMO** data with prominent DEMO badges and a documented production migration path. Production checkout must not silently write to an in-memory mock.
- Data model: users, roles, branches, business_settings, categories, products, product_variants, modifier_groups, modifiers, inventory_items, customers, carts, cart_items, orders, order_items, payments, order_status_events, delivery_zones, promotions, content_blocks, media_assets, audit_logs, inquiries.
- Use secure password hashing or vetted auth provider; CSRF/session protections, authorization on every admin/API route, rate limits, input validation, least-privilege access, server-side totals and stock checks.
- Sensitive information in environment variables; never commit secrets or upload credentials to public repos.
- Upload controls: MIME/size validation, sanitized filenames, image optimization, signed URLs where appropriate.
- Privacy: minimum necessary customer data, consent/notice, retention and deletion controls; do not expose customer PII in public order tracking.
- Accessibility: semantic HTML, keyboard navigation, focus indicators, alt text, ARIA labels, contrast, accessible modal/dialog, reduced motion and touch targets.
- SEO: unique titles/meta, OpenGraph, JSON-LD Restaurant only with verified address/hours, sitemap, robots, canonical URLs, optimized image metadata.
- Performance: lazy loading, responsive image srcsets, code splitting, cache headers, video/image sequence asset budgets, hydration discipline, graceful network failures.

---

## 6. Design system, components and interactions

- Header: compact sticky glass/dark navigation with one Cheese Hut logo top-left (no duplicate oversized hero logo). Responsive mobile drawer, cart count, active-section indicator, high contrast.
- Cards: rounded corners, soft shadows, warm golden hover accents, crisp food photography, controlled depth and tasteful 3D parallax. Avoid excessive blur and unreadable translucent text.
- Buttons: clear labels (`Order Now`, `Customize`, `Add to Cart`, `Checkout`, `Track Order`), real actions, disabled/loading/error states.
- Home hero: use V1 reference visual; ensure pinned stage never moves beneath sticky header.
- Zigzag: alternate text/media placement for V2 and V3; maintain logical DOM order and mobile stacking.
- Menu: sticky category pills, search, filters, sort, product detail modal, dietary/allergen disclosure where verified, quick-add and cart drawer.
- Cart: item edit/remove, quantity stepper, modifiers, subtotal, delivery, discounts, grand total, checkout guardrails.
- Checkout: validated forms, Pakistan mobile format, optional city/area selection, real fee and availability validation, confirmation and order receipt.
- Floating WhatsApp: bottom-right, authentic icon, `https://wa.me/923215099156`, contextual prefilled text, no overlap with cookie banners/cart, hide when keyboard covers it.
- Footer: navigation, verified contacts, policies, `Made by DigiFormation` link, copyright and brand attribution.
- Icons: use consistent library (e.g., Lucide) and actual brand logos only with appropriate usage rights.

---

## 7. Media sourcing and permissions

- First choice: supplied Cheese Hut reference images and final Veo videos.
- Inspect actual files and media metadata before use; maintain a media manifest (`filename`, origin, license/permission, aspect ratio, dimensions, intended section).
- Do not claim downloaded internet photos are official or copyright-free. Obtain owner-supplied originals or licensed alternatives. If sourcing publicly available Cheese Hut photos, verify business identity and permission to republish.
- Original 4K if genuinely available; otherwise retain native resolution or perform clearly disclosed enhancement. No false 4K provenance.
- Provide optimized poster frames, thumbnails, responsive derivatives and fallback images. Keep original source assets unmodified in a protected folder.

---

## 8. Optional matching Android app (separate phase, not a blocker)

Once web ordering and shared API are verified, optionally produce a Flutter Android APK with the same authenticated backend, matching Cheese Hut branding and owner/kitchen operations. Owner sees real orders, menu availability, customers, reports and notifications, not separate fake app data. Include build instructions, tests, and APK signing guidance; do not claim an APK was built without a successful build artifact. Website remains the primary deliverable.

---

## 9. Implementation phases and acceptance gates

**Phase 0 — Read-only audit:** Inventory workspace, identify uploaded image/video assets, detect framework and dependencies, document constraints and preserve unrelated files.

**Phase 1 — Foundation:** Project setup, typography/colors, responsive shell, logo, navigation, footer, routes, config and database schema.

**Phase 2 — Cinematic engine:** Implement V1/V2/V3 chapters with actual scroll-progress-driven frame/time mapping, sticky offset, reverse scrubbing, loading, poster fallback and reduced motion. Verify all frames can be reached in both directions on desktop and mobile.

**Phase 3 — Commerce:** Real menu CRUD, item options, cart, checkout, order creation, order statuses, secure tracking, customer accounts where enabled.

**Phase 4 — Admin:** Role-based dashboards, order management, content/menu management, editable contact, delivery settings, reports and exports.

**Phase 5 — QA:** Automated tests and real-browser end-to-end tests, mobile device tests, accessibility, SEO, performance and security review.

**Phase 6 — Release:** Environment sample, database migrations, seed/demo instructions, deployment config for Vercel, admin bootstrap instructions, README, verified production checklist.

### Mandatory test matrix

1. Desktop Chromium/Firefox/WebKit; Android Chrome at narrow widths; tablet portrait/landscape.
2. Scroll V1 forward to last frame; reverse to first frame; repeated 5 times without blank frames.
3. Scroll V2 and V3 similarly; verify pinned start/end and zigzag copy synchronization.
4. Slow network and missing video: poster remains, content readable, page scroll usable.
5. Resize/orientation change mid-scroll: stage remeasures, no clipped content or skipped chapters.
6. Reduced motion: page remains usable with stills and accessible CTAs.
7. Menu search/filter/variant pricing; cart quantity/edit/remove; reload persistence.
8. Checkout creates exactly one real order; server-calculated totals; invalid items rejected.
9. Track-order cannot disclose other customers' data.
10. Admin unauthorized access denied; role restrictions enforced; audit logs populated.
11. Order transitions and kitchen queue reflect actual backend state.
12. Exports match filtered date ranges and numeric totals; PDF/XLSX/CSV files open correctly.
13. WhatsApp link opens intended verified number and contextual message; verify before publishing.
14. Keyboard and screen-reader navigation; focus trap/escape on modals.
15. No broken routes, 404 assets, console errors, layout overflow, debug overlays or placeholder claims in production.

### Definition of DONE

- All declared core pages are implemented and reachable; navigation and actions work.
- Three cinematic chapters scrub correctly forward and backward, with verified media or honest placeholders.
- Public ordering works end-to-end against a real database in configured mode; no fake checkout success.
- Admin can maintain menu, orders, content and contact details without code edits.
- Responsive and accessibility checks pass; build/lint/typecheck/tests pass.
- Project includes a test report listing actual commands, browsers, outcomes, unresolved issues and screenshots where possible.
- Production launch remains **blocked** until Cheese Hut owner confirms logo/media rights, restaurant address, contact number, menu/prices, hours, delivery rules, policies and payment setup.

---

## 10. Required handoff files

Produce in the project root:

- `README.md` — setup, run, test, deploy and architecture.
- `.env.example` — names only, no credentials.
- `MEDIA_MANIFEST.md` — source files, rights and replacement notes.
- `SCROLL_ENGINE.md` — mapping, pin geometry, performance and fallback strategy.
- `CONTENT_VERIFICATION.md` — owner facts awaiting verification.
- `TEST_REPORT.md` — real evidence, pass/fail, browser/device coverage.
- `DEPLOYMENT_CHECKLIST.md` — Vercel + database + media configuration.
- `CHANGELOG.md` — all meaningful implementation decisions.

**Final instruction to Antigravity Hydrogen (High):** Execute autonomously with reasonable engineering judgment, inspect and implement rather than only describe. Do not alter unrelated projects. Never hide missing media, API keys, contact verification or unimplemented features. Deliver a working, testable Cheese Hut restaurant website with distinctive original design, three smooth scroll-driven video chapters, genuine order management and secure administration.

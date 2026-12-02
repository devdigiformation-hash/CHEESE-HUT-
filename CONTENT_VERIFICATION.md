# Content Verification Checklist — Owner Sign-Off Required

Commercial launch of **Cheese Hut** remains **blocked** until the restaurant owner reviews and confirms every placeholder/DEMO item below. All items marked below are transparently labeled on the website and editable inside `/admin` without code changes.

| Item | Current Value in Seed / Config | Status | Where to Update |
|---|---|---|---|
| Temporary WhatsApp Number | `03215099156` (`923215099156` — temporary DigiFormation support line) | **Pending Owner Verification** | `/admin/settings` |
| Branch Street Address | `Branch address pending owner confirmation` | **Pending Owner Verification** | `/admin/settings` |
| Operating Hours | `Hours pending owner confirmation` | **Pending Owner Verification** | `/admin/settings` |
| Official Phone & Email | `Pending owner verification` | **Pending Owner Verification** | `/admin/settings` |
| Menu Items, Variants & PKR Prices | 14 seeded **DEMO** items (`isDemo: true`, `isVerified: false`) | **Illustrative DEMO Pricing** | `/admin/menu` |
| Delivery Zones & Fees | 3 **DEMO** zones (`PKR 150 / 220 / 320`) | **Illustrative DEMO Fees** | `/admin/delivery` |
| Promo Codes | `WELCOME10` (10% off), `FAMILY250` (PKR 250 off) | **Illustrative DEMO Coupons** | `/admin/promotions` |
| Online Payment Gateway | Disabled (`Cash on Delivery / Pickup` active only) | **Disabled until merchant credentials added** | `.env` + `/admin/settings` |
| Privacy & Terms Policies | Draft templates requiring Pakistani business & legal review | **Draft** | `/privacy`, `/terms`, `/admin/content` |
| Brand Logo & Video Rights | Derived from user-uploaded assets (`WhatsApp Image...jpeg`, V1/V2/V3 `.mp4`) | **Pending Commercial Release Confirmation** | `MEDIA_MANIFEST.md` |
| Developer Attribution | `Made by DigiFormation` (`https://www.digiformation.co.uk`) | **Verified Attribution** (Website creator, not parent company/franchisor) | Footer |

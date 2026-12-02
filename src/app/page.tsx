import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChefHat,
  Clock,
  MapPin,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Store,
  Truck,
} from "lucide-react";
import {
  ScrollVideoChapter,
  type StoryPhase,
} from "@/components/cinematic/ScrollVideoChapter";
import { PizzaBuilder } from "@/components/home/PizzaBuilder";
import { ProductCard } from "@/components/menu/ProductCard";
import { BRAND_CONFIG, buildWhatsAppUrl } from "@/lib/config";
import { getDatabaseMode } from "@/lib/db";
import {
  getBusinessSettings,
  getCategories,
  getDeliveryZones,
  getFaqs,
  getModifierGroups,
  getProducts,
} from "@/lib/db/repository";

export const dynamic = "force-dynamic";

const V1_PHASES: StoryPhase[] = [
  {
    start: 0,
    end: 0.34,
    eyebrow: "Chapter 01 • Exterior Arrival",
    badge: "Pizza • Burgers • Shawarma",
    title: "Freshly Made. Happily Shared.",
    body: "Step up to Cheese Hut at dusk — glowing golden trims, warm kitchen aroma, and a full menu built for families and late-evening cravings.",
  },
  {
    start: 0.34,
    end: 0.68,
    eyebrow: "Chapter 01 • Smooth Entry",
    badge: "Good Food, Good Mood",
    title: "Walk Through Our Open Doors.",
    body: "Follow our uniformed team inside into a warm, brightly lit Pakistani dining hall designed around clean comfort and unhurried meals.",
  },
  {
    start: 0.68,
    end: 1.0,
    eyebrow: "Chapter 01 • Dining Hall",
    badge: "Dine-In • Pickup • Delivery",
    title: "Your Table Is Always Ready.",
    body: "From solo crispy burgers to family pizza spreads, every plate moves straight from our open kitchen to your table.",
  },
];

const V2_PHASES: StoryPhase[] = [
  {
    start: 0,
    end: 0.24,
    eyebrow: "Chapter 02 • Phase 1 of 4",
    badge: "Hand-Stretched Dough",
    title: "Crafted Fresh From Dough Up.",
    body: "Gloved kitchen prep begins on chilled stainless steel counters — hand-stretched dough dressed with spiced chicken, crisp peppers, mushrooms, and olives.",
  },
  {
    start: 0.24,
    end: 0.48,
    eyebrow: "Chapter 02 • Phase 2 of 4",
    badge: "Generous Cheese",
    title: "Layered With Shredded Mozzarella.",
    body: "Every pie earns its name with an even snowfall of golden-melting mozzarella cheese before meeting the oven peel.",
  },
  {
    start: 0.48,
    end: 0.72,
    eyebrow: "Chapter 02 • Phase 3 of 4",
    badge: "Brick Flame Oven",
    title: "Blistered Inside The Flame Oven.",
    body: "High radiant brick-oven heat turns the crust crisp and blistered while bubbling mozzarella across every slice.",
  },
  {
    start: 0.72,
    end: 1.0,
    eyebrow: "Chapter 02 • Phase 4 of 4",
    badge: "Hot Pass Plating",
    title: "Pizza, Burgers, Shawarma, Fries & Wings.",
    body: "Crispy zinger-style burgers, grill-marked chicken shawarmas, golden potato fries, and glazed wings meet at the pass ready for service.",
  },
];

const V3_PHASES: StoryPhase[] = [
  {
    start: 0,
    end: 0.42,
    eyebrow: "Chapter 03 • Table Service",
    badge: "Warm Hospitality",
    title: "Brought Piping Hot To Your Family.",
    body: "Our serving staff delivers crisp wood-board pizzas alongside golden nuggets, glazed wings, fries, burgers, shawarma wraps, and chilled drinks.",
  },
  {
    start: 0.42,
    end: 1.0,
    eyebrow: "Chapter 03 • Shared Happiness",
    badge: "Respectful Family Space",
    title: "Modest Comfort. Real Smiles.",
    body: "Designed for Pakistani families — respectful seating, generous portions worth sharing together, and consistent flavor across every visit.",
  },
];

export default async function HomePage() {
  const [categories, allProducts, modifierGroups, zones, faqs, settings] =
    await Promise.all([
      getCategories(false),
      getProducts({ includeInactive: false }),
      getModifierGroups(false),
      getDeliveryZones(false),
      getFaqs(),
      getBusinessSettings(),
    ]);

  const dbMode = getDatabaseMode();
  const featuredProducts = allProducts.filter((p) => p.isFeatured).slice(0, 6);
  const pizzaProducts = allProducts.filter((p) => p.categorySlug === "pizza");
  const waHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Assalam-o-Alaikum Cheese Hut! I would like to inquire about ordering."
  );

  return (
    <div className="bg-[#09090B]">
      {/* 1 & 2. V1 Fullscreen Hero Scroll-Driven Chapter */}
      <ScrollVideoChapter
        id="chapter-exterior"
        chapterTitle="Cheese Hut Exterior to Interior Walkthrough"
        framePrefix="/media/v1/frame-"
        totalFrames={120}
        posterUrl="/media/v1/poster.webp"
        phases={V1_PHASES}
        layout="hero"
        focalPoint={{ x: 0.5, y: 0.45 }}
        isHero
        primaryCta={{ label: "Explore Menu", href: "/menu" }}
        secondaryCta={{ label: "Order Now", href: "/order" }}
      />

      {/* Transparent Pre-Launch Verification Strip */}
      <div className="border-y border-amber-400/20 bg-amber-400/[0.06] px-4 py-3 text-center text-xs text-amber-200">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-2">
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
          <span>
            <strong>{dbMode.isDemoMode ? "DEMO PREVIEW:" : "VERIFICATION NOTICE:"}</strong>{" "}
            {settings.noticeText}
          </span>
          <Link
            href="/admin/settings"
            className="font-bold text-amber-300 underline decoration-amber-400/50 underline-offset-4 hover:text-white"
          >
            Owner Settings
          </Link>
        </div>
      </div>

      {/* 3. Signature Categories Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Seven Core Specialties
            </span>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
              Explore Our Signature Menu
            </h2>
          </div>
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 text-sm font-bold text-amber-300 hover:text-amber-200"
          >
            View Complete Catalog <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/menu?category=${cat.slug}`}
              className="ch-card group flex flex-col overflow-hidden rounded-2xl transition duration-300 hover:-translate-y-1 hover:border-amber-400/50"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-black">
                <img
                  src={cat.imageUrl || "/images/menu/pizza-signature.webp"}
                  alt={cat.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
              </div>
              <div className="p-3 text-center">
                <h3 className="text-sm font-extrabold text-white group-hover:text-amber-300">
                  {cat.name}
                </h3>
                <p className="mt-0.5 text-[11px] text-zinc-400">Browse items</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Interactive Menu Highlights */}
      <section className="border-t border-white/10 bg-[#0D0D12] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
                Guest Favorites • Illustrative PKR Demo Rates
              </span>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
                Featured Kitchen Highlights
              </h2>
            </div>
            <Link
              href="/order"
              className="ch-gold-gradient inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold text-black"
            >
              Start Full Order <ShoppingBag className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. V2 Pinned Kitchen Scroll Chapter (Alternating Left Panel) */}
      <ScrollVideoChapter
        id="chapter-kitchen"
        chapterTitle="Cheese Hut Kitchen Preparation & Oven Baking"
        framePrefix="/media/v2/frame-"
        totalFrames={120}
        posterUrl="/media/v2/poster.webp"
        phases={V2_PHASES}
        layout="zigzag-left"
        focalPoint={{ x: 0.5, y: 0.5 }}
        primaryCta={{ label: "Customize Pizza", href: "#pizza-builder" }}
      />

      {/* 6. Substantiated Kitchen & Food Standards */}
      <section className="border-y border-white/10 bg-[#0C0C10] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Substantiated Kitchen Discipline
            </span>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
              Clean Prep. Honest Flame. Hot Serve.
            </h2>
            <p className="mt-3 text-sm text-zinc-400 sm:text-base">
              What you see in our kitchen frames is how every plate is prepared — gloved stations, fresh-stretched dough, and high-heat baking without shortcuts.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <div className="ch-card rounded-2xl p-6">
              <ChefHat className="h-8 w-8 text-amber-400" />
              <h3 className="mt-4 text-lg font-extrabold text-white">
                Gloved Stainless Prep
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Dedicated prep benches, food-grade black prep gloves, and clear ingredient separation across dough, grill, and fryer stations.
              </p>
            </div>
            <div className="ch-card rounded-2xl p-6">
              <Sparkles className="h-8 w-8 text-amber-400" />
              <h3 className="mt-4 text-lg font-extrabold text-white">
                Stone-Baked Mozzarella Melt
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Pizza bases are hand-dressed and slid straight into the brick flame oven so crust edges blister crisp while cheese melts evenly.
              </p>
            </div>
            <div className="ch-card rounded-2xl p-6">
              <CheckCircle2 className="h-8 w-8 text-amber-400" />
              <h3 className="mt-4 text-lg font-extrabold text-white">
                Transparent Allergen & Verification Notes
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Every menu detail lists core ingredients and allergens honestly. Commercial claims await formal owner verification before launch.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Interactive Pizza Builder */}
      <section id="pizza-builder" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <PizzaBuilder pizzas={pizzaProducts} modifierGroups={modifierGroups} />
      </section>

      {/* 8. V3 Pinned Family Dining Scroll Chapter (Opposite Right Panel) */}
      <ScrollVideoChapter
        id="chapter-family"
        chapterTitle="Cheese Hut Family Dining Experience"
        framePrefix="/media/v3/frame-"
        totalFrames={120}
        posterUrl="/media/v3/poster.webp"
        phases={V3_PHASES}
        layout="zigzag-right"
        focalPoint={{ x: 0.5, y: 0.45 }}
        optionalAudioVideoUrl="/media/v3/family-dining.mp4"
        optionalAudioButtonLabel="Watch Family Clip With Audio"
        primaryCta={{ label: "Order Family Feast", href: "/menu/cheese-hut-family-feast-combo" }}
      />

      {/* 9. Order Steps, Delivery/Pickup, Gallery & FAQs */}
      <section className="border-t border-white/10 bg-[#0D0D12] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Order Steps & Delivery Info */}
            <div className="space-y-6 lg:col-span-6">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
                Seamless Ordering
              </span>
              <h2 className="text-3xl font-black text-white">
                From Oven to Doorstep or Counter Pickup
              </h2>
              <div className="space-y-4">
                {[
                  {
                    step: "01",
                    title: "Customize Your Order",
                    desc: "Pick pizza sizes, stuffed crust, crispy burgers, shawarmas, fries, nuggets, or wings in PKR.",
                    icon: ShoppingBag,
                  },
                  {
                    step: "02",
                    title: "Choose Delivery Zone or Self-Pickup",
                    desc: "Server-verified delivery fees by zone or zero-fee counter pickup. Pay Cash on Delivery / Pickup.",
                    icon: Truck,
                  },
                  {
                    step: "03",
                    title: "Track Every Kitchen Stage",
                    desc: "Follow Placed → Confirmed → Preparing → Ready → Out for Delivery securely with your Order ID & phone.",
                    icon: Store,
                  },
                ].map((s) => (
                  <div key={s.step} className="ch-card flex gap-4 rounded-2xl p-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 font-black text-amber-300">
                      {s.step}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">{s.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-400">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Active Delivery Zones & Contact Notice */}
            <div id="locations" className="space-y-6 lg:col-span-6">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
                Delivery Zones & Branch Verification
              </span>
              <h2 className="text-3xl font-black text-white">
                Service Coverage & Temporary WhatsApp
              </h2>

              <div className="ch-card space-y-3 rounded-2xl p-5">
                {zones.map((z) => (
                  <div
                    key={z.id}
                    className="flex items-center justify-between border-b border-white/10 pb-3 last:border-b-0 last:pb-0"
                  >
                    <div>
                      <p className="text-sm font-bold text-white">{z.name}</p>
                      <p className="text-xs text-zinc-400">
                        {z.city} • Est. {z.estMinutes} mins • Min order PKR{" "}
                        {z.minOrderPkr.toLocaleString("en-PK")}
                      </p>
                    </div>
                    <span className="rounded-lg bg-amber-400/15 px-3 py-1 text-xs font-extrabold text-amber-300">
                      PKR {z.feePkr}
                    </span>
                  </div>
                ))}
              </div>

              <div className="ch-card space-y-3 rounded-2xl p-5 text-xs text-zinc-300">
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <span>
                    <strong>Branch Address:</strong> {settings.address} (Owner verification required)
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <span>
                    <strong>Opening Hours:</strong> {settings.openingHours}
                  </span>
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-black text-[#052E16]"
                  >
                    WhatsApp ({BRAND_CONFIG.defaultWhatsAppLocal})
                  </a>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
                  >
                    Contact & Inquiry Form
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Authentic Restaurant Gallery Preview */}
          <div className="mt-16">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-black text-white">Inside Cheese Hut</h2>
              <Link href="/gallery" className="text-sm font-bold text-amber-300 hover:text-amber-200">
                View All Photos →
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { src: "/images/gallery/exterior-facade.webp", alt: "Cheese Hut evening storefront exterior" },
                { src: "/images/gallery/interior-dining.webp", alt: "Cheese Hut warm dining hall with Good Food Good Mood wall" },
                { src: "/images/gallery/wood-oven.webp", alt: "Pizza baking in Cheese Hut flame brick oven" },
                { src: "/images/gallery/family-dining.webp", alt: "Family enjoying pizza, burgers, shawarma, and wings at Cheese Hut" },
              ].map((img) => (
                <Link
                  key={img.src}
                  href="/gallery"
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-black"
                >
                  <img
                    src={img.src}
                    alt={img.alt}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </Link>
              ))}
            </div>
          </div>

          {/* FAQs Teaser */}
          <div className="mt-16 rounded-3xl border border-white/10 bg-black/40 p-6 sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black text-white">Common Questions</h2>
                <p className="text-xs text-zinc-400">
                  Verified policies, demo disclosures, delivery & allergens.
                </p>
              </div>
              <Link href="/faq" className="text-sm font-bold text-amber-300 hover:text-amber-200">
                All FAQs →
              </Link>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {faqs.slice(0, 3).map((faq) => (
                <div key={faq.id} className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                  <h3 className="text-sm font-bold text-white">{faq.question}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

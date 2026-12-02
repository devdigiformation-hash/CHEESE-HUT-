import React from "react";
import { ShieldAlert } from "lucide-react";

export const metadata = {
  title: "Gallery",
  description: "Authentic Cheese Hut storefront, open kitchen, brick flame oven, food spread, and family dining moments.",
};

const GALLERY_ITEMS = [
  { src: "/images/gallery/exterior-facade.webp", title: "Evening Storefront", caption: "Cheese Hut storefront facade with illuminated signage and menu pillar.", category: "Exterior" },
  { src: "/images/gallery/entrance-walkthrough.webp", title: "Open Entrance", caption: "Welcoming glass double doors into the main dining hall.", category: "Interior" },
  { src: "/images/gallery/interior-dining.webp", title: "Good Food Good Mood Hall", caption: "Spacious family seating under warm amber lighting.", category: "Interior" },
  { src: "/images/gallery/chef-prep.webp", title: "Gloved Kitchen Prep", caption: "Uniformed chef preparing hand-stretched pizza dough.", category: "Kitchen" },
  { src: "/images/gallery/cheese-sprinkle.webp", title: "Mozzarella Layering", caption: "Shredded mozzarella applied generously across chicken and crisp veggies.", category: "Kitchen" },
  { src: "/images/gallery/wood-oven.webp", title: "Brick Flame Oven", caption: "Stone-baked blistered crust straight from radiant brick flames.", category: "Kitchen" },
  { src: "/images/gallery/burger-shawarma.webp", title: "Burgers & Shawarma", caption: "Crispy zinger chicken burger alongside grilled chicken shawarma wraps.", category: "Food" },
  { src: "/images/gallery/kitchen-spread.webp", title: "Hot Pass Spread", caption: "Pizza, burgers, shawarma, golden fries, and glazed wings plated together.", category: "Food" },
  { src: "/images/gallery/family-serve.webp", title: "Family Table Serve", caption: "Server delivering fresh pizza to a family table.", category: "Dining" },
  { src: "/images/gallery/family-dining.webp", title: "Shared Happiness", caption: "Family enjoying a full Cheese Hut spread together.", category: "Dining" },
];

export default function GalleryPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Authentic Visual Archive
          </span>
          <h1 className="mt-2 text-3xl font-black text-white sm:text-5xl">
            Cheese Hut Gallery
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">
            Every photograph below is extracted directly from Cheese Hut&apos;s verified storefront, kitchen, and family dining media assets.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3.5 py-2 text-xs text-amber-200">
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
          <span>Commercial media release pending final owner sign-off</span>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {GALLERY_ITEMS.map((item) => (
          <figure key={item.src} className="ch-card overflow-hidden rounded-2xl">
            <img
              src={item.src}
              alt={item.caption}
              loading="lazy"
              className="aspect-[16/10] w-full object-cover"
            />
            <figcaption className="p-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                {item.category}
              </span>
              <h2 className="mt-1 text-base font-extrabold text-white">{item.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">{item.caption}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

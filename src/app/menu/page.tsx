import React from "react";
import type { Metadata } from "next";
import { MenuCatalogClient } from "@/components/menu/MenuCatalogClient";
import { getCategories, getProducts } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Full Menu",
  description:
    "Browse Cheese Hut's Pakistani pizza, crispy burgers, shawarma wraps, golden fries, nuggets, glazed wings, and chilled soft drinks.",
};

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const [categories, products] = await Promise.all([
    getCategories(false),
    getProducts({ includeInactive: false }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Cheese Hut Kitchen Catalog
          </span>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-5xl">
            Full Menu
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">
            Search, filter, customize crust/sizes/add-ons, and add directly to your cart. Items marked DEMO display illustrative PKR rates awaiting owner verification.
          </p>
        </div>
      </div>

      <MenuCatalogClient
        categories={categories}
        products={products}
        initialCategory={params.category}
      />
    </div>
  );
}

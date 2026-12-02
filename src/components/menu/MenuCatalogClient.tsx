"use client";

import React, { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { CategoryDTO, ProductDTO } from "@/lib/types";
import { ProductCard } from "./ProductCard";

export function MenuCatalogClient({
  categories,
  products,
  initialCategory,
}: {
  categories: CategoryDTO[];
  products: ProductDTO[];
  initialCategory?: string;
}) {
  const [selectedCat, setSelectedCat] = useState(initialCategory || "all");
  const [search, setSearch] = useState("");
  const [spiceFilter, setSpiceFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"sortOrder" | "priceLow" | "priceHigh">("sortOrder");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => {
        if (selectedCat !== "all" && p.categorySlug !== selectedCat) return false;
        if (spiceFilter !== "all" && p.spiceLevel !== spiceFilter) return false;
        if (q) {
          const hay = `${p.name} ${p.shortDesc} ${p.categoryName} ${p.ingredientsText}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "priceLow") return a.basePricePkr - b.basePricePkr;
        if (sortBy === "priceHigh") return b.basePricePkr - a.basePricePkr;
        return a.sortOrder - b.sortOrder;
      });
  }, [products, selectedCat, search, spiceFilter, sortBy]);

  return (
    <div className="space-y-8">
      {/* Sticky Filter Bar */}
      <div className="sticky top-[68px] z-20 -mx-4 border-y border-white/10 bg-[#09090B]/90 px-4 py-4 backdrop-blur-md sm:mx-0 sm:rounded-2xl sm:border sm:px-5">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2 pb-3">
          <button
            type="button"
            onClick={() => setSelectedCat("all")}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              selectedCat === "all"
                ? "ch-gold-gradient text-black"
                : "border border-white/15 bg-white/5 text-zinc-300 hover:bg-white/10"
            }`}
          >
            All Items ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCat(cat.slug)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                selectedCat === cat.slug
                  ? "ch-gold-gradient text-black"
                  : "border border-white/15 bg-white/5 text-zinc-300 hover:bg-white/10"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Search & Sort Row */}
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              aria-label="Search menu items"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search pizza, zinger, shawarma, fries, wings..."
              className="w-full rounded-xl border border-white/15 bg-black/50 py-2.5 pr-9 pl-10 text-sm text-white placeholder:text-zinc-500"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 md:col-span-3">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-zinc-400" />
            <select
              aria-label="Filter by spice level"
              value={spiceFilter}
              onChange={(e) => setSpiceFilter(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#121217] px-3 py-2.5 text-xs font-semibold text-white"
            >
              <option value="all">All Spice Levels</option>
              <option value="none">No Spice</option>
              <option value="mild">Mild</option>
              <option value="medium">Medium</option>
              <option value="hot">Hot</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Sort menu items"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full rounded-xl border border-white/15 bg-[#121217] px-3 py-2.5 text-xs font-semibold text-white"
            >
              <option value="sortOrder">Sort: Featured</option>
              <option value="priceLow">Price: Low to High (PKR)</option>
              <option value="priceHigh">Price: High to Low (PKR)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="ch-card rounded-2xl p-12 text-center">
          <p className="text-lg font-bold text-white">No matching menu items found</p>
          <p className="mt-1 text-sm text-zinc-400">
            Try clearing your search or switching back to all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCat("all");
              setSearch("");
              setSpiceFilter("all");
            }}
            className="ch-gold-gradient mt-4 rounded-xl px-5 py-2.5 text-xs font-bold text-black"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

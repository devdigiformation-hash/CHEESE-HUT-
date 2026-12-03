"use client";

import React from "react";
import Link from "next/link";
import { Plus, Flame, ArrowUpRight } from "lucide-react";
import { formatPkr } from "@/lib/config";
import type { ProductDTO } from "@/lib/types";
import { useCart } from "../cart/CartProvider";

export function ProductCard({ product }: { product: ProductDTO }) {
  const { addItem } = useCart();
  const defaultVariant =
    product.variants.find((v) => v.isDefault) ?? product.variants[0];
  const displayPrice =
    product.basePricePkr + (defaultVariant?.priceDeltaPkr ?? 0);

  const handleQuickAdd = () => {
    if (!product.available) return;
    addItem({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      imageUrl: product.imageUrl,
      variantId: defaultVariant?.id,
      variantName: defaultVariant?.name,
      spiceLevel: product.spiceLevel,
      modifiers: [],
      unitPricePkr: displayPrice,
      quantity: 1,
    });
  };

  return (
    <article
      data-testid={`product-card-${product.slug}`}
      className="ch-card group flex flex-col overflow-hidden rounded-2xl transition duration-300 hover:-translate-y-1 hover:border-amber-400/40"
    >
      <Link href={`/menu/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-black">
        <img
          src={product.imageUrl}
          alt={product.name}
          width={960}
          height={720}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-bold text-amber-300 backdrop-blur-sm">
            {product.categoryName}
          </span>
          {product.isDemo && !product.isVerified && (
            <span className="rounded-full bg-amber-400/90 px-2 py-1 text-[10px] font-black uppercase text-black">
              DEMO
            </span>
          )}
        </div>
        {!product.available && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70">
            <span className="rounded-full border border-red-500/50 bg-red-950/90 px-3 py-1 text-xs font-bold text-red-200">
              Currently Unavailable
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/menu/${product.slug}`} className="hover:text-amber-300">
            <h3 className="text-base font-extrabold text-white">{product.name}</h3>
          </Link>
          {product.spiceLevel !== "none" && (
            <span
              title={`Spice level: ${product.spiceLevel}`}
              className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-red-300"
            >
              <Flame className="h-3 w-3" />
              {product.spiceLevel}
            </span>
          )}
        </div>

        <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-zinc-400">
          {product.shortDesc}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3.5">
          <div>
            {defaultVariant && (
              <span className="block text-[10px] font-medium text-zinc-400">
                {defaultVariant.name}
              </span>
            )}
            <span className="text-base font-black text-amber-300">
              {formatPkr(displayPrice)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/menu/${product.slug}`}
              aria-label={`Customize ${product.name}`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white"
            >
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              disabled={!product.available}
              onClick={handleQuickAdd}
              data-testid={`quick-add-${product.slug}`}
              className="ch-gold-gradient inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-extrabold text-black transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

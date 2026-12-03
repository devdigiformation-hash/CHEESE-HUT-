"use client";

import React, { useState } from "react";
import { AlertTriangle, Check, Flame, Minus, Plus, ShoppingBag, ExternalLink } from "lucide-react";
import { buildWhatsAppUrl, formatPkr } from "@/lib/config";
import type { ModifierGroupDTO, ProductDTO, SpiceLevel } from "@/lib/types";
import { useCart } from "../cart/CartProvider";

export function ProductDetailClient({
  product,
  modifierGroups,
  whatsappNumber,
}: {
  product: ProductDTO;
  modifierGroups: ModifierGroupDTO[];
  whatsappNumber: string;
}) {
  const { addItem } = useCart();
  const defaultVariant =
    product.variants.find((v) => v.isDefault) ?? product.variants[0];

  const [activeImg, setActiveImg] = useState(product.imageUrl);
  const [variantId, setVariantId] = useState(defaultVariant?.id ?? "");
  const [selectedMods, setSelectedMods] = useState<string[]>([]);
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>(product.spiceLevel);
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState("");

  const activeVariant =
    product.variants.find((v) => v.id === variantId) ?? defaultVariant;

  const relevantGroups = modifierGroups.filter(
    (g) => g.appliesTo === "all" || g.appliesTo === product.categorySlug
  );

  const selectedModObjs = relevantGroups
    .flatMap((g) => g.modifiers)
    .filter((m) => selectedMods.includes(m.id));

  const unitPrice =
    product.basePricePkr +
    (activeVariant?.priceDeltaPkr ?? 0) +
    selectedModObjs.reduce((s, m) => s + m.pricePkr, 0);

  const toggleMod = (group: ModifierGroupDTO, id: string) => {
    setSelectedMods((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (group.maxSelect === 1) {
        const groupIds = new Set(group.modifiers.map((m) => m.id));
        return [...prev.filter((x) => !groupIds.has(x)), id];
      }
      const inGroup = prev.filter((x) =>
        group.modifiers.some((m) => m.id === x)
      ).length;
      if (inGroup >= group.maxSelect) return prev;
      return [...prev, id];
    });
  };

  const handleAdd = () => {
    if (!product.available) return;
    addItem({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      imageUrl: product.imageUrl,
      variantId: activeVariant?.id,
      variantName: activeVariant?.name,
      spiceLevel,
      modifiers: selectedModObjs.map((m) => ({
        id: m.id,
        name: m.name,
        pricePkr: m.pricePkr,
      })),
      unitPricePkr: unitPrice,
      quantity: qty,
      notes: notes.trim() || undefined,
    });
  };

  const waUrl = buildWhatsAppUrl(
    whatsappNumber,
    `Assalam-o-Alaikum Cheese Hut! I have a question about ${product.name} (${activeVariant?.name || "Standard"}).`
  );

  const galleryList =
    product.gallery.length > 0 ? product.gallery : [product.imageUrl];

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      {/* Photo Gallery */}
      <div className="space-y-4 lg:col-span-6">
        <div className="overflow-hidden rounded-3xl border border-white/15 bg-black">
          <img
            src={activeImg}
            alt={product.name}
            width={960}
            height={720}
            decoding="async"
            className="aspect-[4/3] w-full object-cover"
          />
        </div>
        {galleryList.length > 1 && (
          <div className="grid grid-cols-3 gap-3">
            {galleryList.map((img) => (
              <button
                key={img}
                type="button"
                onClick={() => setActiveImg(img)}
                className={`overflow-hidden rounded-xl border transition ${
                  activeImg === img
                    ? "border-amber-400 ring-2 ring-amber-400/30"
                    : "border-white/10 opacity-75 hover:opacity-100"
                }`}
              >
                <img
                  src={img}
                  alt={`${product.name} view`}
                  className="aspect-[4/3] w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product Details & Customizer */}
      <div className="space-y-6 lg:col-span-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-amber-400/35 bg-amber-400/10 px-3 py-1 text-xs font-bold text-amber-300">
              {product.categoryName}
            </span>
            {product.isDemo && !product.isVerified && (
              <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-black uppercase text-black">
                DEMO Pricing (Unverified)
              </span>
            )}
            {product.prepTimeMin && (
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs text-zinc-300">
                Est. prep ~{product.prepTimeMin} min
              </span>
            )}
          </div>
          <h1 className="text-3xl font-black text-white sm:text-4xl">
            {product.name}
          </h1>
          <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
            {product.longDesc}
          </p>
        </div>

        {/* Ingredients & Allergens */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-xs text-zinc-300">
          <p>
            <strong className="text-white">Core Ingredients:</strong>{" "}
            {product.ingredientsText || "Listed upon owner verification."}
          </p>
          <p className="mt-2 flex items-start gap-2 text-amber-200/90">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span>
              <strong>Allergens & Kitchen Notice:</strong>{" "}
              {product.allergensText || "Please verify allergens with staff before ordering."}
            </span>
          </p>
        </div>

        {/* Variants */}
        {product.variants.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-zinc-400">
              {product.variants[0]?.groupLabel || "Option"}
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {product.variants.map((v) => {
                const selected = v.id === activeVariant?.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVariantId(v.id)}
                    className={`rounded-xl border p-3 text-left transition ${
                      selected
                        ? "border-amber-400 bg-amber-400/15 text-white"
                        : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25"
                    }`}
                  >
                    <span className="block text-xs font-bold">{v.name}</span>
                    <span className="mt-0.5 block text-xs text-amber-300">
                      {formatPkr(product.basePricePkr + v.priceDeltaPkr)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Modifiers */}
        {relevantGroups.map((group) => (
          <div key={group.id}>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                {group.name}
              </p>
              <span className="text-[11px] text-zinc-500">
                {group.maxSelect === 1 ? "Choose 1" : `Up to ${group.maxSelect}`}
              </span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {group.modifiers.map((m) => {
                const checked = selectedMods.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleMod(group, m.id)}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                      checked
                        ? "border-amber-400 bg-amber-400/15 text-white"
                        : "border-white/10 bg-white/[0.03] text-zinc-300"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={`inline-flex h-4 w-4 items-center justify-center rounded border ${
                          checked
                            ? "border-amber-400 bg-amber-400 text-black"
                            : "border-white/25"
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" />}
                      </span>
                      {m.name}
                    </span>
                    <span className="text-amber-300">
                      {m.pricePkr === 0 ? "Included" : `+${formatPkr(m.pricePkr)}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {/* Spice & Notes */}
        {product.spiceLevel !== "none" && (
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
              <Flame className="h-3.5 w-3.5 text-red-400" />
              Preferred Spice Level
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(["mild", "medium", "hot"] as SpiceLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSpiceLevel(lvl)}
                  className={`rounded-lg border py-2 text-xs font-bold capitalize ${
                    spiceLevel === lvl
                      ? "border-red-500 bg-red-500/20 text-white"
                      : "border-white/10 bg-white/[0.03] text-zinc-300"
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="item-notes"
            className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-400"
          >
            Special Kitchen Instructions (Optional)
          </label>
          <input
            id="item-notes"
            type="text"
            maxLength={180}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g., extra crisp, no onions, separate sauce"
            className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500"
          />
        </div>

        {/* Qty + CTA Bar */}
        <div className="ch-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center rounded-xl border border-white/15 bg-black/50">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="px-3 py-2 text-zinc-300 hover:text-white"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[32px] text-center text-sm font-bold text-white">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(20, q + 1))}
                aria-label="Increase quantity"
                className="px-3 py-2 text-zinc-300 hover:text-white"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div>
              <span className="block text-[11px] text-zinc-400">Item Total</span>
              <span className="text-xl font-black text-amber-300">
                {formatPkr(unitPrice * qty)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={!product.available}
              onClick={handleAdd}
              data-testid="detail-add-to-cart"
              className="ch-gold-gradient inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-extrabold text-black transition hover:brightness-105 disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" />
              {product.available ? "Add to Cart" : "Out of Stock"}
            </button>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs font-semibold text-zinc-200 hover:bg-white/10"
            >
              Ask on WhatsApp <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

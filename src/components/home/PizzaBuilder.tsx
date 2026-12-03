"use client";

import React, { useMemo, useState } from "react";
import { Check, Flame, Plus, Sparkles } from "lucide-react";
import { formatPkr } from "@/lib/config";
import type { ModifierGroupDTO, ProductDTO, SpiceLevel } from "@/lib/types";
import { useCart } from "../cart/CartProvider";

export function PizzaBuilder({
  pizzas,
  modifierGroups,
}: {
  pizzas: ProductDTO[];
  modifierGroups: ModifierGroupDTO[];
}) {
  const { addItem } = useCart();
  const [selectedPizzaId, setSelectedPizzaId] = useState(pizzas[0]?.id ?? "");
  const activePizza = useMemo(
    () => pizzas.find((p) => p.id === selectedPizzaId) ?? pizzas[0],
    [pizzas, selectedPizzaId]
  );

  const defaultVariant =
    activePizza?.variants.find((v) => v.isDefault) ?? activePizza?.variants[0];
  const [variantId, setVariantId] = useState(defaultVariant?.id ?? "");
  const [selectedMods, setSelectedMods] = useState<string[]>(["mod-crust-classic"]);
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>("medium");
  const [notes, setNotes] = useState("");

  if (!activePizza) return null;

  const activeVariant =
    activePizza.variants.find((v) => v.id === variantId) ??
    activePizza.variants.find((v) => v.isDefault) ??
    activePizza.variants[0];

  const pizzaGroups = modifierGroups.filter(
    (g) => g.appliesTo === "pizza" || g.appliesTo === "all"
  );

  const selectedModObjects = pizzaGroups
    .flatMap((g) => g.modifiers)
    .filter((m) => selectedMods.includes(m.id));

  const unitPrice =
    activePizza.basePricePkr +
    (activeVariant?.priceDeltaPkr ?? 0) +
    selectedModObjects.reduce((s, m) => s + m.pricePkr, 0);

  const toggleModifier = (group: ModifierGroupDTO, modId: string) => {
    setSelectedMods((prev) => {
      const exists = prev.includes(modId);
      if (exists) {
        return prev.filter((id) => id !== modId);
      }
      if (group.maxSelect === 1) {
        const groupIds = new Set(group.modifiers.map((m) => m.id));
        return [...prev.filter((id) => !groupIds.has(id)), modId];
      }
      const inGroupCount = prev.filter((id) =>
        group.modifiers.some((m) => m.id === id)
      ).length;
      if (inGroupCount >= group.maxSelect) {
        return prev;
      }
      return [...prev, modId];
    });
  };

  const handleAdd = () => {
    addItem({
      productId: activePizza.id,
      productSlug: activePizza.slug,
      productName: activePizza.name,
      imageUrl: activePizza.imageUrl,
      variantId: activeVariant?.id,
      variantName: activeVariant?.name,
      spiceLevel,
      modifiers: selectedModObjects.map((m) => ({
        id: m.id,
        name: m.name,
        pricePkr: m.pricePkr,
      })),
      unitPricePkr: unitPrice,
      quantity: 1,
      notes: notes.trim() || `Spice: ${spiceLevel}`,
    });
  };

  return (
    <div className="ch-card overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Visual Preview */}
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-400/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              Interactive Pizza Studio
            </span>
            <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
              Build Your Stone-Baked Pizza
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Select your base flavor, diameter, crust style, extra mozzarella, and spice level.
            </p>
          </div>

          <div className="my-6 overflow-hidden rounded-2xl border border-white/10 bg-black/50">
            <img
              src={activePizza.imageUrl}
              alt={activePizza.name}
              width={960}
              height={720}
              decoding="async"
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="flex items-center justify-between border-t border-white/10 px-4 py-3">
              <div>
                <p className="text-sm font-bold text-white">{activePizza.name}</p>
                <p className="text-xs text-zinc-400">
                  {activeVariant?.name} • {spiceLevel.toUpperCase()}
                </p>
              </div>
              <div className="text-right">
                <span className="block text-[10px] font-bold uppercase text-amber-400">
                  DEMO Price
                </span>
                <span className="text-lg font-black text-amber-300">
                  {formatPkr(unitPrice)}
                </span>
              </div>
            </div>
          </div>

          <p className="text-xs text-zinc-500">
            All options and prices are driven directly from the Cheese Hut menu catalog and validated again at checkout.
          </p>
        </div>

        {/* Configurator Controls */}
        <div className="space-y-6 lg:col-span-7">
          {/* Base Flavor */}
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-400">
              1. Choose Flavor
            </label>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {pizzas.map((p) => {
                const selected = p.id === activePizza.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedPizzaId(p.id);
                      const def = p.variants.find((v) => v.isDefault) ?? p.variants[0];
                      if (def) setVariantId(def.id);
                    }}
                    className={`rounded-xl border p-3 text-left transition ${
                      selected
                        ? "border-amber-400 bg-amber-400/15 text-white"
                        : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25"
                    }`}
                  >
                    <p className="text-sm font-bold">{p.name.replace(" Pizza", "")}</p>
                    <p className="mt-1 text-xs text-amber-300">
                      From {formatPkr(p.basePricePkr)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size */}
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-400">
              2. Select Size
            </label>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {activePizza.variants.map((v) => {
                const selected = v.id === activeVariant?.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVariantId(v.id)}
                    className={`rounded-xl border px-3 py-2.5 text-center transition ${
                      selected
                        ? "border-amber-400 bg-amber-400/15 text-white"
                        : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25"
                    }`}
                  >
                    <span className="block text-xs font-bold">{v.name}</span>
                    <span className="mt-0.5 block text-[11px] text-amber-300">
                      {formatPkr(activePizza.basePricePkr + v.priceDeltaPkr)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Crust & Toppings */}
          {pizzaGroups.map((group) => (
            <div key={group.id}>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  {group.name}
                </label>
                <span className="text-[11px] text-zinc-500">
                  {group.maxSelect === 1 ? "Select 1" : `Up to ${group.maxSelect}`}
                </span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {group.modifiers.map((m) => {
                  const checked = selectedMods.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleModifier(group, m.id)}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                        checked
                          ? "border-amber-400 bg-amber-400/15 text-white"
                          : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25"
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
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
                <Flame className="h-3.5 w-3.5 text-red-400" />
                Spice Level
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["mild", "medium", "hot"] as SpiceLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSpiceLevel(lvl)}
                    className={`rounded-lg border py-2 text-xs font-bold capitalize transition ${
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
            <div>
              <label
                htmlFor="builder-notes"
                className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-400"
              >
                Kitchen Note (Optional)
              </label>
              <input
                id="builder-notes"
                type="text"
                maxLength={120}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., light sauce, extra cut slices"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-sm text-white placeholder:text-zinc-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
            <div>
              <span className="block text-xs text-zinc-400">Custom Total</span>
              <span className="text-2xl font-black text-amber-300">
                {formatPkr(unitPrice)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleAdd}
              data-testid="pizza-builder-add-btn"
              className="ch-gold-gradient inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-extrabold text-black shadow-lg transition hover:brightness-105"
            >
              <Plus className="h-4 w-4" />
              Add Custom Pizza to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

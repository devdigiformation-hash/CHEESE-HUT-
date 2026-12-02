"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Save } from "lucide-react";
import type { InventoryItemDTO } from "@/lib/types";

export function AdminInventoryClient({ initialItems }: { initialItems: InventoryItemDTO[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const updateItemQty = (id: string, qty: number) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantityOnHand: Math.max(0, qty) } : i))
    );
  };

  const handleSave = async (item: InventoryItemDTO) => {
    setSavingId(item.id);
    setMsg(null);
    const res = await fetch("/api/admin/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
    const data = await res.json();
    setSavingId(null);
    if (!res.ok) {
      setMsg(data.error || "Save failed");
    } else {
      setMsg(`Saved stock for ${item.name}`);
      router.refresh();
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3 text-xs text-zinc-300">
        Manual ingredient stock tracking with low-stock warning thresholds. Automatic per-recipe depletion is disabled unless exact recipe weights are configured.
      </div>

      {msg && <p className="text-xs font-bold text-amber-300">{msg}</p>}

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => {
          const isLow = item.quantityOnHand <= item.lowStockLevel;
          return (
            <div
              key={item.id}
              className={`ch-card rounded-2xl p-5 ${isLow ? "border-red-500/40" : ""}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono text-zinc-400">{item.sku}</span>
                  <h2 className="text-base font-extrabold text-white">{item.name}</h2>
                  <p className="text-xs text-zinc-400">
                    Low-stock threshold: {item.lowStockLevel} {item.unit}
                  </p>
                </div>
                {isLow && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-2.5 py-1 text-[11px] font-bold text-red-300">
                    <AlertTriangle className="h-3.5 w-3.5" /> Low Stock
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-center gap-3">
                <input
                  type="number"
                  min={0}
                  value={item.quantityOnHand}
                  onChange={(e) => updateItemQty(item.id, Number(e.target.value))}
                  className="w-28 rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm font-bold text-white"
                />
                <span className="text-xs text-zinc-400">{item.unit}</span>
                <button
                  type="button"
                  disabled={savingId === item.id}
                  onClick={() => handleSave(item)}
                  className="ch-gold-gradient ml-auto inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold text-black"
                >
                  <Save className="h-3.5 w-3.5" />
                  {savingId === item.id ? "Saving" : "Save"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

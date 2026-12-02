"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Save } from "lucide-react";
import type { PromotionDTO } from "@/lib/types";

export function AdminPromotionsClient({ initialPromos }: { initialPromos: PromotionDTO[] }) {
  const router = useRouter();
  const [promos, setPromos] = useState(initialPromos);
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "flat_pkr">("percent");
  const [discountValue, setDiscountValue] = useState(10);
  const [minSubtotalPkr, setMinSubtotalPkr] = useState(1500);
  const [maxUses, setMaxUses] = useState(100);
  const [msg, setMsg] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const payload = {
      id: "",
      code,
      description,
      discountType,
      discountValue,
      minSubtotalPkr,
      maxUses,
      usedCount: 0,
      startsAt: null,
      endsAt: null,
      isDemo: true,
      active: true,
    };
    const res = await fetch("/api/admin/promotions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Failed to create promotion");
    } else {
      setMsg(`Saved coupon ${code.toUpperCase()}`);
      setCode("");
      setDescription("");
      router.refresh();
    }
  };

  const toggleActive = async (p: PromotionDTO) => {
    const updated = { ...p, active: !p.active };
    const res = await fetch("/api/admin/promotions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated),
    });
    if (res.ok) {
      setPromos((prev) => prev.map((x) => (x.id === p.id ? updated : x)));
      router.refresh();
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form onSubmit={handleCreate} className="ch-card space-y-3 rounded-2xl p-5 lg:col-span-5">
        <h2 className="text-lg font-extrabold text-white">Create Promotion Code</h2>
        <input
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="CODE (e.g., SAVE15)"
          className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm uppercase text-white"
        />
        <input
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
          className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white"
        />
        <div className="grid grid-cols-2 gap-2 text-xs">
          <select
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value as "percent" | "flat_pkr")}
            className="rounded-xl border border-white/15 bg-[#121217] px-3 py-2 text-white"
          >
            <option value="percent">Percentage (%)</option>
            <option value="flat_pkr">Flat PKR</option>
          </select>
          <input
            type="number"
            min={1}
            value={discountValue}
            onChange={(e) => setDiscountValue(Number(e.target.value))}
            className="rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-white"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <label className="mb-1 block text-zinc-400">Min Subtotal (PKR)</label>
            <input
              type="number"
              min={0}
              value={minSubtotalPkr}
              onChange={(e) => setMinSubtotalPkr(Number(e.target.value))}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-zinc-400">Max Uses</label>
            <input
              type="number"
              min={1}
              value={maxUses}
              onChange={(e) => setMaxUses(Number(e.target.value))}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-white"
            />
          </div>
        </div>
        {msg && <p className="text-xs font-bold text-amber-300">{msg}</p>}
        <button
          type="submit"
          className="ch-gold-gradient inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-extrabold text-black"
        >
          <Plus className="h-4 w-4" />
          Add Coupon
        </button>
      </form>

      <div className="space-y-3 lg:col-span-7">
        {promos.map((p) => (
          <div key={p.id} className="ch-card flex items-center justify-between gap-4 rounded-2xl p-4">
            <div>
              <p className="text-base font-black text-amber-300">{p.code}</p>
              <p className="text-xs text-zinc-300">{p.description}</p>
              <p className="mt-1 text-[11px] text-zinc-400">
                Used {p.usedCount}/{p.maxUses} • Min PKR {p.minSubtotalPkr}
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleActive(p)}
              className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold ${
                p.active ? "bg-emerald-500/20 text-emerald-300" : "bg-zinc-700 text-zinc-300"
              }`}
            >
              <Save className="h-3.5 w-3.5" />
              {p.active ? "Active" : "Paused"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

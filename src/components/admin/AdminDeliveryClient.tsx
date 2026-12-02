"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import type { DeliveryZoneDTO } from "@/lib/types";

export function AdminDeliveryClient({ initialZones }: { initialZones: DeliveryZoneDTO[] }) {
  const router = useRouter();
  const [zones, setZones] = useState(initialZones);
  const [msg, setMsg] = useState<string | null>(null);

  const updateField = (id: string, patch: Partial<DeliveryZoneDTO>) => {
    setZones((prev) => prev.map((z) => (z.id === id ? { ...z, ...patch } : z)));
  };

  const saveZone = async (z: DeliveryZoneDTO) => {
    setMsg(null);
    const res = await fetch("/api/admin/delivery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(z),
    });
    const data = await res.json();
    setMsg(res.ok ? `Saved ${z.name}` : data.error || "Failed to save zone");
    if (res.ok) router.refresh();
  };

  return (
    <div className="space-y-4">
      {msg && <p className="text-xs font-bold text-amber-300">{msg}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {zones.map((z) => (
          <div key={z.id} className="ch-card space-y-3 rounded-2xl p-5">
            <input
              value={z.name}
              onChange={(e) => updateField(z.id, { name: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm font-bold text-white"
            />
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <label className="mb-1 block text-zinc-400">Fee (PKR)</label>
                <input
                  type="number"
                  value={z.feePkr}
                  onChange={(e) => updateField(z.id, { feePkr: Number(e.target.value) })}
                  className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-2 text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-zinc-400">Min Order</label>
                <input
                  type="number"
                  value={z.minOrderPkr}
                  onChange={(e) => updateField(z.id, { minOrderPkr: Number(e.target.value) })}
                  className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-2 text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-zinc-400">Est. Mins</label>
                <input
                  type="number"
                  value={z.estMinutes}
                  onChange={(e) => updateField(z.id, { estMinutes: Number(e.target.value) })}
                  className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-2 text-white"
                />
              </div>
            </div>
            <div className="flex items-center justify-between pt-2">
              <label className="inline-flex items-center gap-2 text-xs text-zinc-300">
                <input
                  type="checkbox"
                  checked={z.active}
                  onChange={(e) => updateField(z.id, { active: e.target.checked })}
                />
                Zone Active
              </label>
              <button
                type="button"
                onClick={() => saveZone(z)}
                className="ch-gold-gradient inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold text-black"
              >
                <Save className="h-3.5 w-3.5" />
                Save Zone
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

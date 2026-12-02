"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Save, ShieldAlert } from "lucide-react";
import type { BusinessSettingsDTO } from "@/lib/types";

export function AdminSettingsClient({
  initialSettings,
  isOwner,
  hasMerchantGateway,
  hasAuthSecret,
  dbDriver,
}: {
  initialSettings: BusinessSettingsDTO;
  isOwner: boolean;
  hasMerchantGateway: boolean;
  hasAuthSecret: boolean;
  dbDriver: string;
}) {
  const router = useRouter();
  const [s, setS] = useState(initialSettings);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "settings", data: s }),
    });
    const data = await res.json();
    setSaving(false);
    setMsg(res.ok ? "Settings saved." : data.error || "Save failed");
    if (res.ok) router.refresh();
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Diagnostics */}
      <div className="ch-card grid gap-4 rounded-2xl p-5 text-xs sm:grid-cols-3">
        <div>
          <p className="text-zinc-400">Active Database Driver</p>
          <p className="mt-1 font-mono font-bold uppercase text-amber-300">{dbDriver}</p>
        </div>
        <div>
          <p className="text-zinc-400">AUTH_SECRET Configured</p>
          <p className="mt-1 font-bold text-white">
            {hasAuthSecret ? "Yes (Production ready)" : "Fallback active (Set AUTH_SECRET in Vercel)"}
          </p>
        </div>
        <div>
          <p className="text-zinc-400">Online Payment Gateway</p>
          <p className="mt-1 flex items-center gap-1 font-bold text-zinc-300">
            <Lock className="h-3.5 w-3.5 text-amber-400" />
            {hasMerchantGateway ? "Credentials Present" : "Disabled (No credentials)"}
          </p>
        </div>
      </div>

      {/* Verification Warning */}
      <div className="rounded-2xl border border-amber-400/35 bg-amber-400/10 p-4 text-xs text-amber-100">
        <p className="flex items-center gap-2 font-bold text-amber-300">
          <ShieldAlert className="h-4 w-4" />
          WhatsApp & Contact Verification Notice
        </p>
        <p className="mt-1">
          Number <code>03215099156</code> is currently set as DigiFormation&apos;s temporary customer test number. Replace with Cheese Hut owner&apos;s official number and mark verified before public launch. Never mark unconfirmed branch addresses or hours as verified.
        </p>
      </div>

      <div className="ch-card space-y-5 rounded-2xl p-6">
        <h2 className="text-lg font-extrabold text-white">Branch & Contact Verification</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-zinc-300">WhatsApp Number (923XXXXXXXXX)</label>
            <input
              value={s.whatsappNumber}
              onChange={(e) => setS({ ...s, whatsappNumber: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white"
            />
            <label className="mt-1.5 inline-flex items-center gap-2 text-xs text-zinc-400">
              <input
                type="checkbox"
                checked={s.whatsappVerified}
                onChange={(e) => setS({ ...s, whatsappVerified: e.target.checked })}
              />
              Owner verified WhatsApp number
            </label>
          </div>

          <div>
            <label className="mb-1 block text-xs text-zinc-300">Opening Hours</label>
            <input
              value={s.openingHours}
              onChange={(e) => setS({ ...s, openingHours: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white"
            />
            <label className="mt-1.5 inline-flex items-center gap-2 text-xs text-zinc-400">
              <input
                type="checkbox"
                checked={s.hoursVerified}
                onChange={(e) => setS({ ...s, hoursVerified: e.target.checked })}
              />
              Owner verified hours
            </label>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-zinc-300">Branch Address</label>
            <input
              value={s.address}
              onChange={(e) => setS({ ...s, address: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white"
            />
            <label className="mt-1.5 inline-flex items-center gap-2 text-xs text-zinc-400">
              <input
                type="checkbox"
                checked={s.addressVerified}
                onChange={(e) => setS({ ...s, addressVerified: e.target.checked })}
              />
              Owner verified branch address
            </label>
          </div>
          <div>
            <label className="mb-1 block text-xs text-zinc-300">Tax Rate (%)</label>
            <input
              type="number"
              min={0}
              max={30}
              step="0.5"
              value={s.taxRatePercent}
              onChange={(e) => setS({ ...s, taxRatePercent: Number(e.target.value) })}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-5 border-t border-white/10 pt-4 text-xs text-zinc-300">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={s.deliveryEnabled}
              onChange={(e) => setS({ ...s, deliveryEnabled: e.target.checked })}
            />
            Delivery Enabled
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={s.pickupEnabled}
              onChange={(e) => setS({ ...s, pickupEnabled: e.target.checked })}
            />
            Self-Pickup Enabled
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={s.codEnabled}
              onChange={(e) => setS({ ...s, codEnabled: e.target.checked })}
            />
            Cash on Delivery / Pickup Enabled
          </label>
        </div>

        <div>
          <label className="mb-1 block text-xs text-zinc-300">Public Verification Notice</label>
          <textarea
            rows={2}
            value={s.noticeText}
            onChange={(e) => setS({ ...s, noticeText: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
          />
        </div>

        {msg && <p className="text-xs font-bold text-amber-300">{msg}</p>}

        {isOwner ? (
          <button
            type="submit"
            disabled={saving}
            className="ch-gold-gradient inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-extrabold text-black"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Branch Settings"}
          </button>
        ) : (
          <p className="text-xs text-zinc-400">
            Owner role required to update branch settings.
          </p>
        )}
      </div>
    </form>
  );
}

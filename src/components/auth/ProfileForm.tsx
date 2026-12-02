"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Save } from "lucide-react";
import type { SessionUser } from "@/lib/types";

export function ProfileForm({ user }: { user: SessionUser }) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone || "");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const res = await fetch("/api/auth/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setMsg(data.error || "Update failed");
    } else {
      setMsg("Profile saved.");
      router.refresh();
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="ch-card space-y-4 rounded-2xl p-6">
        <h2 className="text-lg font-extrabold text-white">Account Profile</h2>
        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-400">Email</label>
          <input
            disabled
            value={user.email}
            className="w-full rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-sm text-zinc-400"
          />
        </div>
        <div>
          <label htmlFor="prof-name" className="mb-1 block text-xs font-semibold text-zinc-300">
            Full Name
          </label>
          <input
            id="prof-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label htmlFor="prof-phone" className="mb-1 block text-xs font-semibold text-zinc-300">
            Pakistan Mobile
          </label>
          <input
            id="prof-phone"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        {msg && <p className="text-xs font-semibold text-amber-300">{msg}</p>}
        <button
          type="submit"
          disabled={saving}
          className="ch-gold-gradient inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold text-black"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </form>

      <button
        type="button"
        onClick={handleLogout}
        className="inline-flex items-center gap-2 rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-2.5 text-xs font-bold text-red-200 hover:bg-red-500/20"
      >
        <LogOut className="h-4 w-4" />
        Sign Out
      </button>
    </div>
  );
}

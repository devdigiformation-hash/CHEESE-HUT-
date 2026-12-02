"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, ShieldCheck } from "lucide-react";
import type { AuditLogDTO, UserRole } from "@/lib/types";

interface StaffMember {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: UserRole;
  active: boolean;
  createdAt: string;
}

export function AdminStaffClient({
  staff,
  auditLogs,
  isOwner,
}: {
  staff: StaffMember[];
  auditLogs: AuditLogDTO[];
  isOwner: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<UserRole>("kitchen");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/admin/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, phone, role, password, active: true }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Failed to add staff member");
    } else {
      setMsg("Saved staff member.");
      setName("");
      setEmail("");
      setPassword("");
      router.refresh();
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-12">
        {isOwner ? (
          <form onSubmit={handleAddStaff} className="ch-card space-y-3 rounded-2xl p-5 lg:col-span-5">
            <h2 className="text-base font-extrabold text-white">Add Staff Member (Owner Only)</h2>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Staff Full Name"
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white"
            />
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@cheesehut.pk"
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="03XX-XXXXXXX"
                className="rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white"
              />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="rounded-xl border border-white/15 bg-[#121217] px-3 py-2 text-sm text-white"
              >
                <option value="manager">Manager</option>
                <option value="kitchen">Kitchen</option>
                <option value="cashier">Cashier</option>
                <option value="delivery">Delivery</option>
                <option value="owner">Owner</option>
              </select>
            </div>
            <input
              required
              type="password"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Initial Password (min 8 chars)"
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white"
            />
            {msg && <p className="text-xs font-bold text-amber-300">{msg}</p>}
            <button
              type="submit"
              className="ch-gold-gradient inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-extrabold text-black"
            >
              <Plus className="h-4 w-4" /> Create Staff Account
            </button>
          </form>
        ) : (
          <div className="ch-card flex items-center gap-3 rounded-2xl p-5 text-xs text-zinc-400 lg:col-span-5">
            <ShieldCheck className="h-5 w-5 text-amber-400" />
            Only the Owner role may create or modify staff accounts and permissions.
          </div>
        )}

        <div className="ch-card rounded-2xl p-5 lg:col-span-7">
          <h2 className="mb-3 text-base font-extrabold text-white">Accounts & Roles</h2>
          <div className="divide-y divide-white/10 text-xs">
            {staff.map((u) => (
              <div key={u.id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="font-bold text-white">{u.name}</p>
                  <p className="text-zinc-400">{u.email}</p>
                </div>
                <span className="rounded-full bg-amber-400/15 px-3 py-1 font-bold uppercase text-amber-300">
                  {u.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Audit Logs */}
      <div className="ch-card overflow-x-auto rounded-2xl p-5">
        <h2 className="mb-4 text-base font-extrabold text-white">Recent Audit Logs</h2>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/10 uppercase text-zinc-400">
            <tr>
              <th className="p-2.5">Time</th>
              <th className="p-2.5">Actor</th>
              <th className="p-2.5">Action</th>
              <th className="p-2.5">Entity</th>
              <th className="p-2.5">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {auditLogs.map((log) => (
              <tr key={log.id}>
                <td className="p-2.5 text-zinc-400">{log.createdAt.slice(0, 19).replace("T", " ")}</td>
                <td className="p-2.5 text-white">{log.actorEmail || "system"}</td>
                <td className="p-2.5 font-mono text-amber-300">{log.action}</td>
                <td className="p-2.5 text-zinc-300">
                  {log.entityType}:{log.entityId}
                </td>
                <td className="p-2.5 font-mono text-[11px] text-zinc-400">{log.detailsJson}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

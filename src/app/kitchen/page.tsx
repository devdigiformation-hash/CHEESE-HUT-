import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { KitchenDisplayClient } from "@/components/admin/KitchenDisplayClient";
import { canAccessKitchen, getSessionUser } from "@/lib/auth";
import { listOrders } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export default async function KitchenPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/kitchen");

  if (!canAccessKitchen(user.role)) {
    return (
      <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-4 text-center">
        <ShieldAlert className="h-12 w-12 text-red-400" />
        <h1 className="mt-4 text-2xl font-black text-white">403 — Kitchen Access Required</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Only kitchen, manager, or owner accounts may operate the Kitchen Display System.
        </p>
      </div>
    );
  }

  const orders = await listOrders({ limit: 80 });

  return (
    <div className="min-h-screen bg-[#070709] p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Live KDS Station
          </span>
          <h1 className="mt-1 text-3xl font-black text-white">Kitchen Display System</h1>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Admin Dashboard
          </Link>
        </div>
      </div>

      <KitchenDisplayClient initialOrders={orders} />
    </div>
  );
}

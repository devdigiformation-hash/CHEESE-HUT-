import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Package, UserCheck, ShieldCheck } from "lucide-react";
import { getSessionUser, isStaffRole } from "@/lib/auth";
import { listOrders } from "@/lib/db/repository";
import { ORDER_STATUS_LABELS, formatPkr } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/account");

  const orders = await listOrders({ userId: user.id, limit: 10 });

  return (
    <div className="mx-auto max-w-5xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Customer Portal
          </span>
          <h1 className="mt-1 text-3xl font-black text-white">Welcome, {user.name}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/account/orders" className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-white">
            All Orders
          </Link>
          <Link href="/account/profile" className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-white">
            Edit Profile
          </Link>
          {isStaffRole(user.role) && (
            <Link href="/admin" className="ch-gold-gradient inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold text-black">
              <ShieldCheck className="h-4 w-4" />
              Staff Admin
            </Link>
          )}
        </div>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2">
        <div className="ch-card rounded-2xl p-5">
          <UserCheck className="h-6 w-6 text-amber-400" />
          <p className="mt-3 text-sm font-bold text-white">{user.email}</p>
          <p className="text-xs text-zinc-400">
            Role: <span className="uppercase text-amber-300">{user.role}</span> • Phone:{" "}
            {user.phone || "Not set"}
          </p>
        </div>
        <div className="ch-card rounded-2xl p-5">
          <Package className="h-6 w-6 text-amber-400" />
          <p className="mt-3 text-2xl font-black text-white">{orders.length}</p>
          <p className="text-xs text-zinc-400">Recent orders linked to your account</p>
        </div>
      </div>

      <div className="ch-card rounded-2xl p-6">
        <h2 className="mb-4 text-lg font-extrabold text-white">Recent Orders</h2>
        {orders.length === 0 ? (
          <p className="text-sm text-zinc-400">
            You haven&apos;t placed an order while signed in yet.{" "}
            <Link href="/menu" className="font-bold text-amber-300 underline">
              Explore Menu
            </Link>
          </p>
        ) : (
          <div className="divide-y divide-white/10">
            {orders.map((o) => (
              <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-sm">
                <div>
                  <Link href={`/order/confirmation/${o.id}`} className="font-bold text-white hover:text-amber-300">
                    #{o.orderNumber}
                  </Link>
                  <p className="text-xs text-zinc-400">
                    {new Date(o.createdAt).toLocaleString()} • {o.items.length} item(s)
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-300">
                    {ORDER_STATUS_LABELS[o.status]}
                  </span>
                  <span className="font-black text-white">{formatPkr(o.totalPkr)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

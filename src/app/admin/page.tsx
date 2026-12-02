import React from "react";
import Link from "next/link";
import { ClipboardList, DollarSign, Flame, ShieldAlert, TrendingUp } from "lucide-react";
import { ORDER_STATUS_LABELS, formatPkr } from "@/lib/config";
import { getAdminOverviewStats } from "@/lib/db/admin-repository";
import { getBusinessSettings } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [stats, settings] = await Promise.all([
    getAdminOverviewStats(),
    getBusinessSettings(),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Operations Overview
          </span>
          <h1 className="mt-1 text-3xl font-black text-white">Dashboard</h1>
        </div>
        <Link
          href="/admin/orders"
          className="ch-gold-gradient rounded-xl px-4 py-2.5 text-xs font-extrabold text-black"
        >
          Manage Live Orders
        </Link>
      </div>

      {(!settings.whatsappVerified || !settings.addressVerified) && (
        <div className="rounded-2xl border border-amber-400/35 bg-amber-400/10 p-4 text-xs text-amber-100">
          <p className="flex items-center gap-2 font-bold text-amber-300">
            <ShieldAlert className="h-4 w-4" />
            Owner Launch Verification Pending
          </p>
          <p className="mt-1 text-zinc-200">
            Temporary WhatsApp ({settings.whatsappNumber}), address, opening hours, and DEMO PKR menu prices require owner confirmation in{" "}
            <Link href="/admin/settings" className="font-bold text-amber-300 underline">
              Settings
            </Link>{" "}
            before public commercial launch.
          </p>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="ch-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Today&apos;s Orders</span>
            <ClipboardList className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-3xl font-black text-white">{stats.todayOrdersCount}</p>
          <p className="mt-1 text-xs text-zinc-400">Today sales: {formatPkr(stats.todaySalesPkr)}</p>
        </div>

        <div className="ch-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Open Orders Queue</span>
            <Flame className="h-4 w-4 text-red-400" />
          </div>
          <p className="mt-2 text-3xl font-black text-amber-300">{stats.openOrdersCount}</p>
          <p className="mt-1 text-xs text-zinc-400">Total recorded: {stats.totalOrders}</p>
        </div>

        <div className="ch-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Cumulative Sales</span>
            <DollarSign className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-3xl font-black text-white">{formatPkr(stats.totalSalesPkr)}</p>
          <p className="mt-1 text-xs text-zinc-400">Excludes canceled orders</p>
        </div>

        <div className="ch-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Average Order Value</span>
            <TrendingUp className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-3xl font-black text-white">{formatPkr(stats.avgOrderValuePkr)}</p>
          <p className="mt-1 text-xs text-zinc-400">Verified server totals</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Orders */}
        <div className="ch-card rounded-2xl p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-white">Recent Orders</h2>
            <Link href="/admin/orders" className="text-xs font-bold text-amber-300 hover:underline">
              All Orders →
            </Link>
          </div>
          <div className="divide-y divide-white/10 text-sm">
            {stats.recentOrders.map((o) => (
              <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="font-bold text-white">
                    #{o.orderNumber} — {o.customerName}
                  </p>
                  <p className="text-xs text-zinc-400">
                    {o.orderType.toUpperCase()} • {o.items.length} item(s) •{" "}
                    {new Date(o.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-amber-400/15 px-2.5 py-1 text-[11px] font-bold text-amber-300">
                    {ORDER_STATUS_LABELS[o.status]}
                  </span>
                  <span className="font-black text-white">{formatPkr(o.totalPkr)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Popular Items */}
        <div className="ch-card rounded-2xl p-5 lg:col-span-5">
          <h2 className="mb-4 text-base font-extrabold text-white">Popular Menu Items</h2>
          {stats.popularItems.length === 0 ? (
            <p className="text-xs text-zinc-400">No item data yet.</p>
          ) : (
            <div className="space-y-3">
              {stats.popularItems.map((it) => (
                <div key={it.name} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] p-3 text-xs">
                  <div>
                    <p className="font-bold text-white">{it.name}</p>
                    <p className="text-zinc-400">{it.count} unit(s) ordered</p>
                  </div>
                  <span className="font-extrabold text-amber-300">{formatPkr(it.revenuePkr)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

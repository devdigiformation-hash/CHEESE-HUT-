"use client";

import React, { useState } from "react";
import { Download, FileSpreadsheet, FileText } from "lucide-react";
import { formatPkr } from "@/lib/config";
import type { SalesReportResult } from "@/lib/db/admin-repository";

export function AdminReportsClient({ initialReport }: { initialReport: SalesReportResult }) {
  const [from, setFrom] = useState("2026-01-01");
  const [to, setTo] = useState("2026-12-31");

  const filteredOrders = initialReport.orders.filter((o) => {
    const day = o.createdAt.slice(0, 10);
    return day >= from && day <= to;
  });

  const active = filteredOrders.filter((o) => o.status !== "canceled");
  const netSales = active.reduce((s, o) => s + o.totalPkr, 0);

  return (
    <div className="space-y-6">
      {/* Filter & Export Controls */}
      <div className="ch-card flex flex-wrap items-end justify-between gap-4 rounded-2xl p-5">
        <div className="flex flex-wrap gap-3">
          <div>
            <label htmlFor="rep-from" className="mb-1 block text-xs text-zinc-400">
              From Date
            </label>
            <input
              id="rep-from"
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label htmlFor="rep-to" className="mb-1 block text-xs text-zinc-400">
              To Date
            </label>
            <input
              id="rep-to"
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={`/api/admin/reports/export?format=csv&from=${from}&to=${to}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10"
          >
            <Download className="h-4 w-4 text-amber-400" />
            Export CSV
          </a>
          <a
            href={`/api/admin/reports/export?format=xlsx&from=${from}&to=${to}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
            Export XLSX
          </a>
          <a
            href={`/api/admin/reports/export?format=pdf&from=${from}&to=${to}`}
            className="ch-gold-gradient inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold text-black"
          >
            <FileText className="h-4 w-4" />
            Export PDF
          </a>
        </div>
      </div>

      {/* Summary Totals */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="ch-card rounded-2xl p-5">
          <p className="text-xs text-zinc-400">Orders in Range</p>
          <p className="mt-1 text-3xl font-black text-white">{filteredOrders.length}</p>
        </div>
        <div className="ch-card rounded-2xl p-5">
          <p className="text-xs text-zinc-400">Active (Non-Canceled)</p>
          <p className="mt-1 text-3xl font-black text-white">{active.length}</p>
        </div>
        <div className="ch-card rounded-2xl p-5">
          <p className="text-xs text-zinc-400">Net Sales (PKR)</p>
          <p className="mt-1 text-3xl font-black text-amber-300">{formatPkr(netSales)}</p>
        </div>
      </div>

      {/* Orders Table */}
      <div className="ch-card overflow-x-auto rounded-2xl">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/10 uppercase text-zinc-400">
            <tr>
              <th className="p-4">Order #</th>
              <th className="p-4">Date</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Type</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Total PKR</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {filteredOrders.map((o) => (
              <tr key={o.id}>
                <td className="p-4 font-bold text-white">{o.orderNumber}</td>
                <td className="p-4 text-zinc-400">{o.createdAt.slice(0, 10)}</td>
                <td className="p-4 text-zinc-200">{o.customerName}</td>
                <td className="p-4 uppercase text-zinc-300">{o.orderType}</td>
                <td className="p-4 text-amber-300">{o.status}</td>
                <td className="p-4 text-right font-bold text-white">{formatPkr(o.totalPkr)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { Printer, Search } from "lucide-react";
import { ORDER_STATUS_LABELS, VALID_ORDER_TRANSITIONS, formatPkr } from "@/lib/config";
import type { OrderDTO, OrderStatus } from "@/lib/types";

export function AdminOrdersClient({ initialOrders }: { initialOrders: OrderDTO[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = orders.filter((o) => {
    if (statusFilter !== "all" && o.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.includes(q)
      );
    }
    return true;
  });

  const handleTransition = async (orderId: string, nextStatus: OrderStatus) => {
    setBusyId(orderId);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Status update failed");
      } else {
        setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      }
    } catch {
      setError("Network error while updating status");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, customer, mobile..."
            className="w-full rounded-xl border border-white/15 bg-black/50 py-2.5 pr-4 pl-9 text-sm text-white"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-white/15 bg-[#121217] px-3.5 py-2.5 text-sm text-white"
        >
          <option value="all">All Statuses</option>
          {Object.entries(ORDER_STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-white"
        >
          <Printer className="h-4 w-4" />
          Print Queue
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {filtered.map((order) => {
          const nextOptions = (VALID_ORDER_TRANSITIONS[order.status] ?? []).filter(
            (s) => !(s === "out_for_delivery" && order.orderType !== "delivery")
          );
          return (
            <div key={order.id} className="ch-card rounded-2xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-black text-white">#{order.orderNumber}</h2>
                    <span className="rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                    {order.isDemo && (
                      <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] text-zinc-300">
                        DEMO
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-zinc-300">
                    {order.customerName} • {order.customerPhone} •{" "}
                    <strong className="uppercase">{order.orderType}</strong>
                    {order.deliveryAddress ? ` — ${order.deliveryAddress}` : ""}
                  </p>
                  {order.notes && (
                    <p className="mt-1 text-xs italic text-amber-200">Note: {order.notes}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-xl font-black text-amber-300">{formatPkr(order.totalPkr)}</p>
                  <p className="text-[11px] text-zinc-400">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <ul className="space-y-1 text-xs text-zinc-300">
                  {order.items.map((it) => (
                    <li key={it.id}>
                      <strong>{it.quantity}×</strong> {it.productName}
                      {it.variantName ? ` (${it.variantName})` : ""}{" "}
                      {it.modifiers.length > 0 && (
                        <span className="text-amber-300">
                          [{it.modifiers.map((m) => m.name).join(", ")}]
                        </span>
                      )}
                    </li>
                  ))}
                </ul>

                <div className="no-print flex flex-wrap gap-2">
                  {nextOptions.map((st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={busyId === order.id}
                      onClick={() => handleTransition(order.id, st)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                        st === "canceled"
                          ? "border border-red-500/40 bg-red-500/10 text-red-200 hover:bg-red-500/20"
                          : "ch-gold-gradient text-black hover:brightness-105"
                      }`}
                    >
                      Mark {ORDER_STATUS_LABELS[st]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

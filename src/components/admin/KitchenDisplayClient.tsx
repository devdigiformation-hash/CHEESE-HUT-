"use client";

import React, { useState } from "react";
import { ChefHat, CheckCircle2, Flame } from "lucide-react";
import { ORDER_STATUS_LABELS } from "@/lib/config";
import type { OrderDTO, OrderStatus } from "@/lib/types";

export function KitchenDisplayClient({ initialOrders }: { initialOrders: OrderDTO[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activeTickets = orders.filter((o) =>
    ["placed", "confirmed", "preparing"].includes(o.status)
  );

  const bump = async (orderId: string, nextStatus: OrderStatus) => {
    setBusy(orderId);
    setError(null);
    const res = await fetch(`/api/orders/${orderId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus, note: "Kitchen KDS bump" }),
    });
    const data = await res.json();
    setBusy(null);
    if (!res.ok) {
      setError(data.error || "Bump failed");
    } else {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
          {error}
        </div>
      )}

      {activeTickets.length === 0 ? (
        <div className="ch-card rounded-3xl p-12 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
          <p className="mt-3 text-lg font-extrabold text-white">All kitchen tickets clear</p>
          <p className="text-xs text-zinc-400">
            New incoming orders in Placed, Confirmed, or Preparing status appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {activeTickets.map((ticket) => {
            const nextAction: OrderStatus =
              ticket.status === "placed"
                ? "confirmed"
                : ticket.status === "confirmed"
                  ? "preparing"
                  : "ready";
            return (
              <div
                key={ticket.id}
                className="ch-card flex flex-col justify-between rounded-2xl border-2 border-amber-400/35 p-5"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <ChefHat className="h-5 w-5 text-amber-400" />
                      <span className="text-xl font-black text-white">
                        #{ticket.orderNumber}
                      </span>
                    </div>
                    <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-black uppercase text-black">
                      {ORDER_STATUS_LABELS[ticket.status]}
                    </span>
                  </div>

                  <p className="mt-2 text-xs font-bold uppercase text-zinc-400">
                    {ticket.orderType} • {ticket.customerName}
                  </p>
                  {ticket.notes && (
                    <p className="mt-2 rounded-lg bg-red-500/15 p-2 text-xs font-semibold text-red-200">
                      <Flame className="mr-1 inline h-3.5 w-3.5" />
                      {ticket.notes}
                    </p>
                  )}

                  <ul className="mt-4 space-y-2.5 text-sm">
                    {ticket.items.map((it) => (
                      <li key={it.id} className="rounded-xl bg-white/[0.04] p-2.5">
                        <span className="font-black text-amber-300">{it.quantity}×</span>{" "}
                        <span className="font-bold text-white">{it.productName}</span>
                        {it.variantName && (
                          <span className="block text-xs text-zinc-300">
                            Size: {it.variantName}
                          </span>
                        )}
                        {it.modifiers.length > 0 && (
                          <span className="block text-xs text-amber-200">
                            + {it.modifiers.map((m) => m.name).join(", ")}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={busy === ticket.id}
                  onClick={() => bump(ticket.id, nextAction)}
                  className="ch-gold-gradient mt-5 w-full rounded-xl py-3 text-sm font-black text-black"
                >
                  {busy === ticket.id
                    ? "Updating..."
                    : `Bump → ${ORDER_STATUS_LABELS[nextAction]}`}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

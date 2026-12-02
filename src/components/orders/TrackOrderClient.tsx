"use client";

import React, { useState } from "react";
import { CheckCircle2, Clock, Search } from "lucide-react";
import { ORDER_STATUS_LABELS, formatPkr } from "@/lib/config";
import type { OrderStatus } from "@/lib/types";

interface TrackedOrder {
  id: string;
  orderNumber: string;
  orderType: "delivery" | "pickup";
  deliveryZoneName: string | null;
  status: OrderStatus;
  paymentMethod: string;
  subtotalPkr: number;
  deliveryFeePkr: number;
  discountPkr: number;
  totalPkr: number;
  isDemo: boolean;
  createdAt: string;
  items: Array<{ id: string; productName: string; variantName: string | null; quantity: number; lineTotalPkr: number }>;
  statusEvents: Array<{ id: string; status: OrderStatus; note: string | null; createdAt: string }>;
}

const FLOW_STEPS: OrderStatus[] = [
  "placed",
  "confirmed",
  "preparing",
  "ready",
  "out_for_delivery",
  "completed",
];

export function TrackOrderClient({ defaultOrderNumber = "" }: { defaultOrderNumber?: string }) {
  const [orderNumber, setOrderNumber] = useState(defaultOrderNumber);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setError(data.error || "Order not found");
      } else {
        setOrder(data.order);
      }
    } catch {
      setError("Network error while tracking order");
    } finally {
      setLoading(false);
    }
  };

  const steps =
    order?.orderType === "pickup"
      ? FLOW_STEPS.filter((s) => s !== "out_for_delivery")
      : FLOW_STEPS;

  const activeIdx = order ? steps.indexOf(order.status) : -1;

  return (
    <div className="space-y-8">
      <form onSubmit={handleSearch} className="ch-card grid gap-4 rounded-2xl p-6 sm:grid-cols-12">
        <div className="sm:col-span-5">
          <label htmlFor="trk-order" className="mb-1.5 block text-xs font-bold text-zinc-300">
            Order Number *
          </label>
          <input
            id="trk-order"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="e.g., CH-2026-0001"
            className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm uppercase text-white"
          />
        </div>
        <div className="sm:col-span-4">
          <label htmlFor="trk-phone" className="mb-1.5 block text-xs font-bold text-zinc-300">
            Checkout Mobile Number *
          </label>
          <input
            id="trk-phone"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g., 03001234567"
            className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div className="flex items-end sm:col-span-3">
          <button
            type="submit"
            disabled={loading}
            className="ch-gold-gradient flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-extrabold text-black"
          >
            <Search className="h-4 w-4" />
            {loading ? "Checking..." : "Track Order"}
          </button>
        </div>
      </form>

      <p className="text-xs text-zinc-500">
        For customer privacy, both Order Number and the checkout mobile number must match. (Seeded demo example: <code>CH-2026-0001</code> with mobile <code>03001234567</code>.)
      </p>

      {error && (
        <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      {order && (
        <div className="ch-card space-y-6 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <span className="text-xs font-bold uppercase text-amber-400">
                {order.orderType.toUpperCase()} {order.isDemo ? "• DEMO" : ""}
              </span>
              <h2 className="text-2xl font-black text-white">#{order.orderNumber}</h2>
            </div>
            <span className="rounded-full border border-amber-400/40 bg-amber-400/15 px-4 py-1.5 text-xs font-bold text-amber-300">
              {ORDER_STATUS_LABELS[order.status]}
            </span>
          </div>

          {order.status === "canceled" ? (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
              This order was canceled. Please contact Cheese Hut if you need assistance.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-5">
              {steps.map((step, idx) => {
                const reached = idx <= activeIdx;
                return (
                  <div
                    key={step}
                    className={`rounded-xl border p-3 text-center ${
                      reached
                        ? "border-amber-400 bg-amber-400/15 text-white"
                        : "border-white/10 bg-white/[0.02] text-zinc-500"
                    }`}
                  >
                    {reached ? (
                      <CheckCircle2 className="mx-auto mb-1.5 h-5 w-5 text-amber-400" />
                    ) : (
                      <Clock className="mx-auto mb-1.5 h-5 w-5 text-zinc-600" />
                    )}
                    <p className="text-[11px] font-bold">{ORDER_STATUS_LABELS[step]}</p>
                  </div>
                );
              })}
            </div>
          )}

          <div className="space-y-2 border-t border-white/10 pt-4 text-sm">
            {order.items.map((it) => (
              <div key={it.id} className="flex justify-between text-zinc-300">
                <span>
                  {it.quantity}× {it.productName} {it.variantName ? `(${it.variantName})` : ""}
                </span>
                <span className="font-bold text-white">{formatPkr(it.lineTotalPkr)}</span>
              </div>
            ))}
            <div className="flex justify-between border-t border-white/10 pt-2 text-base font-black text-amber-300">
              <span>Total</span>
              <span>{formatPkr(order.totalPkr)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

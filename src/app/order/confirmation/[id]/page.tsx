import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ExternalLink, Search } from "lucide-react";
import { PrintButton } from "@/components/orders/PrintButton";
import { ORDER_STATUS_LABELS, buildWhatsAppUrl, formatPkr } from "@/lib/config";
import { getBusinessSettings, getOrderById } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [order, settings] = await Promise.all([
    getOrderById(id),
    getBusinessSettings(),
  ]);

  if (!order) {
    notFound();
  }

  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Assalam-o-Alaikum Cheese Hut! Checking status for my order ${order.orderNumber} (${formatPkr(order.totalPkr)}).`
  );

  return (
    <div className="mx-auto max-w-3xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <div className="ch-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-1 h-8 w-8 shrink-0 text-emerald-400" />
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Order Recorded {order.isDemo ? "• DEMO MODE" : ""}
              </span>
              <h1 className="mt-1 text-2xl font-black text-white sm:text-3xl">
                Order #{order.orderNumber}
              </h1>
              <p className="mt-1 text-xs text-zinc-400">
                Status: <strong className="text-amber-300">{ORDER_STATUS_LABELS[order.status]}</strong> •{" "}
                {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>
          </div>
          <PrintButton />
        </div>

        <div className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <p className="text-xs font-bold uppercase text-zinc-400">Customer</p>
            <p className="mt-1 font-bold text-white">{order.customerName}</p>
            <p className="text-xs text-zinc-300">{order.customerPhone}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <p className="text-xs font-bold uppercase text-zinc-400">Fulfillment & Payment</p>
            <p className="mt-1 font-bold capitalize text-white">
              {order.orderType} • {order.paymentMethod.toUpperCase()}
            </p>
            <p className="text-xs text-zinc-300">
              {order.orderType === "delivery"
                ? `${order.deliveryZoneName || ""} — ${order.deliveryAddress || ""}`
                : "Collect from counter when Ready"}
            </p>
          </div>
        </div>

        {/* Line Items */}
        <div className="mt-6">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-zinc-400">
            Order Items
          </h2>
          <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-black/30">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-4 p-4 text-sm">
                <div>
                  <p className="font-bold text-white">
                    {item.quantity}× {item.productName}
                    {item.variantName ? ` (${item.variantName})` : ""}
                  </p>
                  {item.modifiers.length > 0 && (
                    <p className="text-xs text-amber-300">
                      + {item.modifiers.map((m) => m.name).join(", ")}
                    </p>
                  )}
                  {item.notes && (
                    <p className="text-xs italic text-zinc-400">Note: {item.notes}</p>
                  )}
                </div>
                <span className="font-bold text-white">{formatPkr(item.lineTotalPkr)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Totals */}
        <div className="mt-6 space-y-1.5 border-t border-white/10 pt-4 text-sm">
          <div className="flex justify-between text-zinc-300">
            <span>Subtotal</span>
            <span>{formatPkr(order.subtotalPkr)}</span>
          </div>
          {order.discountPkr > 0 && (
            <div className="flex justify-between text-emerald-400">
              <span>Discount ({order.promoCode})</span>
              <span>-{formatPkr(order.discountPkr)}</span>
            </div>
          )}
          <div className="flex justify-between text-zinc-300">
            <span>Delivery Fee</span>
            <span>{formatPkr(order.deliveryFeePkr)}</span>
          </div>
          <div className="flex justify-between pt-2 text-lg font-black text-white">
            <span>Total Payable</span>
            <span className="text-amber-300">{formatPkr(order.totalPkr)}</span>
          </div>
        </div>

        <div className="no-print mt-8 flex flex-wrap gap-3">
          <Link
            href={`/track-order?order=${encodeURIComponent(order.orderNumber)}`}
            className="ch-gold-gradient inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-extrabold text-black"
          >
            <Search className="h-4 w-4" />
            Track Order Status
          </Link>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#25D366]/15 px-5 py-3 text-xs font-bold text-[#4ADE80] ring-1 ring-[#25D366]/40"
          >
            Message on WhatsApp
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}

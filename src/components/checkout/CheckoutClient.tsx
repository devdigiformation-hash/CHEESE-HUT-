"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  ShoppingBag,
  Store,
  Truck,
  ExternalLink,
} from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { buildWhatsAppUrl, formatPkr } from "@/lib/config";
import type { BusinessSettingsDTO, DeliveryZoneDTO, SessionUser } from "@/lib/types";

interface QuoteResponse {
  subtotalPkr: number;
  deliveryFeePkr: number;
  deliveryZoneName: string | null;
  discountPkr: number;
  appliedPromoCode: string | null;
  taxPkr: number;
  totalPkr: number;
}

export function CheckoutClient({
  zones,
  settings,
  user,
  canPersistWrites,
}: {
  zones: DeliveryZoneDTO[];
  settings: BusinessSettingsDTO;
  user: SessionUser | null;
  canPersistWrites: boolean;
}) {
  const router = useRouter();
  const { items, subtotalPkr, clearCart } = useCart();

  const [orderType, setOrderType] = useState<"delivery" | "pickup">(
    settings.deliveryEnabled ? "delivery" : "pickup"
  );
  const [customerName, setCustomerName] = useState(user?.name || "");
  const [customerPhone, setCustomerPhone] = useState(user?.phone || "");
  const [customerEmail, setCustomerEmail] = useState(user?.email || "");
  const [deliveryZoneId, setDeliveryZoneId] = useState(zones[0]?.id || "");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [promoCodeInput, setPromoCodeInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState("");
  const [notes, setNotes] = useState("");
  const [idempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `chk-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const itemPayload = useMemo(
    () =>
      items.map((i) => ({
        productId: i.productId,
        variantId: i.variantId,
        modifierIds: i.modifiers.map((m) => m.id),
        quantity: i.quantity,
        notes: i.notes,
      })),
    [items]
  );

  useEffect(() => {
    if (items.length === 0) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/checkout/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderType,
            deliveryZoneId: orderType === "delivery" ? deliveryZoneId : undefined,
            promoCode: appliedPromo || undefined,
            items: itemPayload,
          }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setQuoteError(data.error || "Unable to verify cart totals");
          setQuote(null);
        } else {
          setQuoteError(null);
          setQuote(data.quote);
        }
      } catch {
        if (!cancelled) setQuoteError("Network error while verifying cart totals");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [items.length, itemPayload, orderType, deliveryZoneId, appliedPromo]);

  if (items.length === 0) {
    return (
      <div className="ch-card rounded-3xl p-12 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-zinc-500" />
        <h2 className="mt-4 text-xl font-extrabold text-white">No items in cart</h2>
        <p className="mt-2 text-sm text-zinc-400">
          Add menu items before proceeding to checkout.
        </p>
        <Link
          href="/menu"
          className="ch-gold-gradient mt-6 inline-flex items-center rounded-xl px-6 py-3 text-sm font-extrabold text-black"
        >
          Browse Menu
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey,
          customerName,
          customerPhone,
          customerEmail: customerEmail.trim() || undefined,
          orderType,
          deliveryZoneId: orderType === "delivery" ? deliveryZoneId : undefined,
          deliveryAddress: orderType === "delivery" ? deliveryAddress : undefined,
          paymentMethod: orderType === "pickup" ? "cop" : "cod",
          promoCode: appliedPromo || undefined,
          notes: notes.trim() || undefined,
          items: itemPayload,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Could not place order");
        setSubmitting(false);
        return;
      }
      clearCart();
      router.push(`/order/confirmation/${data.order.id}`);
    } catch {
      setSubmitError("Network error while placing order");
      setSubmitting(false);
    }
  };

  const waOrderText = [
    `Assalam-o-Alaikum Cheese Hut! Order Inquiry (${orderType.toUpperCase()}):`,
    ...items.map(
      (i) =>
        `• ${i.quantity}x ${i.productName}${i.variantName ? ` (${i.variantName})` : ""} - ${formatPkr(i.unitPricePkr * i.quantity)}`
    ),
    `Est. Total: ${formatPkr(quote?.totalPkr ?? subtotalPkr)}`,
    customerName ? `Name: ${customerName}` : "",
    customerPhone ? `Phone: ${customerPhone}` : "",
    orderType === "delivery" && deliveryAddress ? `Address: ${deliveryAddress}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const waOrderUrl = buildWhatsAppUrl(settings.whatsappNumber, waOrderText);

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-7">
        {!canPersistWrites && (
          <div className="rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4 text-xs text-amber-100">
            <p className="flex items-center gap-2 font-bold text-amber-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              Preview Demo Mode (Read-Only Cloud Deployment)
            </p>
            <p className="mt-1 leading-relaxed text-zinc-200">
              PostgreSQL (<code>DATABASE_URL</code>) is not yet attached in Vercel Environment Variables, so online database order placement is disabled to avoid fake order confirmations. You can validate totals below or submit your itemized order request directly via WhatsApp.
            </p>
          </div>
        )}

        {/* Order Type */}
        <div className="ch-card rounded-2xl p-5 sm:p-6">
          <h2 className="text-base font-extrabold text-white">1. Delivery or Pickup</h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={!settings.deliveryEnabled}
              onClick={() => setOrderType("delivery")}
              className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                orderType === "delivery"
                  ? "border-amber-400 bg-amber-400/15 text-white"
                  : "border-white/10 bg-white/[0.03] text-zinc-300"
              }`}
            >
              <Truck className="h-5 w-5 text-amber-400" />
              <div>
                <p className="text-sm font-bold">Delivery</p>
                <p className="text-[11px] text-zinc-400">Zone fee applies</p>
              </div>
            </button>
            <button
              type="button"
              disabled={!settings.pickupEnabled}
              onClick={() => setOrderType("pickup")}
              className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                orderType === "pickup"
                  ? "border-amber-400 bg-amber-400/15 text-white"
                  : "border-white/10 bg-white/[0.03] text-zinc-300"
              }`}
            >
              <Store className="h-5 w-5 text-amber-400" />
              <div>
                <p className="text-sm font-bold">Self-Pickup</p>
                <p className="text-[11px] text-zinc-400">Zero delivery fee</p>
              </div>
            </button>
          </div>
        </div>

        {/* Customer Contact */}
        <div className="ch-card space-y-4 rounded-2xl p-5 sm:p-6">
          <h2 className="text-base font-extrabold text-white">2. Customer Details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="chk-name" className="mb-1.5 block text-xs font-semibold text-zinc-300">
                Full Name *
              </label>
              <input
                id="chk-name"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g., Bilal Ahmed"
                className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label htmlFor="chk-phone" className="mb-1.5 block text-xs font-semibold text-zinc-300">
                Pakistan Mobile Number *
              </label>
              <input
                id="chk-phone"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="03XX-XXXXXXX or +923XXXXXXXXX"
                className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="chk-email" className="mb-1.5 block text-xs font-semibold text-zinc-300">
              Email Address (Optional)
            </label>
            <input
              id="chk-email"
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          {orderType === "delivery" && (
            <div className="space-y-4 border-t border-white/10 pt-4">
              <div>
                <label htmlFor="chk-zone" className="mb-1.5 block text-xs font-semibold text-zinc-300">
                  Delivery Zone *
                </label>
                <select
                  id="chk-zone"
                  value={deliveryZoneId}
                  onChange={(e) => setDeliveryZoneId(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#121217] px-3.5 py-2.5 text-sm text-white"
                >
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name} — Fee {formatPkr(z.feePkr)} (Min {formatPkr(z.minOrderPkr)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="chk-address" className="mb-1.5 block text-xs font-semibold text-zinc-300">
                  Full Street Address & Landmark *
                </label>
                <textarea
                  id="chk-address"
                  required
                  rows={2}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="House #, Street #, Sector / Block, Near landmark"
                  className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="chk-notes" className="mb-1.5 block text-xs font-semibold text-zinc-300">
              Order Notes (Optional)
            </label>
            <input
              id="chk-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Call on arrival, extra ketchup sachets, etc."
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
        </div>

        {/* Payment Method */}
        <div className="ch-card space-y-3 rounded-2xl p-5 sm:p-6">
          <h2 className="text-base font-extrabold text-white">3. Payment Method</h2>
          <div className="flex items-center justify-between rounded-xl border border-amber-400 bg-amber-400/10 p-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-amber-400" />
              <div>
                <p className="text-sm font-bold text-white">
                  {orderType === "pickup" ? "Cash on Counter Pickup" : "Cash on Delivery (COD)"}
                </p>
                <p className="text-xs text-zinc-300">Pay in PKR when you receive your order.</p>
              </div>
            </div>
            <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-black text-black">
              ACTIVE
            </span>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] p-4 opacity-60">
            <div className="flex items-center gap-3">
              <CreditCard className="h-5 w-5 text-zinc-400" />
              <div>
                <p className="text-sm font-bold text-zinc-300">
                  Online Card / JazzCash / EasyPaisa
                </p>
                <p className="text-xs text-zinc-400">
                  Disabled until verified merchant credentials and webhook callbacks are active.
                </p>
              </div>
            </div>
            <Lock className="h-4 w-4 text-zinc-400" />
          </div>
        </div>
      </div>

      {/* Right Summary Column */}
      <aside className="lg:col-span-5">
        <div className="ch-card sticky top-24 space-y-5 rounded-2xl p-6">
          <h2 className="text-lg font-extrabold text-white">Server-Verified Summary</h2>

          <ul className="max-h-60 space-y-2.5 overflow-y-auto border-b border-white/10 pb-4 text-xs">
            {items.map((item) => (
              <li key={item.key} className="flex justify-between gap-2">
                <span className="text-zinc-300">
                  {item.quantity}× {item.productName}
                  {item.variantName ? ` (${item.variantName})` : ""}
                </span>
                <span className="shrink-0 font-bold text-white">
                  {formatPkr(item.unitPricePkr * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          {/* Promo Input */}
          <div className="flex gap-2">
            <input
              type="text"
              aria-label="Promo code"
              value={promoCodeInput}
              onChange={(e) => setPromoCodeInput(e.target.value)}
              placeholder="Promo code (e.g. WELCOME10)"
              className="flex-1 rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs uppercase text-white"
            />
            <button
              type="button"
              onClick={() => setAppliedPromo(promoCodeInput.trim().toUpperCase())}
              className="rounded-xl border border-amber-400/40 bg-amber-400/15 px-3.5 py-2 text-xs font-bold text-amber-300 hover:bg-amber-400/25"
            >
              Apply
            </button>
          </div>

          {quoteError && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
              {quoteError}
            </div>
          )}

          <div className="space-y-2 border-y border-white/10 py-4 text-sm">
            <div className="flex justify-between text-zinc-300">
              <span>Subtotal</span>
              <span>{formatPkr(quote?.subtotalPkr ?? subtotalPkr)}</span>
            </div>
            {quote && quote.discountPkr > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Discount ({quote.appliedPromoCode})</span>
                <span>-{formatPkr(quote.discountPkr)}</span>
              </div>
            )}
            <div className="flex justify-between text-zinc-300">
              <span>Delivery Fee</span>
              <span>
                {orderType === "pickup"
                  ? "PKR 0 (Pickup)"
                  : quote
                    ? formatPkr(quote.deliveryFeePkr)
                    : "Calculating..."}
              </span>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-2 text-lg font-black text-white">
              <span>Total</span>
              <span className="text-amber-300">
                {formatPkr(quote?.totalPkr ?? subtotalPkr)}
              </span>
            </div>
          </div>

          {submitError && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
              {submitError}
            </div>
          )}

          {canPersistWrites ? (
            <button
              type="submit"
              disabled={submitting || Boolean(quoteError) || !quote}
              data-testid="place-order-submit"
              className="ch-gold-gradient flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-extrabold text-black transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating Order...
                </>
              ) : (
                "Place Order Now"
              )}
            </button>
          ) : (
            <a
              href={waOrderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] py-3.5 text-sm font-black text-[#052E16]"
            >
              Send Order Request via WhatsApp
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>
      </aside>
    </form>
  );
}

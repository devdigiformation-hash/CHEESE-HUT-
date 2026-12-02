"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { formatPkr } from "@/lib/config";

export default function CartPage() {
  const { items, subtotalPkr, updateQuantity, removeItem, clearCart } = useCart();

  return (
    <div className="mx-auto max-w-5xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Review & Edit
          </span>
          <h1 className="mt-1 text-3xl font-black text-white sm:text-4xl">Your Cart</h1>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-bold text-red-300 hover:bg-red-500/20"
          >
            Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="ch-card rounded-3xl p-12 text-center">
          <ShoppingBag className="mx-auto h-12 w-12 text-zinc-500" />
          <h2 className="mt-4 text-xl font-extrabold text-white">Your cart is empty</h2>
          <p className="mt-2 text-sm text-zinc-400">
            Add stone-baked pizzas, crispy burgers, shawarma, fries, nuggets, or wings to get started.
          </p>
          <Link
            href="/menu"
            className="ch-gold-gradient mt-6 inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-extrabold text-black"
          >
            Explore Full Menu <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {items.map((item) => (
              <div
                key={item.key}
                className="ch-card flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center"
              >
                <img
                  src={item.imageUrl}
                  alt={item.productName}
                  className="h-24 w-28 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/menu/${item.productSlug}`}
                    className="text-base font-extrabold text-white hover:text-amber-300"
                  >
                    {item.productName}
                  </Link>
                  {item.variantName && (
                    <p className="text-xs text-zinc-400">Option: {item.variantName}</p>
                  )}
                  {item.modifiers.length > 0 && (
                    <p className="mt-1 text-xs text-amber-300">
                      Add-ons: {item.modifiers.map((m) => m.name).join(", ")}
                    </p>
                  )}
                  {item.notes && (
                    <p className="mt-1 text-xs italic text-zinc-400">Note: {item.notes}</p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <span className="text-base font-black text-amber-300">
                    {formatPkr(item.unitPricePkr * item.quantity)}
                  </span>
                  <div className="flex items-center gap-2">
                    <div className="inline-flex items-center rounded-xl border border-white/15 bg-black/50">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="px-2.5 py-1.5 text-zinc-300 hover:text-white"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-[28px] text-center text-xs font-bold text-white">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="px-2.5 py-1.5 text-zinc-300 hover:text-white"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      aria-label={`Remove ${item.productName}`}
                      className="rounded-xl border border-white/10 bg-white/5 p-2 text-zinc-400 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4">
            <div className="ch-card sticky top-24 space-y-4 rounded-2xl p-6">
              <h2 className="text-lg font-extrabold text-white">Order Summary</h2>
              <div className="space-y-2 border-y border-white/10 py-4 text-sm">
                <div className="flex justify-between text-zinc-300">
                  <span>Items Subtotal</span>
                  <span className="font-bold text-white">{formatPkr(subtotalPkr)}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Delivery Fee</span>
                  <span>Calculated at checkout</span>
                </div>
              </div>
              <p className="text-xs text-zinc-400">
                Have promo code <code className="text-amber-300">WELCOME10</code> or{" "}
                <code className="text-amber-300">FAMILY250</code>? Apply it on the checkout page.
              </p>
              <Link
                href="/checkout"
                data-testid="proceed-to-checkout"
                className="ch-gold-gradient flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-extrabold text-black"
              >
                Proceed to Checkout <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

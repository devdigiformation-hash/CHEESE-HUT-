"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from "lucide-react";
import { formatPkr } from "@/lib/config";
import { useCart } from "./CartProvider";

export function CartDrawer() {
  const {
    items,
    drawerOpen,
    setDrawerOpen,
    subtotalPkr,
    totalCount,
    updateQuantity,
    removeItem,
  } = useCart();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    if (drawerOpen) {
      window.addEventListener("keydown", onKey);
    }
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, setDrawerOpen]);

  if (!drawerOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart drawer"
      className="no-print fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
    >
      <div
        className="absolute inset-0"
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/15 bg-[#111116] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-amber-400" />
            <h2 className="text-base font-bold text-white">
              Your Order ({totalCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close cart drawer"
            className="rounded-lg border border-white/10 bg-white/5 p-2 text-zinc-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-3 rounded-full bg-white/5 p-4 text-zinc-400">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <p className="text-base font-semibold text-white">Your cart is empty</p>
              <p className="mt-1 max-w-xs text-xs text-zinc-400">
                Explore stone-baked pizzas, crispy burgers, shawarmas, fries, nuggets, and glazed wings.
              </p>
              <Link
                href="/menu"
                onClick={() => setDrawerOpen(false)}
                className="ch-gold-gradient mt-5 rounded-xl px-5 py-2.5 text-sm font-bold text-black"
              >
                Browse Menu
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => (
                <li
                  key={item.key}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5"
                >
                  <div className="flex gap-3">
                    <img
                      src={item.imageUrl}
                      alt={item.productName}
                      className="h-16 w-16 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/menu/${item.productSlug}`}
                          onClick={() => setDrawerOpen(false)}
                          className="truncate text-sm font-bold text-white hover:text-amber-300"
                        >
                          {item.productName}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          aria-label={`Remove ${item.productName}`}
                          className="text-zinc-500 hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      {item.variantName && (
                        <p className="text-xs text-zinc-400">{item.variantName}</p>
                      )}
                      {item.modifiers.length > 0 && (
                        <p className="mt-0.5 text-[11px] text-amber-300/90">
                          + {item.modifiers.map((m) => m.name).join(", ")}
                        </p>
                      )}
                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-white/15 bg-black/40">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="px-2 py-1 text-zinc-300 hover:text-white"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[26px] text-center text-xs font-bold text-white">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="px-2 py-1 text-zinc-300 hover:text-white"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-bold text-amber-300">
                          {formatPkr(item.unitPricePkr * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-white/10 bg-black/40 p-5">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="text-zinc-400">Estimated Subtotal</span>
              <span className="text-lg font-extrabold text-white">
                {formatPkr(subtotalPkr)}
              </span>
            </div>
            <p className="mb-4 text-[11px] text-zinc-400">
              Delivery fees, discounts & availability are verified server-side at checkout.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/cart"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                Edit Cart
              </Link>
              <Link
                href="/checkout"
                onClick={() => setDrawerOpen(false)}
                className="ch-gold-gradient inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold text-black hover:brightness-105"
              >
                Checkout <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

import React from "react";
import Link from "next/link";
import { ArrowRight, Store, Truck, ShieldAlert } from "lucide-react";
import { ProductCard } from "@/components/menu/ProductCard";
import { formatPkr } from "@/lib/config";
import {
  getBusinessSettings,
  getCategories,
  getDeliveryZones,
  getProducts,
} from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Order Online",
  description: "Choose delivery or self-pickup and customize your Cheese Hut meal.",
};

export default async function OrderHubPage() {
  const [categories, products, zones, settings] = await Promise.all([
    getCategories(false),
    getProducts({ includeInactive: false, featuredOnly: true }),
    getDeliveryZones(false),
    getBusinessSettings(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <div className="mb-10 space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
          Ordering Hub
        </span>
        <h1 className="text-3xl font-black text-white sm:text-5xl">
          Order Delivery or Counter Pickup
        </h1>
        <p className="max-w-2xl text-sm text-zinc-400">
          Select how you would like your meal prepared. Final delivery fees, item availability, and active promo codes are calculated on our server at checkout.
        </p>
      </div>

      {/* Mode Cards */}
      <div className="mb-12 grid gap-6 md:grid-cols-2">
        <div className="ch-card rounded-3xl p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <div className="rounded-2xl bg-amber-400/15 p-3 text-amber-300">
              <Truck className="h-7 w-7" />
            </div>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-zinc-200">
              {settings.deliveryEnabled ? "Delivery Enabled" : "Delivery Paused"}
            </span>
          </div>
          <h2 className="mt-5 text-2xl font-extrabold text-white">Home Delivery</h2>
          <p className="mt-2 text-sm text-zinc-400">
            Served across configured zones with transparent PKR fees and minimum order validation.
          </p>
          <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs">
            {zones.map((z) => (
              <div key={z.id} className="flex items-center justify-between text-zinc-300">
                <span>
                  {z.name} (~{z.estMinutes} min)
                </span>
                <span className="font-bold text-amber-300">
                  {formatPkr(z.feePkr)} (Min {formatPkr(z.minOrderPkr)})
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="ch-card rounded-3xl p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <div className="rounded-2xl bg-amber-400/15 p-3 text-amber-300">
              <Store className="h-7 w-7" />
            </div>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-zinc-200">
              {settings.pickupEnabled ? "Pickup Enabled" : "Pickup Paused"}
            </span>
          </div>
          <h2 className="mt-5 text-2xl font-extrabold text-white">Self-Pickup</h2>
          <p className="mt-2 text-sm text-zinc-400">
            Zero delivery fee — collect hot straight from the Cheese Hut counter once your tracker moves to Ready.
          </p>
          <div className="mt-5 rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 text-xs text-amber-200">
            <span className="flex items-center gap-1.5 font-semibold">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              Branch Address Verification Pending
            </span>
            <p className="mt-1 text-zinc-400">
              Exact pickup pin and street address will be shown once published by the Cheese Hut owner.
            </p>
          </div>
        </div>
      </div>

      {/* Category Jump */}
      <div className="mb-12">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-white">Jump to Category</h2>
          <Link href="/checkout" className="inline-flex items-center gap-1 text-sm font-bold text-amber-300">
            Go to Checkout <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/menu?category=${cat.slug}`}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-bold text-white transition hover:border-amber-400/50 hover:bg-amber-400/10"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Quick Start Popular Picks */}
      <div>
        <h2 className="mb-6 text-2xl font-black text-white">Quick-Add Popular Picks</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </div>
  );
}

import React from "react";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
import { getSessionUser } from "@/lib/auth";
import { getDatabaseMode } from "@/lib/db";
import { getBusinessSettings, getDeliveryZones } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Checkout",
  description: "Server-validated checkout with Pakistan mobile verification and cash on delivery/pickup.",
};

export default async function CheckoutPage() {
  const [zones, settings, user] = await Promise.all([
    getDeliveryZones(false),
    getBusinessSettings(),
    getSessionUser(),
  ]);
  const mode = getDatabaseMode();

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-white/10 pb-5">
        <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
          Verified PKR Checkout
        </span>
        <h1 className="mt-1 text-3xl font-black text-white sm:text-4xl">Checkout</h1>
      </div>

      <CheckoutClient
        zones={zones}
        settings={settings}
        user={user}
        canPersistWrites={mode.canPersistWrites}
      />
    </div>
  );
}

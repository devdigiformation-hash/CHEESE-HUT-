import React from "react";
import { TrackOrderClient } from "@/components/orders/TrackOrderClient";

export const metadata = {
  title: "Track Order",
  description: "Securely track your Cheese Hut order status with Order ID and mobile verification.",
};

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="mx-auto max-w-4xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
          Privacy-Protected Lookup
        </span>
        <h1 className="mt-1 text-3xl font-black text-white sm:text-4xl">
          Track Your Order
        </h1>
      </div>
      <TrackOrderClient defaultOrderNumber={params.order || ""} />
    </div>
  );
}

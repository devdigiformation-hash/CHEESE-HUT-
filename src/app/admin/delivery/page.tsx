import React from "react";
import { AdminDeliveryClient } from "@/components/admin/AdminDeliveryClient";
import { getDeliveryZones } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export default async function AdminDeliveryPage() {
  const zones = await getDeliveryZones(true);
  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
          Coverage & Server Fees
        </span>
        <h1 className="mt-1 text-3xl font-black text-white">Delivery Zones</h1>
      </div>
      <AdminDeliveryClient initialZones={zones} />
    </div>
  );
}

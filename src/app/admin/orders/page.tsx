import React from "react";
import { AdminOrdersClient } from "@/components/admin/AdminOrdersClient";
import { listOrders } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await listOrders({ limit: 150 });
  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
          Order Queue & Fulfillment
        </span>
        <h1 className="mt-1 text-3xl font-black text-white">Orders Management</h1>
      </div>
      <AdminOrdersClient initialOrders={orders} />
    </div>
  );
}

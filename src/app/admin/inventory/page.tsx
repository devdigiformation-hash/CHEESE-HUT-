import React from "react";
import { AdminInventoryClient } from "@/components/admin/AdminInventoryClient";
import { listInventory } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const items = await listInventory();
  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
          Kitchen Supply Control
        </span>
        <h1 className="mt-1 text-3xl font-black text-white">Inventory</h1>
      </div>
      <AdminInventoryClient initialItems={items} />
    </div>
  );
}

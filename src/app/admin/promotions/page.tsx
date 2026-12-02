import React from "react";
import { AdminPromotionsClient } from "@/components/admin/AdminPromotionsClient";
import { getPromotions } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export default async function AdminPromotionsPage() {
  const promos = await getPromotions(true);
  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
          Coupons & Rules
        </span>
        <h1 className="mt-1 text-3xl font-black text-white">Promotions</h1>
      </div>
      <AdminPromotionsClient initialPromos={promos} />
    </div>
  );
}

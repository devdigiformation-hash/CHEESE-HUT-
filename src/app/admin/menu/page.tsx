import React from "react";
import { AdminMenuClient } from "@/components/admin/AdminMenuClient";
import { getCategories, getProducts } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export default async function AdminMenuPage() {
  const [categories, products] = await Promise.all([
    getCategories(true),
    getProducts({ includeInactive: true }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
          Catalog & Pricing
        </span>
        <h1 className="mt-1 text-3xl font-black text-white">Menu Management</h1>
      </div>
      <AdminMenuClient categories={categories} initialProducts={products} />
    </div>
  );
}

import React from "react";
import { AdminReportsClient } from "@/components/admin/AdminReportsClient";
import { buildSalesReport } from "@/lib/db/admin-repository";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const report = await buildSalesReport();
  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
          Analytics & Downloads
        </span>
        <h1 className="mt-1 text-3xl font-black text-white">Sales Reports</h1>
      </div>
      <AdminReportsClient initialReport={report} />
    </div>
  );
}

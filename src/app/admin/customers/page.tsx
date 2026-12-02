import React from "react";
import { formatPkr } from "@/lib/config";
import { listCustomersSummary } from "@/lib/db/admin-repository";

export const dynamic = "force-dynamic";

function maskPhone(phone: string): string {
  if (phone.length < 7) return phone;
  return `${phone.slice(0, 4)}••••${phone.slice(-3)}`;
}

export default async function AdminCustomersPage() {
  const customers = await listCustomersSummary();

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
          Privacy-Aware Directory
        </span>
        <h1 className="mt-1 text-3xl font-black text-white">Customers</h1>
        <p className="mt-1 text-xs text-zinc-400">
          Mobile numbers are masked in overview tables for minimum-necessary PII visibility.
        </p>
      </div>

      <div className="ch-card overflow-x-auto rounded-2xl">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 text-xs uppercase text-zinc-400">
            <tr>
              <th className="p-4">Customer Name</th>
              <th className="p-4">Masked Mobile</th>
              <th className="p-4">Orders</th>
              <th className="p-4">Total Spend (PKR)</th>
              <th className="p-4">Last Order</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {customers.map((c) => (
              <tr key={c.phone}>
                <td className="p-4 font-bold text-white">{c.name}</td>
                <td className="p-4 font-mono text-xs text-zinc-300">{maskPhone(c.phone)}</td>
                <td className="p-4 text-zinc-200">{c.ordersCount}</td>
                <td className="p-4 font-bold text-amber-300">{formatPkr(c.totalSpentPkr)}</td>
                <td className="p-4 text-xs text-zinc-400">
                  {new Date(c.lastOrderAt).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

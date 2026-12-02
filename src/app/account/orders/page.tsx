import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { listOrders } from "@/lib/db/repository";
import { ORDER_STATUS_LABELS, formatPkr } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function AccountOrdersPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/account/orders");
  const orders = await listOrders({ userId: user.id, limit: 50 });

  return (
    <div className="mx-auto max-w-5xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <Link href="/account" className="text-xs font-bold text-amber-300 hover:underline">
            ← Back to Account
          </Link>
          <h1 className="mt-1 text-3xl font-black text-white">Order History</h1>
        </div>
      </div>

      <div className="space-y-4">
        {orders.length === 0 ? (
          <div className="ch-card rounded-2xl p-8 text-center text-sm text-zinc-400">
            No orders found for your account.
          </div>
        ) : (
          orders.map((o) => (
            <div key={o.id} className="ch-card rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <Link href={`/order/confirmation/${o.id}`} className="text-base font-black text-white hover:text-amber-300">
                    #{o.orderNumber}
                  </Link>
                  <p className="text-xs text-zinc-400">{new Date(o.createdAt).toLocaleString()}</p>
                </div>
                <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-300">
                  {ORDER_STATUS_LABELS[o.status]}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="text-zinc-300">
                  {o.items.map((i) => `${i.quantity}× ${i.productName}`).join(", ")}
                </span>
                <span className="font-black text-amber-300">{formatPkr(o.totalPkr)}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { AdminNav } from "@/components/admin/AdminNav";
import { canAccessAdmin, getSessionUser } from "@/lib/auth";
import { getDatabaseMode } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?next=/admin");
  }
  if (!canAccessAdmin(user.role)) {
    return (
      <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-4 text-center">
        <ShieldAlert className="h-12 w-12 text-red-400" />
        <h1 className="mt-4 text-2xl font-black text-white">403 — Access Denied</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Your account role (<code>{user.role}</code>) does not have staff admin privileges.
        </p>
        <Link
          href="/"
          className="ch-gold-gradient mt-6 rounded-xl px-5 py-2.5 text-sm font-extrabold text-black"
        >
          Return to Storefront
        </Link>
      </div>
    );
  }

  const mode = getDatabaseMode();

  return (
    <div className="flex min-h-screen flex-col bg-[#09090B] lg:flex-row">
      <AdminNav user={user} dbDriver={mode.driver} />
      <div className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
    </div>
  );
}

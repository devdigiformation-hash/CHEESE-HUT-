import React from "react";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";
import { getSessionUser, hasConfiguredAuthSecret } from "@/lib/auth";
import { getDatabaseMode } from "@/lib/db";
import { getBusinessSettings } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [user, settings] = await Promise.all([getSessionUser(), getBusinessSettings()]);
  const mode = getDatabaseMode();

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
          Store Configuration & Diagnostics
        </span>
        <h1 className="mt-1 text-3xl font-black text-white">Settings</h1>
      </div>
      <AdminSettingsClient
        initialSettings={settings}
        isOwner={user?.role === "owner"}
        hasMerchantGateway={Boolean(
          process.env.PAYMENT_PROVIDER && process.env.PAYMENT_WEBHOOK_SECRET
        )}
        hasAuthSecret={hasConfiguredAuthSecret()}
        dbDriver={mode.driver}
      />
    </div>
  );
}

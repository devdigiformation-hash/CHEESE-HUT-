import React from "react";
import { AdminStaffClient } from "@/components/admin/AdminStaffClient";
import { getSessionUser } from "@/lib/auth";
import { listStaffAccounts } from "@/lib/db/admin-repository";
import { listAuditLogs } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export default async function AdminStaffPage() {
  const [user, staff, auditLogs] = await Promise.all([
    getSessionUser(),
    listStaffAccounts(),
    listAuditLogs(40),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
          RBAC & Security Trail
        </span>
        <h1 className="mt-1 text-3xl font-black text-white">Staff & Audit Logs</h1>
      </div>
      <AdminStaffClient
        staff={staff}
        auditLogs={auditLogs}
        isOwner={user?.role === "owner"}
      />
    </div>
  );
}

import React from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/AuthForms";
import { getSessionUser, isStaffRole } from "@/lib/auth";
import { getDatabaseMode } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Sign In",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getSessionUser();
  if (user) {
    redirect(isStaffRole(user.role) ? "/admin" : "/account");
  }
  const params = await searchParams;
  const mode = getDatabaseMode();

  return (
    <div className="mx-auto max-w-md px-4 pt-32 pb-24">
      <LoginForm
        canPersistWrites={mode.canPersistWrites}
        isDemoMode={mode.isDemoMode}
        nextUrl={params.next}
      />
    </div>
  );
}

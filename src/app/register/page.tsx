import React from "react";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/AuthForms";
import { getSessionUser } from "@/lib/auth";
import { getDatabaseMode } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Register Account",
};

export default async function RegisterPage() {
  const user = await getSessionUser();
  if (user) redirect("/account");
  const mode = getDatabaseMode();

  return (
    <div className="mx-auto max-w-md px-4 pt-32 pb-24">
      <RegisterForm canPersistWrites={mode.canPersistWrites} />
    </div>
  );
}

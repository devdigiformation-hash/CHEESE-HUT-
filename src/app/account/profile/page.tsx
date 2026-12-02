import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/auth/ProfileForm";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AccountProfilePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/account/profile");

  return (
    <div className="mx-auto max-w-2xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <Link href="/account" className="mb-4 inline-block text-xs font-bold text-amber-300 hover:underline">
        ← Back to Account
      </Link>
      <ProfileForm user={user} />
    </div>
  );
}

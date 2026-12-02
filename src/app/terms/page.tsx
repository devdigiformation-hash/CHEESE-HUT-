import React from "react";
import { getContentBlock } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Terms & Order Policy (Draft)",
};

export default async function TermsPage() {
  const block = await getContentBlock("terms_of_service");
  return (
    <div className="mx-auto max-w-3xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <div className="ch-card space-y-5 rounded-3xl p-6 sm:p-10">
        <span className="inline-block rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-xs font-bold text-amber-300">
          Policy Draft — Owner Legal Review Required
        </span>
        <h1 className="text-3xl font-black text-white">
          {block?.title || "Terms & Order Policy (Draft Pending Owner Review)"}
        </h1>
        <p className="text-sm leading-relaxed text-zinc-300 whitespace-pre-line">
          {block?.body}
        </p>
      </div>
    </div>
  );
}

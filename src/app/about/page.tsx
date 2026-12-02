import React from "react";
import Link from "next/link";
import { ShieldAlert, CheckCircle2 } from "lucide-react";
import { getBusinessSettings, getContentBlock } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Our Story",
  description: "About Cheese Hut — restaurant hospitality, kitchen discipline, and owner verification status.",
};

export default async function AboutPage() {
  const [aboutBlock, standardsBlock, settings] = await Promise.all([
    getContentBlock("about_story"),
    getContentBlock("ingredient_standards"),
    getBusinessSettings(),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <div className="space-y-4">
        <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
          Our Story
        </span>
        <h1 className="text-3xl font-black text-white sm:text-5xl">
          {aboutBlock?.title || "Crafted for Pakistani Families & Food Lovers"}
        </h1>
        <p className="text-base leading-relaxed text-zinc-300">
          {aboutBlock?.body}
        </p>
      </div>

      <div className="my-10 overflow-hidden rounded-3xl border border-white/15 bg-black">
        <img
          src="/images/gallery/exterior-facade.webp"
          alt="Cheese Hut storefront exterior at dusk"
          className="aspect-[16/9] w-full object-cover"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="ch-card rounded-2xl p-6">
          <CheckCircle2 className="h-7 w-7 text-amber-400" />
          <h2 className="mt-4 text-xl font-extrabold text-white">
            {standardsBlock?.title || "Kitchen Standards"}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            {standardsBlock?.body}
          </p>
        </div>

        <div className="ch-card rounded-2xl p-6">
          <ShieldAlert className="h-7 w-7 text-amber-400" />
          <h2 className="mt-4 text-xl font-extrabold text-white">
            Verification & Launch Status
          </h2>
          <ul className="mt-3 space-y-2 text-xs text-zinc-300">
            <li>• <strong>Branch Address:</strong> {settings.address} ({settings.addressVerified ? "Verified" : "Pending Owner Verification"})</li>
            <li>• <strong>Operating Hours:</strong> {settings.openingHours} ({settings.hoursVerified ? "Verified" : "Pending Owner Verification"})</li>
            <li>• <strong>WhatsApp Support:</strong> {settings.whatsappNumber} ({settings.whatsappVerified ? "Verified" : "Temporary DigiFormation placeholder"})</li>
          </ul>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/menu" className="ch-gold-gradient rounded-xl px-4 py-2 text-xs font-extrabold text-black">
              Browse Menu
            </Link>
            <Link href="/contact" className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white">
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

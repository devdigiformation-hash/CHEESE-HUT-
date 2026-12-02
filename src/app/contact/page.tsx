import React from "react";
import { Clock, MapPin, Phone, ShieldAlert, ExternalLink } from "lucide-react";
import { ContactFormClient } from "@/components/contact/ContactFormClient";
import { BRAND_CONFIG, buildWhatsAppUrl } from "@/lib/config";
import { getDatabaseMode } from "@/lib/db";
import { getBusinessSettings } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact",
  description: "Reach Cheese Hut via WhatsApp or inquiry form. Owner verification disclosure included.",
};

export default async function ContactPage() {
  const settings = await getBusinessSettings();
  const mode = getDatabaseMode();
  const waHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Assalam-o-Alaikum Cheese Hut! I would like to connect regarding your restaurant."
  );

  return (
    <div className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <div className="mb-10">
        <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
          Get In Touch
        </span>
        <h1 className="mt-2 text-3xl font-black text-white sm:text-5xl">
          Contact Cheese Hut
        </h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div className="ch-card space-y-4 rounded-2xl p-6 text-sm">
            <div className="flex items-start gap-3">
              <Phone className="mt-1 h-5 w-5 shrink-0 text-amber-400" />
              <div>
                <p className="font-bold text-white">
                  WhatsApp: {BRAND_CONFIG.defaultWhatsAppLocal}
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  {settings.whatsappVerified
                    ? "Verified customer support line"
                    : "Temporary DigiFormation support number — requires Cheese Hut owner verification before launch."}
                </p>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#4ADE80] hover:underline"
                >
                  Open WhatsApp Chat <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-white/10 pt-4">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-amber-400" />
              <div>
                <p className="font-bold text-white">Branch Location</p>
                <p className="mt-1 text-xs text-zinc-400">{settings.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-white/10 pt-4">
              <Clock className="mt-1 h-5 w-5 shrink-0 text-amber-400" />
              <div>
                <p className="font-bold text-white">Opening Hours</p>
                <p className="mt-1 text-xs text-zinc-400">{settings.openingHours}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-400/25 bg-amber-400/5 p-5 text-xs text-zinc-300">
            <p className="flex items-center gap-2 font-bold text-amber-300">
              <ShieldAlert className="h-4 w-4" />
              Website Attribution Notice
            </p>
            <p className="mt-2 leading-relaxed">
              {BRAND_CONFIG.developer.disclaimer} Website created by{" "}
              <a
                href={BRAND_CONFIG.developer.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-amber-300 underline"
              >
                DigiFormation
              </a>
              .
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactFormClient
            whatsappNumber={settings.whatsappNumber}
            canPersistWrites={mode.canPersistWrites}
          />
        </div>
      </div>
    </div>
  );
}

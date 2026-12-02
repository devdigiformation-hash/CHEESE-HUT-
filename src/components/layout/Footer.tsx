import React from "react";
import Link from "next/link";
import { BRAND_CONFIG, buildWhatsAppUrl } from "@/lib/config";
import type { BusinessSettingsDTO } from "@/lib/types";
import { Clock, MapPin, Phone, AlertCircle, ExternalLink } from "lucide-react";

export function Footer({ settings }: { settings: BusinessSettingsDTO }) {
  const waHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Assalam-o-Alaikum Cheese Hut! I would like to connect regarding an order."
  );

  return (
    <footer className="no-print border-t border-white/10 bg-[#070709] text-zinc-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/images/cheese-hut-logo.png"
                alt="Cheese Hut"
                className="h-12 w-auto object-contain"
              />
              <div>
                <p className="text-base font-black text-white">Cheese Hut</p>
                <p className="text-xs text-amber-400">{BRAND_CONFIG.subtitle}</p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-zinc-400">
              Stone-baked pizzas, crispy burgers, grilled shawarma, golden fries, nuggets, and glazed wings crafted for Pakistani families.
            </p>
            <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 text-[11px] text-amber-200/90">
              <span className="flex items-center gap-1.5 font-semibold text-amber-300">
                <AlertCircle className="h-3.5 w-3.5" />
                Owner Verification Status
              </span>
              <p className="mt-1 text-zinc-400">
                Demo PKR pricing and placeholder branch details await Cheese Hut owner approval before launch.
              </p>
            </div>
          </div>

          {/* Explore Links */}
          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-amber-400">
              Explore
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/menu" className="hover:text-white">Full Menu</Link></li>
              <li><Link href="/order" className="hover:text-white">Order Online</Link></li>
              <li><Link href="/track-order" className="hover:text-white">Track Order</Link></li>
              <li><Link href="/about" className="hover:text-white">Our Story</Link></li>
              <li><Link href="/gallery" className="hover:text-white">Photo Gallery</Link></li>
              <li><Link href="/faq" className="hover:text-white">FAQs</Link></li>
            </ul>
          </div>

          {/* Legal & Portals */}
          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-amber-400">
              Policies & Portals
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/contact" className="hover:text-white">Contact & Inquiry</Link></li>
              <li><Link href="/privacy" className="hover:text-white">Privacy Policy (Draft)</Link></li>
              <li><Link href="/terms" className="hover:text-white">Terms & Order Policy</Link></li>
              <li><Link href="/account" className="hover:text-white">Customer Account</Link></li>
              <li><Link href="/admin" className="hover:text-white">Staff Admin Portal</Link></li>
              <li><Link href="/kitchen" className="hover:text-white">Kitchen Display</Link></li>
            </ul>
          </div>

          {/* Contact Column */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Branch & WhatsApp
            </h3>
            <div className="space-y-2.5 text-xs text-zinc-400">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  {settings.address}
                  {!settings.addressVerified && (
                    <span className="ml-1.5 rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-amber-300">
                      Unverified
                    </span>
                  )}
                </span>
              </p>
              <p className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>{settings.openingHours}</span>
              </p>
              <p className="flex items-start gap-2">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  WhatsApp: {BRAND_CONFIG.defaultWhatsAppLocal}
                  {!settings.whatsappVerified && (
                    <span className="block text-[10px] text-zinc-500">
                      Temporary DigiFormation support line (pending owner confirmation)
                    </span>
                  )}
                </span>
              </p>
            </div>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#25D366]/15 px-3.5 py-2 text-xs font-bold text-[#4ADE80] ring-1 ring-[#25D366]/35 hover:bg-[#25D366]/25"
            >
              Message on WhatsApp
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Bottom Bar with Mandatory DigiFormation Attribution */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-zinc-500 md:flex-row md:items-center">
          <div className="space-y-1">
            <p>© {new Date().getFullYear()} Cheese Hut. All restaurant rights reserved to owner upon launch verification.</p>
            <p className="text-[11px] text-zinc-500">
              {BRAND_CONFIG.developer.disclaimer}
            </p>
          </div>
          <a
            href={BRAND_CONFIG.developer.url}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="digiformation-credit"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:border-amber-400/40 hover:text-amber-300"
          >
            <span>{BRAND_CONFIG.developer.creditText}</span>
            <ExternalLink className="h-3.5 w-3.5 text-amber-400" />
          </a>
        </div>
      </div>
    </footer>
  );
}

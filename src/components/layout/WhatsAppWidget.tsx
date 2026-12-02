"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { buildWhatsAppUrl } from "@/lib/config";
import { useCart } from "../cart/CartProvider";

export function WhatsAppWidget({
  whatsappNumber,
  verified,
}: {
  whatsappNumber: string;
  verified: boolean;
}) {
  const pathname = usePathname();
  const { drawerOpen, totalCount, subtotalPkr } = useCart();
  const [hiddenForKeyboard, setHiddenForKeyboard] = useState(false);

  // Hide gracefully when soft keyboard shrinks mobile viewport height
  useEffect(() => {
    const vp = window.visualViewport;
    if (!vp) return;
    const onResize = () => {
      const keyboardOpen = window.innerHeight - vp.height > 150;
      setHiddenForKeyboard(keyboardOpen);
    };
    vp.addEventListener("resize", onResize);
    return () => vp.removeEventListener("resize", onResize);
  }, []);

  if (pathname?.startsWith("/admin") || pathname?.startsWith("/kitchen")) {
    return null;
  }
  if (drawerOpen || hiddenForKeyboard) {
    return null;
  }

  let message = "Assalam-o-Alaikum Cheese Hut! I would like to inquire about your menu and order options.";
  if (pathname?.startsWith("/menu/") && pathname.length > 6) {
    const slug = pathname.replace("/menu/", "");
    message = `Assalam-o-Alaikum Cheese Hut! I would like to ask about menu item: ${slug}`;
  } else if (pathname?.startsWith("/order/confirmation/")) {
    const id = pathname.replace("/order/confirmation/", "");
    message = `Assalam-o-Alaikum Cheese Hut! Inquiry regarding my order reference (${id}).`;
  } else if (totalCount > 0) {
    message = `Assalam-o-Alaikum Cheese Hut! I have ${totalCount} item(s) in my cart (Est. PKR ${subtotalPkr.toLocaleString("en-PK")}) and would like assistance.`;
  }

  const href = buildWhatsAppUrl(whatsappNumber, message);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Cheese Hut on WhatsApp"
      data-testid="floating-whatsapp-cta"
      className="no-print group fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex items-center gap-2.5 rounded-full bg-[#25D366] px-4 py-3 text-sm font-bold text-[#052E16] shadow-[0_12px_32px_rgba(37,211,102,0.4)] transition hover:scale-105 hover:bg-[#20BD5A] focus-visible:outline-2 focus-visible:outline-white sm:right-6 sm:bottom-6"
    >
      <svg
        viewBox="0 0 32 32"
        className="h-5 w-5 shrink-0 fill-current"
        aria-hidden="true"
      >
        <path d="M16.002 2.667C8.638 2.667 2.668 8.636 2.668 16c0 2.352.616 4.65 1.787 6.673L2.668 29.333l6.842-1.76A13.27 13.27 0 0 0 16.002 29.333C23.365 29.333 29.335 23.364 29.335 16S23.365 2.667 16.002 2.667zm7.775 18.87c-.324.91-1.902 1.742-2.63 1.845-.695.098-1.572.14-2.54-.16-.585-.185-1.335-.434-2.297-.85-4.041-1.745-6.68-5.822-6.88-6.088-.2-.267-1.644-2.186-1.644-4.17 0-1.984 1.04-2.96 1.409-3.364.369-.403.805-.504 1.073-.504.268 0 .536.002.771.014.248.012.58-.094.907.692.335.806 1.14 2.785 1.24 2.987.1.202.167.437.033.704-.134.267-.201.434-.402.668-.201.234-.423.523-.604.702-.201.201-.411.419-.176.822.235.403 1.045 1.724 2.244 2.792 1.542 1.375 2.842 1.801 3.245 2.002.402.201.637.168.871-.101.235-.268 1.006-1.174 1.274-1.577.268-.403.536-.336.905-.201.369.134 2.348 1.107 2.75 1.309.403.201.671.302.771.47.101.168.101.972-.223 1.883z" />
      </svg>
      <span className="hidden sm:inline">WhatsApp</span>
      {!verified && (
        <span className="hidden rounded-full bg-black/15 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-tight md:inline">
          Preview
        </span>
      )}
    </a>
  );
}

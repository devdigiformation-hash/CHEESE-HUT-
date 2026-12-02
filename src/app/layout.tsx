import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppWidget } from "@/components/layout/WhatsAppWidget";
import { getSessionUser } from "@/lib/auth";
import { getDatabaseMode } from "@/lib/db";
import { getBusinessSettings } from "@/lib/db/repository";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://cheese-hut.vercel.app"),
  title: {
    default: "Cheese Hut — Freshly Made. Happily Shared. | Pizza • Burgers • Shawarma",
    template: "%s | Cheese Hut",
  },
  description:
    "Cheese Hut restaurant experience featuring stone-baked Pakistani pizza, crispy burgers, grilled chicken shawarma, golden fries, nuggets, wings, and family dining.",
  openGraph: {
    title: "Cheese Hut — Freshly Made. Happily Shared.",
    description:
      "Pizza, Burgers, Shawarma, Fries, Nuggets, Wings & Cold Drinks prepared fresh in our open kitchen.",
    type: "website",
    images: ["/media/v1/poster.webp"],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [user, settings] = await Promise.all([
    getSessionUser(),
    getBusinessSettings(),
  ]);
  const dbMode = getDatabaseMode();

  return (
    <html lang="en" className={jakarta.className}>
      <body className="min-h-screen bg-[#09090B] text-zinc-100 antialiased">
        <CartProvider>
          <Navbar user={user} isDemoMode={dbMode.isDemoMode} />
          <CartDrawer />
          <main>{children}</main>
          <Footer settings={settings} />
          <WhatsAppWidget
            whatsappNumber={settings.whatsappNumber}
            verified={settings.whatsappVerified}
          />
        </CartProvider>
      </body>
    </html>
  );
}

import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://cheese-hut.vercel.app";
  const staticRoutes = [
    "",
    "/menu",
    "/order",
    "/about",
    "/gallery",
    "/contact",
    "/faq",
    "/track-order",
    "/privacy",
    "/terms",
  ].map((p) => ({
    url: `${base}${p}`,
    lastModified: new Date(),
  }));

  const products = await getProducts({ includeInactive: false });
  const productRoutes = products.map((p) => ({
    url: `${base}/menu/${p.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...productRoutes];
}

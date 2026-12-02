import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ProductDetailClient } from "@/components/menu/ProductDetailClient";
import {
  getBusinessSettings,
  getModifierGroups,
  getProductBySlug,
} from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Item Not Found" };
  return {
    title: product.name,
    description: product.shortDesc,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, modifierGroups, settings] = await Promise.all([
    getProductBySlug(slug),
    getModifierGroups(false),
    getBusinessSettings(),
  ]);

  if (!product) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <Link
        href="/menu"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-zinc-400 hover:text-amber-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Menu
      </Link>

      <ProductDetailClient
        product={product}
        modifierGroups={modifierGroups}
        whatsappNumber={settings.whatsappNumber}
      />
    </div>
  );
}

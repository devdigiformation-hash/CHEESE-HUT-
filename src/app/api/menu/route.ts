import { NextResponse } from "next/server";
import { getCategories, getModifierGroups, getProducts } from "@/lib/db/repository";

export async function GET() {
  const [categories, products, modifierGroups] = await Promise.all([
    getCategories(false),
    getProducts({ includeInactive: false }),
    getModifierGroups(false),
  ]);
  return NextResponse.json({ categories, products, modifierGroups });
}

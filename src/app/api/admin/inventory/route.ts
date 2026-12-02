import { NextResponse } from "next/server";
import { z } from "zod";
import { canManageMenuAndContent, getSessionUser } from "@/lib/auth";
import { DemoReadOnlyError } from "@/lib/db";
import { upsertInventoryItem } from "@/lib/db/admin-repository";

const invSchema = z.object({
  id: z.string().optional(),
  sku: z.string().trim().min(2).max(40),
  name: z.string().trim().min(2).max(100),
  unit: z.string().trim().min(1).max(20),
  quantityOnHand: z.number().int().min(0).max(100000),
  lowStockLevel: z.number().int().min(0).max(100000),
  notes: z.string().max(240).nullable().optional(),
});

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageMenuAndContent(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const body = await req.json();
    const parsed = invSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid inventory item" },
        { status: 400 }
      );
    }
    const id = await upsertInventoryItem(
      { ...parsed.data, notes: parsed.data.notes ?? null },
      user
    );
    return NextResponse.json({ id });
  } catch (err) {
    if (err instanceof DemoReadOnlyError) {
      return NextResponse.json({ error: err.message, demoReadOnly: true }, { status: 503 });
    }
    return NextResponse.json({ error: "Failed to save inventory item" }, { status: 400 });
  }
}

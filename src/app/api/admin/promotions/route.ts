import { NextResponse } from "next/server";
import { z } from "zod";
import { canManageMenuAndContent, getSessionUser } from "@/lib/auth";
import { DemoReadOnlyError } from "@/lib/db";
import { upsertPromotion } from "@/lib/db/admin-repository";

const promoSchema = z.object({
  id: z.string().optional().default(""),
  code: z.string().trim().min(2).max(32),
  description: z.string().trim().min(4).max(200),
  discountType: z.enum(["percent", "flat_pkr"]),
  discountValue: z.number().int().min(1).max(100000),
  minSubtotalPkr: z.number().int().min(0).max(100000),
  maxUses: z.number().int().min(1).max(100000),
  usedCount: z.number().int().min(0).default(0),
  startsAt: z.string().nullable().default(null),
  endsAt: z.string().nullable().default(null),
  isDemo: z.boolean().default(true),
  active: z.boolean().default(true),
});

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageMenuAndContent(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const body = await req.json();
    const parsed = promoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid promotion data" },
        { status: 400 }
      );
    }
    const id = await upsertPromotion(parsed.data, user);
    return NextResponse.json({ id });
  } catch (err) {
    if (err instanceof DemoReadOnlyError) {
      return NextResponse.json({ error: err.message, demoReadOnly: true }, { status: 503 });
    }
    return NextResponse.json({ error: "Failed to save promotion" }, { status: 400 });
  }
}

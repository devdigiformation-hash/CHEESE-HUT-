import { NextResponse } from "next/server";
import { z } from "zod";
import { canManageMenuAndContent, getSessionUser } from "@/lib/auth";
import { DemoReadOnlyError } from "@/lib/db";
import { upsertDeliveryZone } from "@/lib/db/admin-repository";

const zoneSchema = z.object({
  id: z.string().optional().default(""),
  name: z.string().trim().min(2).max(120),
  city: z.string().trim().min(2).max(80),
  feePkr: z.number().int().min(0).max(10000),
  minOrderPkr: z.number().int().min(0).max(50000),
  estMinutes: z.number().int().min(5).max(180),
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
    const parsed = zoneSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid delivery zone" },
        { status: 400 }
      );
    }
    const id = await upsertDeliveryZone(parsed.data, user);
    return NextResponse.json({ id });
  } catch (err) {
    if (err instanceof DemoReadOnlyError) {
      return NextResponse.json({ error: err.message, demoReadOnly: true }, { status: 503 });
    }
    return NextResponse.json({ error: "Failed to save delivery zone" }, { status: 400 });
  }
}

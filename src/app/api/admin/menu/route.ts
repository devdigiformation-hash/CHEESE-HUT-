import { NextResponse } from "next/server";
import { z } from "zod";
import { canManageMenuAndContent, getSessionUser } from "@/lib/auth";
import { DemoReadOnlyError } from "@/lib/db";
import { toggleProductAvailability, upsertProduct } from "@/lib/db/admin-repository";
import { productUpsertSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageMenuAndContent(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = productUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product data" },
        { status: 400 }
      );
    }
    const id = await upsertProduct(parsed.data, user);
    return NextResponse.json({ id });
  } catch (err) {
    if (err instanceof DemoReadOnlyError) {
      return NextResponse.json({ error: err.message, demoReadOnly: true }, { status: 503 });
    }
    const msg = err instanceof Error ? err.message : "Failed to save product";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

const toggleSchema = z.object({
  productId: z.string().min(1),
  available: z.boolean(),
});

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageMenuAndContent(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = toggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid toggle payload" }, { status: 400 });
    }
    await toggleProductAvailability(parsed.data.productId, parsed.data.available, user);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof DemoReadOnlyError) {
      return NextResponse.json({ error: err.message, demoReadOnly: true }, { status: 503 });
    }
    return NextResponse.json({ error: "Failed to toggle availability" }, { status: 400 });
  }
}

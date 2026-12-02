import { NextResponse } from "next/server";
import { canManageOrders, getSessionUser } from "@/lib/auth";
import { DemoReadOnlyError } from "@/lib/db";
import { transitionOrderStatus } from "@/lib/db/repository";
import { orderStatusUpdateSchema } from "@/lib/validation";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  if (!canManageOrders(user.role)) {
    return NextResponse.json({ error: "Insufficient role permissions" }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = orderStatusUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid status payload" },
        { status: 400 }
      );
    }

    const updated = await transitionOrderStatus(
      id,
      parsed.data.status,
      parsed.data.note,
      user
    );
    return NextResponse.json({ order: updated });
  } catch (err) {
    if (err instanceof DemoReadOnlyError) {
      return NextResponse.json({ error: err.message, demoReadOnly: true }, { status: 503 });
    }
    const msg = err instanceof Error ? err.message : "Failed to update order status";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

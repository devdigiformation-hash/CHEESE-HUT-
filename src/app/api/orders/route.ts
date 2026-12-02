import { NextResponse } from "next/server";
import { getSessionUser, isStaffRole } from "@/lib/auth";
import { DemoReadOnlyError } from "@/lib/db";
import { createOrder, listOrders } from "@/lib/db/repository";
import { checkoutPayloadSchema } from "@/lib/validation";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  if (isStaffRole(user.role)) {
    const status = searchParams.get("status") || undefined;
    const search = searchParams.get("search") || undefined;
    const orders = await listOrders({ status, search, limit: 150 });
    return NextResponse.json({ orders });
  }

  const orders = await listOrders({ userId: user.id, limit: 50 });
  return NextResponse.json({ orders });
}

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    const body = await req.json();
    const parsed = checkoutPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Validation failed",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const order = await createOrder(
      {
        ...parsed.data,
        customerEmail: parsed.data.customerEmail || undefined,
      },
      user?.id ?? null
    );

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    if (err instanceof DemoReadOnlyError) {
      return NextResponse.json(
        { error: err.message, demoReadOnly: true },
        { status: 503 }
      );
    }
    const msg = err instanceof Error ? err.message : "Order placement failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

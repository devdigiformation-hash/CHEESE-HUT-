import { NextResponse } from "next/server";
import { lookupOrderForTracking } from "@/lib/db/repository";
import { trackOrderSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = trackOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Provide valid Order ID and Pakistan mobile number" },
        { status: 400 }
      );
    }

    const order = await lookupOrderForTracking(parsed.data.orderNumber, parsed.data.phone);
    if (!order) {
      return NextResponse.json(
        { error: "No matching order found for that Order ID and mobile number." },
        { status: 404 }
      );
    }

    // Privacy-safe view: mask full street address & email on public lookup
    return NextResponse.json({
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        orderType: order.orderType,
        deliveryZoneName: order.deliveryZoneName,
        status: order.status,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        subtotalPkr: order.subtotalPkr,
        deliveryFeePkr: order.deliveryFeePkr,
        discountPkr: order.discountPkr,
        taxPkr: order.taxPkr,
        totalPkr: order.totalPkr,
        isDemo: order.isDemo,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        items: order.items,
        statusEvents: order.statusEvents,
      },
    });
  } catch {
    return NextResponse.json({ error: "Unable to look up order" }, { status: 500 });
  }
}

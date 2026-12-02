import { NextResponse } from "next/server";
import { z } from "zod";
import { calculateOrderQuote } from "@/lib/db/repository";
import { checkoutItemInputSchema } from "@/lib/validation";

const validateSchema = z.object({
  orderType: z.enum(["delivery", "pickup"]),
  deliveryZoneId: z.string().optional(),
  promoCode: z.string().optional(),
  items: z.array(checkoutItemInputSchema).min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = validateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid cart payload" },
        { status: 400 }
      );
    }
    const quote = await calculateOrderQuote(parsed.data);
    return NextResponse.json({ quote });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to calculate order quote";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

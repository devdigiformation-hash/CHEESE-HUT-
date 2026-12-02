import { NextResponse } from "next/server";
import { z } from "zod";
import { canManageMenuAndContent, canManageSettingsAndStaff, getSessionUser } from "@/lib/auth";
import { DemoReadOnlyError } from "@/lib/db";
import { saveBusinessSettings, saveContentBlock, saveFaqs } from "@/lib/db/admin-repository";
import { formatWhatsAppDigits } from "@/lib/config";

const settingsSchema = z.object({
  kind: z.literal("settings"),
  data: z.object({
    restaurantName: z.string().trim().min(2).max(80),
    tagline: z.string().trim().min(2).max(140),
    whatsappNumber: z.string().trim().min(10).max(20),
    whatsappVerified: z.boolean(),
    phoneNumber: z.string().trim().min(2).max(60),
    phoneVerified: z.boolean(),
    email: z.string().trim().min(2).max(100),
    emailVerified: z.boolean(),
    address: z.string().trim().min(2).max(200),
    city: z.string().trim().min(2).max(80),
    addressVerified: z.boolean(),
    openingHours: z.string().trim().min(2).max(120),
    hoursVerified: z.boolean(),
    deliveryEnabled: z.boolean(),
    pickupEnabled: z.boolean(),
    codEnabled: z.boolean(),
    onlinePaymentEnabled: z.boolean(),
    demoModeBanner: z.boolean(),
    taxRatePercent: z.number().min(0).max(30),
    noticeText: z.string().trim().max(400),
  }),
});

const contentSchema = z.object({
  kind: z.literal("content"),
  key: z.string().min(1),
  title: z.string().trim().min(2).max(160),
  body: z.string().trim().min(4).max(8000),
});

const faqsSchema = z.object({
  kind: z.literal("faqs"),
  faqs: z.array(
    z.object({
      id: z.string().min(1),
      category: z.string().trim().min(2).max(60),
      question: z.string().trim().min(4).max(240),
      answer: z.string().trim().min(4).max(1500),
    })
  ),
});

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();

    if (body?.kind === "settings") {
      if (!canManageSettingsAndStaff(user.role)) {
        return NextResponse.json({ error: "Owner role required to update branch settings" }, { status: 403 });
      }
      const parsed = settingsSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid settings" },
          { status: 400 }
        );
      }
      // Never allow enabling online payment without real merchant credentials configured
      const hasMerchantGateway = Boolean(process.env.PAYMENT_PROVIDER && process.env.PAYMENT_WEBHOOK_SECRET);
      await saveBusinessSettings(
        {
          ...parsed.data.data,
          whatsappNumber: formatWhatsAppDigits(parsed.data.data.whatsappNumber),
          onlinePaymentEnabled: hasMerchantGateway ? parsed.data.data.onlinePaymentEnabled : false,
        },
        user
      );
      return NextResponse.json({ ok: true });
    }

    if (!canManageMenuAndContent(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (body?.kind === "faqs") {
      const parsed = faqsSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid FAQ entries" }, { status: 400 });
      }
      await saveFaqs(parsed.data.faqs, user);
      return NextResponse.json({ ok: true });
    }

    const parsedContent = contentSchema.safeParse(body);
    if (!parsedContent.success) {
      return NextResponse.json({ error: "Invalid content block" }, { status: 400 });
    }
    await saveContentBlock(
      parsedContent.data.key,
      parsedContent.data.title,
      parsedContent.data.body,
      "{}",
      user
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof DemoReadOnlyError) {
      return NextResponse.json({ error: err.message, demoReadOnly: true }, { status: 503 });
    }
    return NextResponse.json({ error: "Failed to save settings" }, { status: 400 });
  }
}

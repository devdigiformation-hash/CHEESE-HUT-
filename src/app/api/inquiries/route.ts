import { NextResponse } from "next/server";
import { DemoReadOnlyError } from "@/lib/db";
import { createInquiry } from "@/lib/db/repository";
import { inquirySchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = inquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid inquiry form" },
        { status: 400 }
      );
    }
    const inquiry = await createInquiry({
      ...parsed.data,
      email: parsed.data.email || undefined,
    });
    return NextResponse.json({ inquiry }, { status: 201 });
  } catch (err) {
    if (err instanceof DemoReadOnlyError) {
      return NextResponse.json(
        { error: err.message, demoReadOnly: true },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: "Failed to submit inquiry" }, { status: 400 });
  }
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { canManageSettingsAndStaff, getSessionUser } from "@/lib/auth";
import { DemoReadOnlyError } from "@/lib/db";
import { createOrUpdateStaffMember } from "@/lib/db/admin-repository";

const staffSchema = z.object({
  id: z.string().optional(),
  email: z.string().trim().email(),
  name: z.string().trim().min(2).max(80),
  phone: z.string().max(30).optional(),
  role: z.enum(["owner", "manager", "kitchen", "cashier", "delivery", "customer"]),
  password: z.string().optional(),
  active: z.boolean().default(true),
});

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageSettingsAndStaff(user.role)) {
    return NextResponse.json({ error: "Owner role required to manage staff" }, { status: 403 });
  }
  try {
    const body = await req.json();
    const parsed = staffSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid staff payload" },
        { status: 400 }
      );
    }
    const id = await createOrUpdateStaffMember(parsed.data, user);
    return NextResponse.json({ id });
  } catch (err) {
    if (err instanceof DemoReadOnlyError) {
      return NextResponse.json({ error: err.message, demoReadOnly: true }, { status: 503 });
    }
    const msg = err instanceof Error ? err.message : "Failed to save staff account";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

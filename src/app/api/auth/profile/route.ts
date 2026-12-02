import { NextResponse } from "next/server";
import { z } from "zod";
import { SESSION_COOKIE_NAME, getSessionUser, signSessionToken } from "@/lib/auth";
import { DemoReadOnlyError } from "@/lib/db";
import { updateUserProfile } from "@/lib/db/repository";
import { pkPhoneSchema } from "@/lib/validation";

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: pkPhoneSchema,
});

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile details" },
        { status: 400 }
      );
    }
    const updated = await updateUserProfile(user.id, parsed.data);
    const res = NextResponse.json({ user: updated });
    res.cookies.set(SESSION_COOKIE_NAME, signSessionToken(updated), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    if (err instanceof DemoReadOnlyError) {
      return NextResponse.json({ error: err.message, demoReadOnly: true }, { status: 503 });
    }
    return NextResponse.json({ error: "Failed to update profile" }, { status: 400 });
  }
}

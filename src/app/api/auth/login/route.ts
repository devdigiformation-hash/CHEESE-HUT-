import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth";
import { getDatabaseMode } from "@/lib/db";
import { authenticateUser, recordAuditLog } from "@/lib/db/repository";
import { loginSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const mode = getDatabaseMode();
    if (!mode.canPersistWrites) {
      return NextResponse.json(
        {
          error:
            "Authentication requires a live database (DATABASE_URL not configured in Preview Demo Mode).",
          demoReadOnly: true,
        },
        { status: 503 }
      );
    }

    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials" },
        { status: 400 }
      );
    }

    const user = await authenticateUser(parsed.data.email, parsed.data.password);
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    await recordAuditLog(user, "auth.login", "user", user.id, { role: user.role });

    const token = signSessionToken(user);
    const res = NextResponse.json({ user });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}

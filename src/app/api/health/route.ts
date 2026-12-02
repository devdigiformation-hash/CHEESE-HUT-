import { NextResponse } from "next/server";
import { getDatabaseMode } from "@/lib/db";

export async function GET() {
  const mode = getDatabaseMode();
  return NextResponse.json({
    ok: true,
    service: "cheese-hut-web",
    database: mode,
    timestamp: new Date().toISOString(),
  });
}

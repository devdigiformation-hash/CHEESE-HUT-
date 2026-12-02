import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { SessionUser, UserRole } from "./types";

export const SESSION_COOKIE_NAME = "ch_session";

function getAuthSecret(): string {
  if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16) {
    return process.env.AUTH_SECRET;
  }
  // Ephemeral / dev deterministic secret so local dev works cleanly;
  // production deployments should always configure AUTH_SECRET in env vars.
  if (process.env.NODE_ENV === "production") {
    const fallbackSeed = process.env.VERCEL_PROJECT_ID || process.env.VERCEL_URL || "cheese-hut-prod-ephemeral";
    return crypto.createHash("sha256").update(`ch-v1-${fallbackSeed}`).digest("hex");
  }
  return "cheese-hut-local-dev-secret-change-in-production";
}

export function hasConfiguredAuthSecret(): boolean {
  return Boolean(process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, expectedHex] = parts;
  const actualBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, "hex");
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

interface TokenPayload {
  user: SessionUser;
  exp: number;
}

export function signSessionToken(user: SessionUser, ttlSeconds = 60 * 60 * 24 * 7): string {
  const payload: TokenPayload = {
    user,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", getAuthSecret()).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): SessionUser | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".", 2);
  if (!encoded || !sig) return null;
  const expectedSig = crypto.createHmac("sha256", getAuthSecret()).update(encoded).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as TokenPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    if (!parsed.user?.id || !parsed.user?.role) return null;
    return parsed.user;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function isStaffRole(role: UserRole): boolean {
  return ["owner", "manager", "kitchen", "cashier", "delivery"].includes(role);
}

export function canAccessAdmin(role: UserRole): boolean {
  return ["owner", "manager", "kitchen", "cashier", "delivery"].includes(role);
}

export function canManageMenuAndContent(role: UserRole): boolean {
  return ["owner", "manager"].includes(role);
}

export function canManageOrders(role: UserRole): boolean {
  return ["owner", "manager", "kitchen", "cashier", "delivery"].includes(role);
}

export function canManageSettingsAndStaff(role: UserRole): boolean {
  return role === "owner";
}

export function canAccessKitchen(role: UserRole): boolean {
  return ["owner", "manager", "kitchen"].includes(role);
}

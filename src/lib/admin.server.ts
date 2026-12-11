/**
 * Server-only admin credentials and session helpers.
 * Credentials are stored here as requested.
 * In production prefer environment variables; these are the fallback.
 */
import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "sinusujith@gmail.com";
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "sujji@PANDU123$$";

// Secret used to sign the admin session cookie. Override with ADMIN_SECRET in env.
const ADMIN_SECRET =
  process.env.ADMIN_SECRET || "worldwatch-admin-secret-change-me-in-prod-2026";

export function signAdminSession(): string {
  const payload = "admin";
  const sig = createHmac("sha256", ADMIN_SECRET).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifyAdminSession(cookie: string | null | undefined): boolean {
  if (!cookie) return false;
  const [payload, sig] = cookie.split(".");
  if (payload !== "admin" || !sig) return false;
  const expected = createHmac("sha256", ADMIN_SECRET).update(payload).digest("hex");
  try {
    return timingSafeEqual(Buffer.from(sig, "hex"), Buffer.from(expected, "hex"));
  } catch {
    return false;
  }
}

export function adminCookie(token: string, maxAge = 60 * 60 * 24 * 30): string {
  // Secure only when not in local development (browsers reject Secure cookies on plain http).
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `admin_session=${token}; Path=/; HttpOnly${secure}; SameSite=Lax; Max-Age=${maxAge}`;
}

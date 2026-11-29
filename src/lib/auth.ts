import crypto from "crypto";

const SECRET = process.env.ADMIN_SECRET || "resort-exotika-kota-super-secret-key-2026";
export const ADMIN_COOKIE_NAME = "exotika_admin_session";

export function verifyAdminPassword(password: string): boolean {
  const expected = process.env.ADMIN_PASSWORD || "exotika-admin-2026";
  return password === expected;
}

export function signAdminToken(payload: string, secret: string = SECRET): string {
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token: string | undefined, secret: string = SECRET): boolean {
  if (!token) return false;
  const lastDot = token.lastIndexOf(".");
  if (lastDot <= 0) return false;
  const payload = token.slice(0, lastDot);
  const sig = token.slice(lastDot + 1);
  const expectedSig = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  if (sig.length !== expectedSig.length) return false;
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig));
}

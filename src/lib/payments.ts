import crypto from "crypto";

export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string,
  secret: string
): boolean {
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  if (expected.length !== signature.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export function computePaymentAmount(
  totalAmount: number,
  alreadyPaid: number,
  option: "ADVANCE_25" | "FULL_100"
): number {
  const remaining = Math.max(0, totalAmount - alreadyPaid);
  if (option === "FULL_100") return remaining;
  const advanceTarget = Math.round(totalAmount * 0.25);
  return Math.min(remaining, Math.max(advanceTarget - alreadyPaid, remaining > 0 ? Math.min(remaining, advanceTarget) : 0));
}

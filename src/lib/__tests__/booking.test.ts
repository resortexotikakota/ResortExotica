import { describe, expect, it } from "vitest";
import {
  calculateEventEstimate,
  calculateNights,
  calculateRoomPriceBreakdown,
  calculateRoomTotal,
  hasDateOverlap,
} from "../booking";
import { signAdminToken, verifyAdminToken } from "../auth";
import { buildIcsContent } from "../ics";
import { computePaymentAmount, verifyRazorpaySignature } from "../payments";

describe("booking utilities", () => {
  it("detects overlapping date ranges while allowing touching checkout/checkin", () => {
    const dec1 = new Date("2026-12-01T00:00:00Z");
    const dec3 = new Date("2026-12-03T00:00:00Z");
    const dec5 = new Date("2026-12-05T00:00:00Z");
    const dec2 = new Date("2026-12-02T00:00:00Z");

    expect(hasDateOverlap(dec1, dec3, dec3, dec5)).toBe(false);
    expect(hasDateOverlap(dec1, dec3, dec2, dec5)).toBe(true);
  });

  it("calculates room total with meal plan, multiple rooms, add-ons, and 12% GST", () => {
    const nights = calculateNights(new Date("2026-12-10"), new Date("2026-12-12"));
    expect(nights).toBe(2);
    // DELUXE (1200) + BREAKFAST (550) = 1750 * 2 nights * 2 rooms = 7000 + 450 pickup = 7450 subtotal + 12% GST (894) = 8344
    const breakdown = calculateRoomPriceBreakdown("DELUXE", nights, "BREAKFAST", 2, ["KOTA_PICKUP"]);
    expect(breakdown.subtotal).toBe(7450);
    expect(breakdown.gstAmount).toBe(894);
    expect(breakdown.total).toBe(8344);
    expect(calculateRoomTotal("DELUXE", nights, "BREAKFAST", 2, ["KOTA_PICKUP"])).toBe(8344);
  });

  it("calculates marriage garden event estimate", () => {
    // ROYAL_MARIGOLD (165000) + 200 * 950 (190000) + 5 * 2800 (14000) = 369000
    const estimate = calculateEventEstimate("ROYAL_MARIGOLD", 200, 5);
    expect(estimate).toBe(369000);
  });
});

describe("auth utilities", () => {
  it("signs and verifies admin tokens and rejects tampering", () => {
    const token = signAdminToken("admin:2026", "test-secret");
    expect(verifyAdminToken(token, "test-secret")).toBe(true);
    expect(verifyAdminToken(token + "x", "test-secret")).toBe(false);
    expect(verifyAdminToken(undefined, "test-secret")).toBe(false);
  });
});

describe("ics generator", () => {
  it("produces valid VCALENDAR output", () => {
    const ics = buildIcsContent({
      uid: "EXO-1001",
      title: "Resort Exotika Stay",
      description: "Booking EXO-1001",
      location: "Kunadi, Kota",
      startDate: new Date("2026-12-10T12:00:00Z"),
      endDate: new Date("2026-12-12T10:00:00Z"),
    });
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("UID:EXO-1001@resortexotika.in");
    expect(ics).toContain("END:VCALENDAR");
  });
});

describe("payment utilities", () => {
  it("computes 25% advance and remaining full balance", () => {
    expect(computePaymentAmount(10000, 0, "ADVANCE_25")).toBe(2500);
    expect(computePaymentAmount(10000, 2500, "FULL_100")).toBe(7500);
    expect(computePaymentAmount(10000, 10000, "FULL_100")).toBe(0);
  });

  it("verifies Razorpay HMAC-SHA256 signature", async () => {
    const crypto = await import("crypto");
    const secret = "rzp_test_secret";
    const sig = crypto.createHmac("sha256", secret).update("order_1|pay_1").digest("hex");
    expect(verifyRazorpaySignature("order_1", "pay_1", sig, secret)).toBe(true);
    const tampered = (sig[0] === "0" ? "1" : "0") + sig.slice(1);
    expect(verifyRazorpaySignature("order_1", "pay_1", tampered, secret)).toBe(false);
  });
});

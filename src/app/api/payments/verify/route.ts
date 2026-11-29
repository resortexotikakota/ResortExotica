import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyRazorpaySignature } from "@/lib/payments";

export async function POST(req: NextRequest) {
  try {
    const {
      bookingRef,
      mode,
      amountInr,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    } = await req.json();

    if (!bookingRef?.trim() || !amountInr || Number(amountInr) <= 0) {
      return NextResponse.json({ error: "Invalid payment verification payload" }, { status: 400 });
    }

    if (mode === "RAZORPAY") {
      const secret = process.env.RAZORPAY_KEY_SECRET;
      if (!secret || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        return NextResponse.json({ error: "Missing Razorpay signature details" }, { status: 400 });
      }
      const valid = verifyRazorpaySignature(
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
        secret
      );
      if (!valid) {
        return NextResponse.json({ error: "Payment signature verification failed" }, { status: 400 });
      }
    }

    const booking = await prisma.roomBooking.findUnique({
      where: { referenceCode: bookingRef.trim().toUpperCase() },
    });
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    const newDeposit = Math.min(booking.totalAmount, booking.depositAmount + Number(amountInr));
    const updated = await prisma.roomBooking.update({
      where: { id: booking.id },
      data: {
        depositAmount: newDeposit,
        status: booking.status === "PENDING" ? "CONFIRMED" : booking.status,
      },
    });

    const receiptId = razorpayPaymentId || `pay_demo_${Date.now()}`;
    return NextResponse.json({
      verified: true,
      receiptId,
      booking: updated,
    });
  } catch (error) {
    console.error("Verify payment error:", error);
    return NextResponse.json({ error: "Failed to verify payment" }, { status: 500 });
  }
}

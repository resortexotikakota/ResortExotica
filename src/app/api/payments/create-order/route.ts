import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { computePaymentAmount } from "@/lib/payments";

export async function POST(req: NextRequest) {
  try {
    const { bookingRef, paymentOption = "ADVANCE_25" } = await req.json();
    if (!bookingRef?.trim()) {
      return NextResponse.json({ error: "Booking reference is required" }, { status: 400 });
    }

    const booking = await prisma.roomBooking.findUnique({
      where: { referenceCode: bookingRef.trim().toUpperCase() },
    });

    if (!booking) {
      return NextResponse.json({ error: "Room booking not found" }, { status: 404 });
    }

    const amountInr = computePaymentAmount(
      booking.totalAmount,
      booking.depositAmount,
      paymentOption === "FULL_100" ? "FULL_100" : "ADVANCE_25"
    );

    if (amountInr <= 0) {
      return NextResponse.json({ error: "Booking is already fully paid" }, { status: 400 });
    }

    const amountPaise = amountInr * 100;
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (keyId && keySecret) {
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: "INR",
          receipt: booking.referenceCode,
          notes: { bookingRef: booking.referenceCode, guestName: booking.guestName },
        }),
      });

      const order = await rzpRes.json();
      if (!rzpRes.ok) {
        return NextResponse.json(
          { error: order?.error?.description || "Failed to create Razorpay order" },
          { status: 502 }
        );
      }

      return NextResponse.json({
        mode: "RAZORPAY",
        keyId,
        orderId: order.id,
        amountInr,
        amountPaise,
        guestName: booking.guestName,
        guestPhone: booking.guestPhone,
        guestEmail: booking.guestEmail,
      });
    }

    return NextResponse.json({
      mode: "DEMO_GATEWAY",
      orderId: `order_demo_${Date.now()}`,
      amountInr,
      amountPaise,
      guestName: booking.guestName,
      guestPhone: booking.guestPhone,
      guestEmail: booking.guestEmail,
    });
  } catch (error) {
    console.error("Create payment order error:", error);
    return NextResponse.json({ error: "Failed to initiate payment" }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { bookingRef, roomNumber, requestType, details } = body;

    if (!bookingRef?.trim() || !requestType || !details?.trim()) {
      return NextResponse.json(
        { error: "Booking reference, request type, and details are required" },
        { status: 400 }
      );
    }

    const normalizedRef = bookingRef.trim().toUpperCase();
    const [roomB, eventB, tableB] = await Promise.all([
      prisma.roomBooking.findUnique({ where: { referenceCode: normalizedRef } }),
      prisma.eventBooking.findUnique({ where: { referenceCode: normalizedRef } }),
      prisma.tableReservation.findUnique({ where: { referenceCode: normalizedRef } }),
    ]);

    if (!roomB && !eventB && !tableB) {
      return NextResponse.json({ error: "Invalid booking reference code" }, { status: 404 });
    }

    const request = await prisma.serviceRequest.create({
      data: {
        bookingRef: normalizedRef,
        roomNumber: roomNumber?.trim() || null,
        requestType,
        details: details.trim(),
        status: "OPEN",
      },
    });

    return NextResponse.json({ request }, { status: 201 });
  } catch (error) {
    console.error("Service request error:", error);
    return NextResponse.json({ error: "Failed to submit request" }, { status: 500 });
  }
}

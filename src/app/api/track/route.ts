import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const ref = searchParams.get("ref")?.trim().toUpperCase();
    const phone = searchParams.get("phone")?.trim();

    if (!ref || !phone) {
      return NextResponse.json(
        { error: "Both reference code and phone number are required" },
        { status: 400 }
      );
    }

    const serviceRequests = await prisma.serviceRequest.findMany({
      where: { bookingRef: ref },
      orderBy: { createdAt: "desc" },
    });

    const roomBooking = await prisma.roomBooking.findFirst({
      where: { referenceCode: ref, guestPhone: phone },
      include: { rooms: { include: { room: true } } },
    });

    if (roomBooking) {
      return NextResponse.json({
        type: "ROOM",
        booking: roomBooking,
        serviceRequests,
      });
    }

    const eventBooking = await prisma.eventBooking.findFirst({
      where: { referenceCode: ref, hostPhone: phone },
    });

    if (eventBooking) {
      return NextResponse.json({
        type: "EVENT",
        booking: eventBooking,
        serviceRequests,
      });
    }

    const tableReservation = await prisma.tableReservation.findFirst({
      where: { referenceCode: ref, guestPhone: phone },
      include: { table: true },
    });

    if (tableReservation) {
      return NextResponse.json({
        type: "TABLE",
        booking: tableReservation,
        serviceRequests,
      });
    }

    return NextResponse.json(
      { error: "No matching booking found for that reference code and phone number." },
      { status: 404 }
    );
  } catch (error) {
    console.error("Track error:", error);
    return NextResponse.json({ error: "Failed to look up booking" }, { status: 500 });
  }
}

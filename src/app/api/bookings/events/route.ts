import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateEventEstimate, generateReferenceCode } from "@/lib/booking";
import { EVENT_PACKAGES, type EventPackageKey } from "@/lib/constants";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      eventType = "WEDDING",
      layoutPreset = "MANDAP",
      hostName,
      hostPhone,
      hostEmail,
      eventDate: eventDateStr,
      guestCount = 200,
      packageTier = "ROYAL_MARIGOLD",
      roomsBlocked = 0,
      isSiteVisit = false,
      holdDate = false,
      notes,
    } = body;

    if (!hostName?.trim() || !hostPhone?.trim()) {
      return NextResponse.json({ error: "Host name and phone are required" }, { status: 400 });
    }
    if (!EVENT_PACKAGES[packageTier as EventPackageKey]) {
      return NextResponse.json({ error: "Invalid event package tier" }, { status: 400 });
    }

    const eventDate = new Date(eventDateStr);
    if (isNaN(eventDate.getTime())) {
      return NextResponse.json({ error: "Valid event date is required" }, { status: 400 });
    }

    const reqGuests = Number(guestCount);
    const reqRooms = Number(roomsBlocked);
    if (reqGuests < 20 || reqRooms < 0) {
      return NextResponse.json({ error: "Invalid guest count or room block" }, { status: 400 });
    }

    if (holdDate && !isSiteVisit) {
      const dayStart = new Date(eventDate);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(eventDate);
      dayEnd.setHours(23, 59, 59, 999);

      const locked = await prisma.eventBooking.findFirst({
        where: {
          eventDate: { gte: dayStart, lte: dayEnd },
          status: { in: ["DATE_HELD", "CONFIRMED"] },
        },
      });
      if (locked) {
        return NextResponse.json(
          { error: `Marriage Garden is already reserved on that date (${locked.referenceCode}). You may still schedule a site visit.` },
          { status: 409 }
        );
      }
    }

    let ref = generateReferenceCode("EXO-EVT");
    while (await prisma.eventBooking.findUnique({ where: { referenceCode: ref } })) {
      ref = generateReferenceCode("EXO-EVT");
    }

    const estimatedTotal = calculateEventEstimate(
      packageTier as EventPackageKey,
      reqGuests,
      reqRooms
    );

    const status = isSiteVisit ? "SITE_VISIT" : holdDate ? "DATE_HELD" : "INQUIRY";

    const eventBooking = await prisma.eventBooking.create({
      data: {
        referenceCode: ref,
        eventType,
        layoutPreset,
        hostName: hostName.trim(),
        hostPhone: hostPhone.trim(),
        hostEmail: hostEmail?.trim() || null,
        eventDate,
        guestCount: reqGuests,
        packageTier,
        roomsBlocked: reqRooms,
        estimatedTotal,
        depositPaid: holdDate ? Math.round(estimatedTotal * 0.2) : 0,
        isSiteVisit: Boolean(isSiteVisit),
        status,
        notes: notes?.trim() || null,
      },
    });

    return NextResponse.json({ eventBooking }, { status: 201 });
  } catch (error) {
    console.error("Event booking error:", error);
    return NextResponse.json({ error: "Failed to create event booking" }, { status: 500 });
  }
}

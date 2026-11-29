import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hasDateOverlap } from "@/lib/booking";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const checkInStr = searchParams.get("checkIn");
    const checkOutStr = searchParams.get("checkOut");
    const eventDateStr = searchParams.get("eventDate");
    const diningDateStr = searchParams.get("diningDate");
    const timeSlot = searchParams.get("timeSlot") || "20:00";

    const rooms = await prisma.room.findMany({ orderBy: { roomNumber: "asc" } });
    const categories: Record<string, { total: number; available: number }> = {
      DELUXE: { total: 0, available: 0 },
      BALCONY: { total: 0, available: 0 },
      FAMILY: { total: 0, available: 0 },
    };

    let blockedRoomIds = new Set<number>();

    if (checkInStr && checkOutStr) {
      const checkIn = new Date(checkInStr);
      const checkOut = new Date(checkOutStr);
      if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime()) || checkOut <= checkIn) {
        return NextResponse.json({ error: "Invalid check-in / check-out dates" }, { status: 400 });
      }

      const activeBookings = await prisma.roomBooking.findMany({
        where: {
          status: { in: ["PENDING", "CONFIRMED", "CHECKED_IN"] },
        },
        include: { rooms: true },
      });

      for (const b of activeBookings) {
        if (hasDateOverlap(checkIn, checkOut, b.checkIn, b.checkOut)) {
          for (const alloc of b.rooms) {
            blockedRoomIds.add(alloc.roomId);
          }
        }
      }
    }

    for (const room of rooms) {
      if (!categories[room.category]) {
        categories[room.category] = { total: 0, available: 0 };
      }
      categories[room.category].total += 1;
      if (room.status !== "MAINTENANCE" && !blockedRoomIds.has(room.id)) {
        categories[room.category].available += 1;
      }
    }

    let gardenAvailable = true;
    let lockedEventRef: string | null = null;
    if (eventDateStr) {
      const target = new Date(eventDateStr);
      if (!isNaN(target.getTime())) {
        const dayStart = new Date(target);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(target);
        dayEnd.setHours(23, 59, 59, 999);

        const existingEvent = await prisma.eventBooking.findFirst({
          where: {
            eventDate: { gte: dayStart, lte: dayEnd },
            status: { in: ["DATE_HELD", "CONFIRMED"] },
          },
        });
        if (existingEvent) {
          gardenAvailable = false;
          lockedEventRef = existingEvent.referenceCode;
        }
      }
    }

    const tables = await prisma.diningTable.findMany({ orderBy: { tableCode: "asc" } });
    let reservedTableIds = new Set<number>();
    if (diningDateStr) {
      const dTarget = new Date(diningDateStr);
      if (!isNaN(dTarget.getTime())) {
        const dStart = new Date(dTarget);
        dStart.setHours(0, 0, 0, 0);
        const dEnd = new Date(dTarget);
        dEnd.setHours(23, 59, 59, 999);
        const reservations = await prisma.tableReservation.findMany({
          where: {
            reservationDate: { gte: dStart, lte: dEnd },
            timeSlot,
            status: { in: ["CONFIRMED", "SEATED"] },
          },
        });
        reservedTableIds = new Set(reservations.map((r) => r.tableId));
      }
    }

    return NextResponse.json({
      roomsByCategory: categories,
      gardenAvailable,
      lockedEventRef,
      tables: tables.map((t) => ({
        ...t,
        available: !reservedTableIds.has(t.id),
      })),
    });
  } catch (error) {
    console.error("Availability error:", error);
    return NextResponse.json({ error: "Failed to check availability" }, { status: 500 });
  }
}

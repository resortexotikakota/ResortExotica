import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [rooms, roomBookings, eventBookings, tableReservations, serviceRequests] =
    await Promise.all([
      prisma.room.findMany({ orderBy: { roomNumber: "asc" } }),
      prisma.roomBooking.findMany({
        orderBy: { createdAt: "desc" },
        include: { rooms: { include: { room: true } } },
      }),
      prisma.eventBooking.findMany({ orderBy: { eventDate: "asc" } }),
      prisma.tableReservation.findMany({
        orderBy: { createdAt: "desc" },
        include: { table: true },
      }),
      prisma.serviceRequest.findMany({ orderBy: { createdAt: "desc" } }),
    ]);

  const occupiedRooms = rooms.filter((r) => r.status === "OCCUPIED").length;
  const openRequests = serviceRequests.filter((r) => r.status !== "DONE").length;
  const roomRevenue = roomBookings
    .filter((b) => b.status !== "CANCELLED")
    .reduce((sum, b) => sum + b.totalAmount, 0);
  const eventRevenue = eventBookings
    .filter((e) => e.status === "CONFIRMED" || e.status === "DATE_HELD")
    .reduce((sum, e) => sum + e.estimatedTotal, 0);

  return NextResponse.json({
    kpis: {
      totalRooms: rooms.length,
      occupiedRooms,
      occupancyPct: rooms.length ? Math.round((occupiedRooms / rooms.length) * 100) : 0,
      upcomingEvents: eventBookings.filter((e) => e.status !== "CANCELLED").length,
      openRequests,
      totalPipelineRevenue: roomRevenue + eventRevenue,
    },
    rooms,
    roomBookings,
    eventBookings,
    tableReservations,
    serviceRequests,
  });
}

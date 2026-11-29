import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/lib/auth";
import { notifyOwner } from "@/lib/notify";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const bookingId = Number(id);
  const { kind, status, depositAmount } = await req.json();

  if (kind === "ROOM") {
    const updated = await prisma.roomBooking.update({
      where: { id: bookingId },
      data: {
        ...(status ? { status } : {}),
        ...(depositAmount !== undefined ? { depositAmount: Number(depositAmount) } : {}),
      },
      include: { rooms: { include: { room: true } } },
    });

    // Sync assigned room status on check-in / check-out
    if (status === "CHECKED_IN") {
      await prisma.room.updateMany({
        where: { id: { in: updated.rooms.map((r: { roomId: number }) => r.roomId) } },
        data: { status: "OCCUPIED" },
      });
      void notifyOwner("GUEST_CHECKED_IN", {
        referenceCode: updated.referenceCode,
        guestName: updated.guestName,
        rooms: updated.rooms.map((r: { room: { roomNumber: string } }) => r.room.roomNumber),
      });
    } else if (status === "CHECKED_OUT") {
      await prisma.room.updateMany({
        where: { id: { in: updated.rooms.map((r) => r.roomId) } },
        data: { status: "DIRTY" },
      });
    }

    return NextResponse.json({ updated });
  }

  if (kind === "EVENT") {
    const updated = await prisma.eventBooking.update({
      where: { id: bookingId },
      data: {
        ...(status ? { status } : {}),
        ...(depositAmount !== undefined ? { depositPaid: Number(depositAmount) } : {}),
      },
    });
    return NextResponse.json({ updated });
  }

  if (kind === "TABLE") {
    const updated = await prisma.tableReservation.update({
      where: { id: bookingId },
      data: { status },
    });
    return NextResponse.json({ updated });
  }

  return NextResponse.json({ error: "Invalid booking kind" }, { status: 400 });
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateReferenceCode } from "@/lib/booking";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      tableCode,
      guestName,
      guestPhone,
      reservationDate: dateStr,
      timeSlot = "20:00",
      partySize = 2,
      occasion,
    } = body;

    if (!guestName?.trim() || !guestPhone?.trim() || !tableCode) {
      return NextResponse.json({ error: "Table, guest name, and phone are required" }, { status: 400 });
    }

    const reservationDate = new Date(dateStr);
    if (isNaN(reservationDate.getTime())) {
      return NextResponse.json({ error: "Valid reservation date is required" }, { status: 400 });
    }

    const table = await prisma.diningTable.findUnique({ where: { tableCode } });
    if (!table) {
      return NextResponse.json({ error: "Table not found" }, { status: 404 });
    }

    const dayStart = new Date(reservationDate);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(reservationDate);
    dayEnd.setHours(23, 59, 59, 999);

    const conflict = await prisma.tableReservation.findFirst({
      where: {
        tableId: table.id,
        reservationDate: { gte: dayStart, lte: dayEnd },
        timeSlot,
        status: { in: ["CONFIRMED", "SEATED"] },
      },
    });

    if (conflict) {
      return NextResponse.json(
        { error: `Table ${tableCode} is already reserved for ${timeSlot} on that date.` },
        { status: 409 }
      );
    }

    let ref = generateReferenceCode("EXO-TBL");
    while (await prisma.tableReservation.findUnique({ where: { referenceCode: ref } })) {
      ref = generateReferenceCode("EXO-TBL");
    }

    const reservation = await prisma.tableReservation.create({
      data: {
        referenceCode: ref,
        tableId: table.id,
        guestName: guestName.trim(),
        guestPhone: guestPhone.trim(),
        reservationDate,
        timeSlot,
        partySize: Number(partySize) || 2,
        occasion: occasion?.trim() || null,
        status: "CONFIRMED",
      },
      include: { table: true },
    });

    return NextResponse.json({ reservation }, { status: 201 });
  } catch (error) {
    console.error("Table reservation error:", error);
    return NextResponse.json({ error: "Failed to reserve table" }, { status: 500 });
  }
}

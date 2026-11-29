import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  calculateNights,
  calculateRoomTotal,
  generateReferenceCode,
  hasDateOverlap,
} from "@/lib/booking";
import { ROOM_CATEGORIES, type MealPlanKey, type RoomCategoryKey } from "@/lib/constants";
import { notifyOwner } from "@/lib/notify";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      guestName,
      guestPhone,
      guestEmail,
      category,
      roomsCount = 1,
      checkIn: checkInStr,
      checkOut: checkOutStr,
      guestsCount = 2,
      mealPlan = "BREAKFAST",
      addOns = [],
    } = body;

    if (!guestName?.trim() || !guestPhone?.trim()) {
      return NextResponse.json({ error: "Guest name and phone are required" }, { status: 400 });
    }
    if (!ROOM_CATEGORIES[category as RoomCategoryKey]) {
      return NextResponse.json({ error: "Invalid room category" }, { status: 400 });
    }

    const checkIn = new Date(checkInStr);
    const checkOut = new Date(checkOutStr);
    if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime()) || checkOut <= checkIn) {
      return NextResponse.json({ error: "Check-out date must be after check-in date" }, { status: 400 });
    }

    const reqRooms = Number(roomsCount);
    const reqGuests = Number(guestsCount);
    if (!Number.isInteger(reqRooms) || reqRooms < 1 || !Number.isInteger(reqGuests) || reqGuests < 1) {
      return NextResponse.json({ error: "Invalid rooms or guests count" }, { status: 400 });
    }

    const booking = await prisma.$transaction(async (tx) => {
      const candidateRooms = await tx.room.findMany({
        where: {
          category,
          status: { not: "MAINTENANCE" },
        },
        orderBy: { roomNumber: "asc" },
      });

      const activeBookings = await tx.roomBooking.findMany({
        where: {
          category,
          status: { in: ["PENDING", "CONFIRMED", "CHECKED_IN"] },
        },
        include: { rooms: true },
      });

      const blockedIds = new Set<number>();
      for (const b of activeBookings) {
        if (hasDateOverlap(checkIn, checkOut, b.checkIn, b.checkOut)) {
          for (const alloc of b.rooms) {
            blockedIds.add(alloc.roomId);
          }
        }
      }

      const availableRooms = candidateRooms.filter((r) => !blockedIds.has(r.id));
      if (availableRooms.length < reqRooms) {
        throw new Error(`CONFLICT:Only ${availableRooms.length} ${category} room(s) available for those dates`);
      }

      const chosenRooms = availableRooms.slice(0, reqRooms);
      const nights = calculateNights(checkIn, checkOut);
      const totalAmount = calculateRoomTotal(
        category as RoomCategoryKey,
        nights,
        mealPlan as MealPlanKey,
        reqRooms,
        Array.isArray(addOns) ? addOns : []
      );

      let ref = generateReferenceCode("EXO");
      while (await tx.roomBooking.findUnique({ where: { referenceCode: ref } })) {
        ref = generateReferenceCode("EXO");
      }

      return tx.roomBooking.create({
        data: {
          referenceCode: ref,
          guestName: guestName.trim(),
          guestPhone: guestPhone.trim(),
          guestEmail: guestEmail?.trim() || null,
          category,
          roomsCount: reqRooms,
          checkIn,
          checkOut,
          guestsCount: reqGuests,
          mealPlan,
          addOns: JSON.stringify(Array.isArray(addOns) ? addOns : []),
          totalAmount,
          depositAmount: 0,
          status: "CONFIRMED",
          rooms: {
            create: chosenRooms.map((r) => ({ roomId: r.id })),
          },
        },
        include: {
          rooms: { include: { room: true } },
        },
      });
    });

    void notifyOwner("NEW_ROOM_BOOKING", {
      referenceCode: booking.referenceCode,
      guestName: booking.guestName,
      guestPhone: booking.guestPhone,
      category: booking.category,
      roomsCount: booking.roomsCount,
      totalAmount: booking.totalAmount,
    });

    return NextResponse.json({ booking }, { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to create room booking";
    if (msg.startsWith("CONFLICT:")) {
      return NextResponse.json({ error: msg.replace("CONFLICT:", "") }, { status: 409 });
    }
    console.error("Room booking error:", error);
    return NextResponse.json({ error: "Failed to create room booking" }, { status: 500 });
  }
}

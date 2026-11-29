import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Ensure all 50 rooms exist and reflect ₹1,200 - ₹4,000 pricing
  const desiredRooms = [];
  // Floor 1: 101-120 (20 rooms) Deluxe Double Occupancy (1200)
  for (let i = 1; i <= 20; i++) {
    desiredRooms.push({
      roomNumber: `1${String(i).padStart(2, "0")}`,
      floor: 1,
      category: "DELUXE",
      pricePerNight: 1200,
      status: i <= 2 ? "OCCUPIED" : i === 20 ? "DIRTY" : "CLEAN",
    });
  }
  // Floor 2: 201-215 (15 rooms) Luxury Triple Occupancy (2500)
  for (let i = 1; i <= 15; i++) {
    desiredRooms.push({
      roomNumber: `2${String(i).padStart(2, "0")}`,
      floor: 2,
      category: "BALCONY",
      pricePerNight: 2500,
      status: i === 1 ? "OCCUPIED" : "CLEAN",
    });
  }
  // Floor 3: 301-315 (15 rooms) Royal Exotika Suite (4000)
  for (let i = 1; i <= 15; i++) {
    desiredRooms.push({
      roomNumber: `3${String(i).padStart(2, "0")}`,
      floor: 3,
      category: "FAMILY",
      pricePerNight: 4000,
      status: i === 15 ? "MAINTENANCE" : "CLEAN",
    });
  }
  for (const r of desiredRooms) {
    await prisma.room.upsert({
      where: { roomNumber: r.roomNumber },
      update: { floor: r.floor, category: r.category, pricePerNight: r.pricePerNight },
      create: r,
    });
  }

  const existingTables = await prisma.diningTable.count();
  if (existingTables === 0) {
    const tablesData = [
      { tableCode: "IN-01", zone: "INDOOR_AC", seats: 2 },
      { tableCode: "IN-02", zone: "INDOOR_AC", seats: 4 },
      { tableCode: "IN-03", zone: "INDOOR_AC", seats: 4 },
      { tableCode: "IN-04", zone: "INDOOR_AC", seats: 6 },
      { tableCode: "IN-05", zone: "INDOOR_AC", seats: 6 },
      { tableCode: "IN-06", zone: "INDOOR_AC", seats: 8 },
      { tableCode: "GD-01", zone: "GARDEN_TERRACE", seats: 2 },
      { tableCode: "GD-02", zone: "GARDEN_TERRACE", seats: 4 },
      { tableCode: "GD-03", zone: "GARDEN_TERRACE", seats: 4 },
      { tableCode: "GD-04", zone: "GARDEN_TERRACE", seats: 6 },
      { tableCode: "GD-05", zone: "GARDEN_TERRACE", seats: 6 },
      { tableCode: "GD-06", zone: "GARDEN_TERRACE", seats: 8 },
    ];
    await prisma.diningTable.createMany({ data: tablesData });
  }

  const existingBookings = await prisma.roomBooking.count();
  if (existingBookings === 0) {
    const room101 = await prisma.room.findUnique({ where: { roomNumber: "101" } });
    const room201 = await prisma.room.findUnique({ where: { roomNumber: "201" } });

    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const dayAfter = new Date(today);
    dayAfter.setDate(today.getDate() + 3);

    if (room101) {
      await prisma.roomBooking.create({
        data: {
          referenceCode: "EXO-1001",
          guestName: "Aarav Sharma",
          guestPhone: "9829011223",
          guestEmail: "aarav.sharma@example.com",
          category: "DELUXE",
          roomsCount: 1,
          checkIn: today,
          checkOut: dayAfter,
          guestsCount: 2,
          mealPlan: "BREAKFAST",
          addOns: JSON.stringify(["KOTA_PICKUP"]),
          totalAmount: 10500,
          depositAmount: 3000,
          status: "CHECKED_IN",
          rooms: { create: [{ roomId: room101.id }] },
        },
      });
    }

    if (room201) {
      await prisma.roomBooking.create({
        data: {
          referenceCode: "EXO-1002",
          guestName: "Priya Rathore",
          guestPhone: "9829044556",
          guestEmail: "priya.r@example.com",
          category: "BALCONY",
          roomsCount: 1,
          checkIn: tomorrow,
          checkOut: dayAfter,
          guestsCount: 2,
          mealPlan: "FULL_BOARD",
          addOns: JSON.stringify([]),
          totalAmount: 9900,
          depositAmount: 2500,
          status: "CONFIRMED",
          rooms: { create: [{ roomId: room201.id }] },
        },
      });
    }
  }

  const existingEvents = await prisma.eventBooking.count();
  if (existingEvents === 0) {
    const nextMonth = new Date();
    nextMonth.setDate(nextMonth.getDate() + 18);

    await prisma.eventBooking.create({
      data: {
        referenceCode: "EXO-EVT-2026",
        eventType: "WEDDING",
        layoutPreset: "MANDAP",
        hostName: "Vikramaditya Singh",
        hostPhone: "9829077889",
        hostEmail: "vikram.singh@example.com",
        eventDate: nextMonth,
        guestCount: 320,
        packageTier: "ROYAL_MARIGOLD",
        roomsBlocked: 10,
        estimatedTotal: 497000,
        depositPaid: 100000,
        isSiteVisit: false,
        status: "CONFIRMED",
        notes: "Marigold mandap with evening shehnai & Rajasthani thali dinner.",
      },
    });
  }

  const existingTableRes = await prisma.tableReservation.count();
  if (existingTableRes === 0) {
    const gardenTable = await prisma.diningTable.findUnique({ where: { tableCode: "GD-02" } });
    if (gardenTable) {
      await prisma.tableReservation.create({
        data: {
          referenceCode: "EXO-TBL-301",
          tableId: gardenTable.id,
          guestName: "Neha Gupta",
          guestPhone: "9829099001",
          reservationDate: new Date(),
          timeSlot: "20:00",
          partySize: 4,
          occasion: "Family Dinner",
          status: "CONFIRMED",
        },
      });
    }
  }

  const existingRequests = await prisma.serviceRequest.count();
  if (existingRequests === 0) {
    await prisma.serviceRequest.createMany({
      data: [
        {
          bookingRef: "EXO-1001",
          roomNumber: "101",
          requestType: "CAB_TRANSFER",
          details: "Evening drop to Chambal River Front at 5:30 PM",
          status: "IN_PROGRESS",
        },
        {
          bookingRef: "EXO-1001",
          roomNumber: "101",
          requestType: "ROOM_SERVICE",
          details: "2 Masala Chai & Rajasthani Pyaaz Kachori",
          status: "OPEN",
        },
      ],
    });
  }

  const existingReviews = await prisma.guestReview.count();
  if (existingReviews === 0) {
    await prisma.guestReview.createMany({
      data: [
        {
          guestName: "Rajeshwari & Family",
          city: "Jaipur",
          stayType: "HOTEL_STAY",
          rating: 5,
          comment:
            "Polite, supportive staff and very clean AC rooms. Being minutes from Allen Kunadi made our family trip effortless.",
        },
        {
          guestName: "Vikramaditya Singh",
          city: "Kota",
          stayType: "MARRIAGE_EVENT",
          rating: 5,
          comment:
            "We hosted our sister's sangeet and wedding in the Marriage Garden—the lighting, spacious lawn, and 50-room stay for guests made everything seamless.",
        },
        {
          guestName: "Ananya Malhotra",
          city: "Delhi",
          stayType: "BANQUET",
          rating: 5,
          comment:
            "Loved the AC Banquet Hall and warm hospitality. Having a live pass to request our Kota Junction cab was super handy.",
        },
      ],
    });
  }

  console.log("Seeded Resort Exotika database successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

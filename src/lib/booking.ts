import {
  EVENT_PACKAGES,
  MEAL_PLAN_RATES,
  ROOM_ADDONS,
  ROOM_CATEGORIES,
  type EventPackageKey,
  type MealPlanKey,
  type RoomCategoryKey,
} from "./constants";

export function hasDateOverlap(startA: Date, endA: Date, startB: Date, endB: Date): boolean {
  return startA.getTime() < endB.getTime() && endA.getTime() > startB.getTime();
}

export function calculateNights(checkIn: Date, checkOut: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((checkOut.getTime() - checkIn.getTime()) / msPerDay);
}

export function calculateRoomTotal(
  category: RoomCategoryKey,
  nights: number,
  mealPlan: MealPlanKey,
  roomsCount: number,
  addOnIds: string[] = []
): number {
  const safeNights = Math.max(1, nights);
  const safeRooms = Math.max(1, roomsCount);
  const roomRate = ROOM_CATEGORIES[category].pricePerNight;
  const mealRate = MEAL_PLAN_RATES[mealPlan].perRoomPerNight;
  const base = (roomRate + mealRate) * safeNights * safeRooms;

  const addOnTotal = addOnIds.reduce((sum, id) => {
    const found = ROOM_ADDONS.find((a) => a.id === id);
    return sum + (found ? found.price : 0);
  }, 0);

  return base + addOnTotal;
}

export function calculateEventEstimate(
  packageTier: EventPackageKey,
  guestCount: number,
  roomsBlocked: number
): number {
  const pkg = EVENT_PACKAGES[packageTier];
  const safeGuests = Math.max(50, guestCount);
  const safeRooms = Math.max(0, roomsBlocked);
  const roomBlockCost = safeRooms * 2800;
  return pkg.basePrice + safeGuests * pkg.perGuestPrice + roomBlockCost;
}

export function generateReferenceCode(prefix: "EXO" | "EXO-EVT" | "EXO-TBL"): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${num}`;
}

export function buildWhatsAppBookingUrl(phoneDigits: string, message: string): string {
  return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(message)}`;
}

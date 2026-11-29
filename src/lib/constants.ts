export const RESORT_INFO = {
  name: "Resort Exotika",
  director: "Dr. Jeetendra Gautam Bhandari",
  tagline: "Best for Hotel Stays & Grand Marriage Parties · Kunadi, Kota",
  address: "Near Allen Coaching Institute, Bundi Road, Kunadi, Kota, Rajasthan – 324008",
  phone: "+91 63765 64238",
  phones: ["6376564238", "9414189896", "9587781111"],
  whatsappNumber: "916376564238",
  email: "resortexotika@gmail.com",
  mapsUrl: "https://maps.app.goo.gl/D9zidSygnhv7MSBZ9",
  coordinates: { lat: 25.203017, lng: 75.836154 },
  totalRooms: 50,
  priceRangeLabel: "₹1,200 – ₹4,000 + GST",
} as const;

export type RoomCategoryKey = "DELUXE" | "BALCONY" | "FAMILY";
export type MealPlanKey = "ROOM_ONLY" | "BREAKFAST" | "FULL_BOARD";
export type EventPackageKey = "SILVER_LAWN" | "ROYAL_MARIGOLD" | "GRAND_EXOTIKA";

export const ROOM_CATEGORIES: Record<
  RoomCategoryKey,
  {
    label: string;
    pricePerNight: number;
    maxGuests: number;
    floorRange: string;
    description: string;
    amenities: string[];
  }
> = {
  DELUXE: {
    label: "Deluxe Double Occupancy",
    pricePerNight: 1200,
    maxGuests: 2,
    floorRange: "Floor 1 (101–120 · 20 Rooms)",
    description:
      "Comfortable air-conditioned double occupancy room with rainfall shower, LED TV, and high-speed Wi-Fi—ideal for coaching visitors & business stays.",
    amenities: ["Double Bed", "AC & Rainfall Shower", "Free High-Speed Wi-Fi", "24-hr Room Service"],
  },
  BALCONY: {
    label: "Luxury Triple Occupancy Room",
    pricePerNight: 2500,
    maxGuests: 3,
    floorRange: "Floor 2 (201–215 · 15 Rooms)",
    description:
      "Spacious triple occupancy room with plush bedding, seating lounge, and garden/courtyard views—crafted for families & wedding guests.",
    amenities: ["Triple Occupancy", "Garden / Courtyard View", "Tea/Coffee Maker", "Work Desk"],
  },
  FAMILY: {
    label: "Royal Exotika Suite",
    pricePerNight: 4000,
    maxGuests: 4,
    floorRange: "Floor 3 (301–315 · 15 Rooms)",
    description:
      "Our signature suite offering generous living space, premium furnishings, and priority hospitality for bridal families & VIP stays.",
    amenities: ["King + Lounge Seating", "Premium Bath Amenities", "Mini Fridge", "Banquet & Garden Priority"],
  },
};

export const MEAL_PLAN_RATES: Record<MealPlanKey, { label: string; perRoomPerNight: number }> = {
  ROOM_ONLY: { label: "Room Only", perRoomPerNight: 0 },
  BREAKFAST: { label: "Complimentary Buffet Breakfast", perRoomPerNight: 550 },
  FULL_BOARD: { label: "All Meals (Breakfast, Lunch & Dinner)", perRoomPerNight: 1450 },
};

export const ROOM_ADDONS = [
  { id: "KOTA_PICKUP", label: "Kota Junction Pickup / Drop", price: 450 },
  { id: "EXTRA_BED", label: "Extra Rollaway Bed (per stay)", price: 700 },
  { id: "EXPRESS_LAUNDRY", label: "Express Laundry Bundle", price: 350 },
] as const;

export const EVENT_PACKAGES: Record<
  EventPackageKey,
  {
    label: string;
    basePrice: number;
    perGuestPrice: number;
    highlights: string[];
  }
> = {
  SILVER_LAWN: {
    label: "Silver Lawn Celebration",
    basePrice: 85000,
    perGuestPrice: 650,
    highlights: ["Main Garden Lawn (up to 350 guests)", "Standard Stage & Lighting", "Valet Parking"],
  },
  ROYAL_MARIGOLD: {
    label: "Royal Marigold Wedding",
    basePrice: 165000,
    perGuestPrice: 950,
    highlights: ["Floral Mandap & Fairy-Light Canopy", "12-Course Rajasthani & North Indian Feast", "Dedicated Event Concierge"],
  },
  GRAND_EXOTIKA: {
    label: "Grand Exotika Full-Resort Buyout",
    basePrice: 295000,
    perGuestPrice: 1250,
    highlights: ["Full Lawn + Terrace + DJ Setup", "15 Complimentary Guest Rooms Included", "Live Chaat & Welcome Drinks"],
  },
};

export const KOTA_LANDMARKS = [
  { name: "Allen Coaching (Landmark City, Kunadi)", distance: "0.5 km", driveTime: "2 mins", note: "Walkable / right in Kunadi" },
  { name: "Chambal River Front", distance: "1.7 km", driveTime: "5 mins", note: "West Bank heritage promenade" },
  { name: "Seven Wonders Park & Kishore Sagar", distance: "6.2 km", driveTime: "16 mins", note: "Scenic lakefront landmark" },
  { name: "Kota Junction Railway Station", distance: "6.8 km", driveTime: "18–20 mins", note: "Resort cab pickup available" },
] as const;

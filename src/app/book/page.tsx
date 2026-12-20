"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BedDouble, Sparkles, Utensils, AlertCircle, CheckCircle2, CreditCard } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DigitalPassCard from "@/components/DigitalPassCard";
import PaymentModal from "@/components/PaymentModal";
import {
  EVENT_PACKAGES,
  MEAL_PLAN_RATES,
  ROOM_ADDONS,
  ROOM_CATEGORIES,
  type EventPackageKey,
  type MealPlanKey,
  type RoomCategoryKey,
} from "@/lib/constants";
import { calculateEventEstimate, calculateNights, calculateRoomPriceBreakdown } from "@/lib/booking";

type TabType = "room" | "event" | "table";

interface TableInfo {
  id: number;
  tableCode: string;
  zone: string;
  seats: number;
  available: boolean;
}

interface PassResult {
  referenceCode: string;
  title: string;
  guestName: string;
  phone: string;
  subtitle: string;
  amountLabel?: string;
  startDate: Date;
  endDate: Date;
}

function todayStr(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split("T")[0];
}

function BookingEngineInner() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as TabType) || "room";
  const initialCheckIn = searchParams.get("checkIn") || todayStr(1);
  const initialCheckOut = searchParams.get("checkOut") || todayStr(3);
  const initialCategory = (searchParams.get("category") as RoomCategoryKey) || "DELUXE";
  const initialTier = (searchParams.get("tier") as EventPackageKey) || "ROYAL_MARIGOLD";
  const initialGuests = Number(searchParams.get("guests")) || 250;
  const initialRoomsBlock = Number(searchParams.get("rooms")) || 8;
  const initialAddon = searchParams.get("addon");

  const [tab, setTab] = useState<TabType>(initialTab);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [pass, setPass] = useState<PassResult | null>(null);
  const [roomPay, setRoomPay] = useState<{ totalAmount: number; depositAmount: number; receiptId?: string } | null>(null);
  const [showPayModal, setShowPayModal] = useState(false);

  // Room form
  const [category, setCategory] = useState<RoomCategoryKey>(initialCategory);
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [roomsCount, setRoomsCount] = useState(1);
  const [guestsCount, setGuestsCount] = useState(2);
  const [mealPlan, setMealPlan] = useState<MealPlanKey>("BREAKFAST");
  const [addOns, setAddOns] = useState<string[]>(initialAddon ? [initialAddon] : []);
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [roomAvail, setRoomAvail] = useState<Record<string, { total: number; available: number }>>({});

  // Event form
  const [eventType, setEventType] = useState("WEDDING");
  const [layoutPreset, setLayoutPreset] = useState("MANDAP");
  const [eventDate, setEventDate] = useState(todayStr(25));
  const [eventGuests, setEventGuests] = useState(initialGuests);
  const [packageTier, setPackageTier] = useState<EventPackageKey>(initialTier);
  const [roomsBlocked, setRoomsBlocked] = useState(initialRoomsBlock);
  const [holdDate, setHoldDate] = useState(true);
  const [isSiteVisit, setIsSiteVisit] = useState(false);
  const [hostName, setHostName] = useState("");
  const [hostPhone, setHostPhone] = useState("");
  const [eventNotes, setEventNotes] = useState("");
  const [gardenAvailable, setGardenAvailable] = useState(true);

  // Table form
  const [diningDate, setDiningDate] = useState(todayStr(0));
  const [timeSlot, setTimeSlot] = useState("20:00");
  const [tables, setTables] = useState<TableInfo[]>([]);
  const [selectedTable, setSelectedTable] = useState<string>("GD-01");
  const [partySize, setPartySize] = useState(4);
  const [occasion, setOccasion] = useState("");
  const [tableGuestName, setTableGuestName] = useState("");
  const [tableGuestPhone, setTableGuestPhone] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const url = `/api/availability?checkIn=${checkIn}&checkOut=${checkOut}&eventDate=${eventDate}&diningDate=${diningDate}&timeSlot=${timeSlot}`;
    fetch(url, { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => {
        if (data.roomsByCategory) setRoomAvail(data.roomsByCategory);
        if (typeof data.gardenAvailable === "boolean") setGardenAvailable(data.gardenAvailable);
        if (Array.isArray(data.tables)) {
          setTables(data.tables);
          const firstAvail = data.tables.find((t: TableInfo) => t.available);
          if (firstAvail && !data.tables.some((t: TableInfo) => t.tableCode === selectedTable && t.available)) {
            setSelectedTable(firstAvail.tableCode);
          }
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [checkIn, checkOut, eventDate, diningDate, timeSlot, selectedTable]);

  const nights = Math.max(1, calculateNights(new Date(checkIn), new Date(checkOut)));
  const roomBreakdown = calculateRoomPriceBreakdown(category, nights, mealPlan, roomsCount, addOns);
  const eventEstimate = calculateEventEstimate(packageTier, eventGuests, roomsBlocked);

  const toggleAddon = (id: string) => {
    setAddOns((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  async function handleRoomSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestName,
          guestPhone,
          guestEmail,
          category,
          roomsCount,
          checkIn,
          checkOut,
          guestsCount,
          mealPlan,
          addOns,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking failed");
      const assigned = data.booking.rooms?.map((r: { room: { roomNumber: string } }) => r.room.roomNumber).join(", ");
      setPass({
        referenceCode: data.booking.referenceCode,
        title: `${ROOM_CATEGORIES[category].label} (${roomsCount} room${roomsCount > 1 ? "s" : ""})`,
        guestName: data.booking.guestName,
        phone: data.booking.guestPhone,
        subtitle: `Rooms: ${assigned || "Assigned"} · ${checkIn} to ${checkOut} (${nights} nights)`,
        amountLabel: `Total: ₹${data.booking.totalAmount.toLocaleString("en-IN")} · Paid: ₹${data.booking.depositAmount.toLocaleString("en-IN")}`,
        startDate: new Date(checkIn),
        endDate: new Date(checkOut),
      });
      setRoomPay({
        totalAmount: data.booking.totalAmount,
        depositAmount: data.booking.depositAmount,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to book room");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleEventSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventType,
          layoutPreset,
          hostName,
          hostPhone,
          eventDate,
          guestCount: eventGuests,
          packageTier,
          roomsBlocked,
          isSiteVisit,
          holdDate: !isSiteVisit && holdDate,
          notes: eventNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Event submission failed");
      const start = new Date(eventDate);
      const end = new Date(eventDate);
      end.setHours(end.getHours() + 8);
      setPass({
        referenceCode: data.eventBooking.referenceCode,
        title: `${eventType} · ${EVENT_PACKAGES[packageTier].label}`,
        guestName: data.eventBooking.hostName,
        phone: data.eventBooking.hostPhone,
        subtitle: `${isSiteVisit ? "Site Visit Scheduled" : holdDate ? "Exclusive Date Held" : "Inquiry Logged"} · ${eventGuests} guests · ${roomsBlocked} rooms blocked`,
        amountLabel: `Estimated Total: ₹${data.eventBooking.estimatedTotal.toLocaleString("en-IN")}`,
        startDate: start,
        endDate: end,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to submit event");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTableSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings/tables", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tableCode: selectedTable,
          guestName: tableGuestName,
          guestPhone: tableGuestPhone,
          reservationDate: diningDate,
          timeSlot,
          partySize,
          occasion,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Table reservation failed");
      const start = new Date(`${diningDate}T${timeSlot}:00`);
      const end = new Date(start.getTime() + 90 * 60 * 1000);
      setPass({
        referenceCode: data.reservation.referenceCode,
        title: `Table ${selectedTable} (${data.reservation.table.zone === "GARDEN_TERRACE" ? "Garden Terrace" : "Indoor AC"})`,
        guestName: data.reservation.guestName,
        phone: data.reservation.guestPhone,
        subtitle: `${diningDate} at ${timeSlot} · Party of ${partySize}`,
        startDate: start,
        endDate: end,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to reserve table");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-[#b85d3b]">
          All-in-One Booking Engine
        </span>
        <h1 className="font-serif-display mt-1 text-3xl font-bold text-[#0f2e24] sm:text-4xl">
          Book Rooms or Marriage &amp; Events Garden
        </h1>
      </div>

      {pass && (
        <div className="mb-8 space-y-4">
          <DigitalPassCard {...pass} />
          {roomPay && roomPay.totalAmount > roomPay.depositAmount && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d4a359] bg-white p-4 shadow-sm">
              <div>
                <div className="text-sm font-bold text-[#0f2e24]">
                  Pay Online via UPI, Card or NetBanking
                </div>
                <div className="text-xs text-[#545b56]">
                  Balance due: ₹{(roomPay.totalAmount - roomPay.depositAmount).toLocaleString("en-IN")} (pay 25% advance or full amount now)
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPayModal(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0f2e24] px-5 py-2.5 text-xs font-bold text-[#fbf8f3] hover:bg-[#1b4335]"
              >
                <CreditCard className="h-4 w-4 text-[#d4a359]" /> Pay Now
              </button>
            </div>
          )}
          {roomPay?.receiptId && (
            <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Payment received! Receipt: {roomPay.receiptId} · Paid ₹{roomPay.depositAmount.toLocaleString("en-IN")}
            </div>
          )}
          <button
            onClick={() => {
              setPass(null);
              setRoomPay(null);
            }}
            className="text-xs font-bold text-[#0f2e24] underline"
          >
            + Make another booking
          </button>
        </div>
      )}

      {showPayModal && pass && roomPay && (
        <PaymentModal
          bookingRef={pass.referenceCode}
          totalAmount={roomPay.totalAmount}
          depositAmount={roomPay.depositAmount}
          onClose={() => setShowPayModal(false)}
          onSuccess={(newDeposit, receiptId) => {
            setShowPayModal(false);
            setRoomPay({ ...roomPay, depositAmount: newDeposit, receiptId });
            setPass({
              ...pass,
              amountLabel: `Total: ₹${roomPay.totalAmount.toLocaleString("en-IN")} · Paid: ₹${newDeposit.toLocaleString("en-IN")}`,
            });
          }}
        />
      )}

      {!pass && (
        <>
          <div className="mb-6 flex flex-wrap gap-2 rounded-2xl bg-[#f4efe6] p-1.5">
            {[
              { id: "room" as TabType, label: "Room Stays (50 Rooms)", icon: BedDouble },
              { id: "event" as TabType, label: "Marriage & Events Garden", icon: Sparkles },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTab(id);
                  setError(null);
                }}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold transition sm:text-sm ${
                  tab === id
                    ? "bg-[#0f2e24] text-[#fbf8f3] shadow"
                    : "text-[#1a1d1a]/75 hover:bg-white/60"
                }`}
              >
                <Icon className="h-4 w-4 text-[#d4a359]" /> {label}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-6 flex items-center gap-2 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0" /> {error}
            </div>
          )}

          {tab === "room" && (
            <form
              onSubmit={handleRoomSubmit}
              className="grid gap-6 rounded-3xl border border-[#d4a359]/30 bg-white p-6 shadow-sm md:grid-cols-3 sm:p-8"
            >
              <div className="space-y-5 md:col-span-2">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold uppercase text-[#545b56]">Check-in</label>
                    <input
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      required
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-[#545b56]">Check-out</label>
                    <input
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      required
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#545b56]">
                    Room Category (Live Availability)
                  </label>
                  <div className="mt-2 grid gap-3 sm:grid-cols-3">
                    {(Object.keys(ROOM_CATEGORIES) as RoomCategoryKey[]).map((key) => {
                      const avail = roomAvail[key]?.available ?? 15;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setCategory(key)}
                          className={`rounded-2xl border p-3 text-left transition ${
                            category === key
                              ? "border-[#0f2e24] bg-[#0f2e24] text-white"
                              : "border-stone-200 bg-[#fbf8f3] hover:border-[#d4a359]"
                          }`}
                        >
                          <div className="text-xs font-bold">{ROOM_CATEGORIES[key].label}</div>
                          <div className="mt-1 text-sm font-bold text-[#d4a359]">
                            ₹{ROOM_CATEGORIES[key].pricePerNight}/nt
                          </div>
                          <div className="mt-1 text-[11px] opacity-80">{avail} available</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="text-xs font-bold uppercase text-[#545b56]">Rooms</label>
                    <input
                      type="number"
                      min={1}
                      max={15}
                      value={roomsCount}
                      onChange={(e) => setRoomsCount(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-[#545b56]">Guests</label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={guestsCount}
                      onChange={(e) => setGuestsCount(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-[#545b56]">Meal Plan</label>
                    <select
                      value={mealPlan}
                      onChange={(e) => setMealPlan(e.target.value as MealPlanKey)}
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                    >
                      {(Object.keys(MEAL_PLAN_RATES) as MealPlanKey[]).map((m) => (
                        <option key={m} value={m}>
                          {MEAL_PLAN_RATES[m].label} (+₹{MEAL_PLAN_RATES[m].perRoomPerNight})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#545b56]">Add-ons</label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {ROOM_ADDONS.map((a) => {
                      const active = addOns.includes(a.id);
                      return (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => toggleAddon(a.id)}
                          className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                            active
                              ? "border-[#b85d3b] bg-[#b85d3b] text-white"
                              : "border-stone-200 bg-[#fbf8f3] text-[#1a1d1a]"
                          }`}
                        >
                          {a.label} (₹{a.price})
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <input
                    type="text"
                    placeholder="Full Name *"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    required
                    className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="tel"
                    placeholder="Phone Number *"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    required
                    className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="email"
                    placeholder="Email (optional)"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl bg-[#0f2e24] p-6 text-[#fbf8f3]">
                <div className="space-y-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#d4a359]">
                    Stay Summary
                  </span>
                  <div className="text-sm">
                    {roomsCount} × {ROOM_CATEGORIES[category].label}
                  </div>
                  <div className="text-xs text-[#fbf8f3]/75">
                    {nights} night(s) · {MEAL_PLAN_RATES[mealPlan].label}
                  </div>
                  <div className="space-y-1.5 border-t border-white/15 pt-3 text-xs">
                    <div className="flex justify-between text-[#fbf8f3]/75">
                      <span>Subtotal</span>
                      <span>₹{roomBreakdown.subtotal.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between text-[#fbf8f3]/75">
                      <span>GST (12%)</span>
                      <span>₹{roomBreakdown.gstAmount.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="pt-1 text-[#fbf8f3]/70">Grand Total (incl. GST)</div>
                    <div className="font-serif-display text-3xl font-bold text-white">
                      ₹{roomBreakdown.total.toLocaleString("en-IN")}
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-6 w-full rounded-xl bg-[#d4a359] py-3 text-sm font-bold text-[#0f2e24] transition hover:bg-[#e3b56b] disabled:opacity-50"
                >
                  {submitting ? "Confirming…" : "Confirm & Get Digital Pass"}
                </button>
              </div>
            </form>
          )}

          {tab === "event" && (
            <form
              onSubmit={handleEventSubmit}
              className="grid gap-6 rounded-3xl border border-[#d4a359]/30 bg-white p-6 shadow-sm md:grid-cols-3 sm:p-8"
            >
              <div className="space-y-4 md:col-span-2">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="text-xs font-bold uppercase text-[#545b56]">Event Date</label>
                    <input
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      required
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-[#545b56]">Event Type</label>
                    <select
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                    >
                      <option value="WEDDING">Wedding</option>
                      <option value="RECEPTION">Reception</option>
                      <option value="ENGAGEMENT">Engagement / Sangeet</option>
                      <option value="SEMINAR">Corporate / Coaching Seminar</option>
                      <option value="BIRTHDAY">Birthday / Anniversary</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-[#545b56]">Lawn Setup</label>
                    <select
                      value={layoutPreset}
                      onChange={(e) => setLayoutPreset(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                    >
                      <option value="MANDAP">Royal Mandap</option>
                      <option value="RECEPTION">Grand Reception Stage</option>
                      <option value="SEMINAR">Seminar / Conference</option>
                    </select>
                  </div>
                </div>

                <div
                  className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold ${
                    gardenAvailable ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {gardenAvailable
                    ? "Marriage Garden is available for exclusive date hold on this day."
                    : "Another event holds this date—you can still schedule a Site Visit."}
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="text-xs font-bold uppercase text-[#545b56]">Package</label>
                    <select
                      value={packageTier}
                      onChange={(e) => setPackageTier(e.target.value as EventPackageKey)}
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                    >
                      {(Object.keys(EVENT_PACKAGES) as EventPackageKey[]).map((k) => (
                        <option key={k} value={k}>
                          {EVENT_PACKAGES[k].label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-[#545b56]">Guests</label>
                    <input
                      type="number"
                      min={30}
                      max={800}
                      value={eventGuests}
                      onChange={(e) => setEventGuests(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-[#545b56]">
                      Rooms to Block
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={roomsBlocked}
                      onChange={(e) => setRoomsBlocked(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 text-xs font-semibold">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={holdDate}
                      disabled={isSiteVisit || !gardenAvailable}
                      onChange={(e) => setHoldDate(e.target.checked)}
                    />
                    Lock / Hold Marriage Garden Date
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={isSiteVisit}
                      onChange={(e) => setIsSiteVisit(e.target.checked)}
                    />
                    Schedule a Site Visit First
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Host Name *"
                    value={hostName}
                    onChange={(e) => setHostName(e.target.value)}
                    required
                    className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="tel"
                    placeholder="Host Phone *"
                    value={hostPhone}
                    onChange={(e) => setHostPhone(e.target.value)}
                    required
                    className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Decor, catering or shehnai/DJ notes..."
                  value={eventNotes}
                  onChange={(e) => setEventNotes(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex flex-col justify-between rounded-2xl bg-[#0f2e24] p-6 text-[#fbf8f3]">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#d4a359]">
                    Event Estimate
                  </span>
                  <div className="font-serif-display mt-2 text-3xl font-bold text-white">
                    ₹{eventEstimate.toLocaleString("en-IN")}
                  </div>
                  <p className="mt-2 text-xs text-[#fbf8f3]/75">
                    Includes {EVENT_PACKAGES[packageTier].label} for {eventGuests} guests +{" "}
                    {roomsBlocked} room block(s).
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-6 w-full rounded-xl bg-[#d4a359] py-3 text-sm font-bold text-[#0f2e24] hover:bg-[#e3b56b]"
                >
                  {submitting ? "Submitting…" : isSiteVisit ? "Book Site Visit" : "Hold Date & Get Pass"}
                </button>
              </div>
            </form>
          )}

          {tab === "table" && (
            <form
              onSubmit={handleTableSubmit}
              className="grid gap-6 rounded-3xl border border-[#d4a359]/30 bg-white p-6 shadow-sm md:grid-cols-3 sm:p-8"
            >
              <div className="space-y-4 md:col-span-2">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="text-xs font-bold uppercase text-[#545b56]">Date</label>
                    <input
                      type="date"
                      value={diningDate}
                      onChange={(e) => setDiningDate(e.target.value)}
                      required
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-[#545b56]">Time Slot</label>
                    <select
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                    >
                      <option value="13:00">1:00 PM (Lunch)</option>
                      <option value="19:30">7:30 PM (Early Dinner)</option>
                      <option value="20:00">8:00 PM (Prime Dinner)</option>
                      <option value="21:30">9:30 PM (Late Dinner)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-[#545b56]">Party Size</label>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={partySize}
                      onChange={(e) => setPartySize(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#545b56]">
                    Interactive Floor Plan (Click a Free Table)
                  </label>
                  <div className="mt-2 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                    {tables.map((t) => (
                      <button
                        key={t.tableCode}
                        type="button"
                        disabled={!t.available}
                        onClick={() => setSelectedTable(t.tableCode)}
                        className={`rounded-xl border p-2.5 text-left text-xs transition ${
                          !t.available
                            ? "cursor-not-allowed border-stone-200 bg-stone-100 text-stone-400 line-through"
                            : selectedTable === t.tableCode
                              ? "border-[#0f2e24] bg-[#0f2e24] text-white shadow"
                              : "border-stone-200 bg-[#fbf8f3] hover:border-[#d4a359]"
                        }`}
                      >
                        <div className="font-bold">{t.tableCode}</div>
                        <div className="text-[10px] opacity-80">
                          {t.zone === "GARDEN_TERRACE" ? "Terrace" : "Indoor AC"} · {t.seats} seats
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <input
                    type="text"
                    placeholder="Guest Name *"
                    value={tableGuestName}
                    onChange={(e) => setTableGuestName(e.target.value)}
                    required
                    className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="tel"
                    placeholder="Phone *"
                    value={tableGuestPhone}
                    onChange={(e) => setTableGuestPhone(e.target.value)}
                    required
                    className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Occasion (optional)"
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl bg-[#0f2e24] p-6 text-[#fbf8f3]">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#d4a359]">
                    Selected Table
                  </span>
                  <div className="font-serif-display mt-2 text-3xl font-bold text-white">
                    {selectedTable}
                  </div>
                  <p className="mt-2 text-xs text-[#fbf8f3]/75">
                    {diningDate} at {timeSlot} for {partySize} guest(s).
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-6 w-full rounded-xl bg-[#d4a359] py-3 text-sm font-bold text-[#0f2e24] hover:bg-[#e3b56b]"
                >
                  {submitting ? "Reserving…" : "Reserve Table"}
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </div>
  );
}

export default function BookPage() {
  return (
    <div className="min-h-screen bg-[#fbf8f3]">
      <Navbar />
      <Suspense fallback={<div className="p-12 text-center text-sm">Loading booking engine…</div>}>
        <BookingEngineInner />
      </Suspense>
      <Footer />
    </div>
  );
}

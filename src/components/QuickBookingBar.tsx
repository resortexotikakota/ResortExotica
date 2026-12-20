"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, BedDouble, Sparkles, ArrowRight } from "lucide-react";

function offsetDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

export default function QuickBookingBar() {
  const router = useRouter();
  const [mode, setMode] = useState<"room" | "event">("room");
  const [checkIn, setCheckIn] = useState(offsetDate(1));
  const [checkOut, setCheckOut] = useState(offsetDate(3));
  const [category, setCategory] = useState("DELUXE");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (mode === "event") {
      router.push(`/book?tab=event`);
      return;
    }
    router.push(
      `/book?tab=room&category=${category}&checkIn=${encodeURIComponent(checkIn)}&checkOut=${encodeURIComponent(checkOut)}`
    );
  }

  return (
    <form
      onSubmit={handleSearch}
      className="animate-hero-enter-delay mx-auto -mt-12 relative z-20 max-w-5xl rounded-3xl border border-[#d4a359]/40 bg-white/95 p-4 shadow-2xl backdrop-blur-md sm:p-5"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setMode("room")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              mode === "room"
                ? "bg-[#0f2e24] text-[#fbf8f3]"
                : "bg-[#f4efe6] text-[#0f2e24] hover:bg-[#e9e1d2]"
            }`}
          >
            <BedDouble className="h-3.5 w-3.5 text-[#d4a359]" /> Hotel Stays (50 Rooms)
          </button>
          <button
            type="button"
            onClick={() => setMode("event")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              mode === "event"
                ? "bg-[#0f2e24] text-[#fbf8f3]"
                : "bg-[#f4efe6] text-[#0f2e24] hover:bg-[#e9e1d2]"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#d4a359]" /> Marriage Garden &amp; Banquet
          </button>
        </div>
        <span className="text-xs font-medium text-[#545b56]">
          Instant digital pass · Pay at Hotel on Arrival
        </span>
      </div>

      {mode === "room" ? (
        <div className="grid gap-3 sm:grid-cols-4 sm:items-end">
          <div>
            <label className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-[#545b56]">
              <Calendar className="h-3 w-3 text-[#b85d3b]" /> Check-in
            </label>
            <input
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-200 bg-[#fbf8f3] px-3 py-2.5 text-sm font-medium text-[#0f2e24]"
            />
          </div>
          <div>
            <label className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-[#545b56]">
              <Calendar className="h-3 w-3 text-[#b85d3b]" /> Check-out
            </label>
            <input
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-200 bg-[#fbf8f3] px-3 py-2.5 text-sm font-medium text-[#0f2e24]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wide text-[#545b56]">
              Room Tier
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-200 bg-[#fbf8f3] px-3 py-2.5 text-sm font-medium text-[#0f2e24]"
            >
              <option value="DELUXE">Deluxe Double (₹1,200)</option>
              <option value="BALCONY">Luxury Triple (₹2,500)</option>
              <option value="FAMILY">Royal Suite (₹4,000)</option>
            </select>
          </div>
          <button
            type="submit"
            className="inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#0f2e24] px-5 text-sm font-bold text-[#fbf8f3] shadow-md transition hover:-translate-y-0.5 hover:bg-[#1b4335]"
          >
            Check Availability <ArrowRight className="h-4 w-4 text-[#d4a359]" />
          </button>
        </div>
      ) : (
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-sm text-[#545b56]">
            Check exclusive Marriage Garden dates, calculate your celebration budget, or book a site
            visit in Kunadi, Kota.
          </p>
          <button
            type="submit"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#b85d3b] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#a34d2e]"
          >
            Plan Wedding / Event <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </form>
  );
}

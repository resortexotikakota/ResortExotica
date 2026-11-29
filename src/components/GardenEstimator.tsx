"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, Users, BedDouble, ArrowRight } from "lucide-react";
import { EVENT_PACKAGES, type EventPackageKey } from "@/lib/constants";
import { calculateEventEstimate } from "@/lib/booking";

export default function GardenEstimator() {
  const [packageTier, setPackageTier] = useState<EventPackageKey>("ROYAL_MARIGOLD");
  const [guestCount, setGuestCount] = useState(250);
  const [roomsBlocked, setRoomsBlocked] = useState(10);

  const estimate = calculateEventEstimate(packageTier, guestCount, roomsBlocked);

  return (
    <div className="rounded-3xl border border-[#d4a359]/35 bg-white p-6 shadow-lg sm:p-8">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#b85d3b]">
        <Sparkles className="h-4 w-4" /> Instant Wedding & Event Estimator
      </div>
      <h3 className="font-serif-display mt-1 text-2xl font-bold text-[#0f2e24]">
        Plan Your Celebration Budget in 10 Seconds
      </h3>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[#545b56]">
            Package Tier
          </label>
          <div className="mt-2 space-y-2">
            {(Object.keys(EVENT_PACKAGES) as EventPackageKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setPackageTier(key)}
                className={`w-full rounded-xl border p-3 text-left transition ${
                  packageTier === key
                    ? "border-[#0f2e24] bg-[#0f2e24] text-[#fbf8f3]"
                    : "border-stone-200 bg-[#fbf8f3] text-[#1a1d1a] hover:border-[#d4a359]"
                }`}
              >
                <div className="text-sm font-bold">{EVENT_PACKAGES[key].label}</div>
                <div className="text-xs opacity-80">
                  Base ₹{EVENT_PACKAGES[key].basePrice.toLocaleString("en-IN")} + ₹
                  {EVENT_PACKAGES[key].perGuestPrice}/guest
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-[#545b56]">
              <span className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5" /> Guest Count
              </span>
              <span className="text-sm font-bold text-[#0f2e24]">{guestCount} guests</span>
            </div>
            <input
              type="range"
              min={50}
              max={800}
              step={25}
              value={guestCount}
              onChange={(e) => setGuestCount(Number(e.target.value))}
              className="mt-2 w-full accent-[#b85d3b]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-[#545b56]">
              <span className="flex items-center gap-1">
                <BedDouble className="h-3.5 w-3.5" /> Guest Room Block
              </span>
              <span className="text-sm font-bold text-[#0f2e24]">{roomsBlocked} / 50 rooms</span>
            </div>
            <input
              type="range"
              min={0}
              max={50}
              step={1}
              value={roomsBlocked}
              onChange={(e) => setRoomsBlocked(Number(e.target.value))}
              className="mt-2 w-full accent-[#0f2e24]"
            />
          </div>

          <ul className="space-y-1 text-xs text-[#545b56]">
            {EVENT_PACKAGES[packageTier].highlights.map((h) => (
              <li key={h}>• {h}</li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col justify-between rounded-2xl bg-[#0f2e24] p-6 text-[#fbf8f3]">
          <div>
            <span className="text-xs uppercase tracking-wider text-[#d4a359]">
              Estimated Celebration Total
            </span>
            <div className="font-serif-display mt-2 text-3xl font-bold text-white">
              ₹{estimate.toLocaleString("en-IN")}
            </div>
            <p className="mt-2 text-xs text-[#fbf8f3]/75">
              20% advance holds your exclusive Marriage Garden date.
            </p>
          </div>
          <Link
            href={`/book?tab=event&tier=${packageTier}&guests=${guestCount}&rooms=${roomsBlocked}`}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#d4a359] px-4 py-3 text-sm font-bold text-[#0f2e24] hover:bg-[#e3b56b]"
          >
            Hold Date or Book Site Visit <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, BedDouble, Sparkles, Building2, Trees } from "lucide-react";

const SPACES = [
  {
    id: "rooms",
    label: "50 AC Rooms",
    icon: BedDouble,
    eyebrow: "Floors 1–3 · Stays from ₹1,200 + GST",
    title: "Restful Rooms for Families, Couples & Coaching Visitors",
    description:
      "Choose from 20 Deluxe Double Occupancy rooms, 15 Luxury Triple Occupancy rooms, and 15 Royal Exotika Suites—each equipped with air-conditioning, rainfall showers, and high-speed Wi-Fi.",
    highlights: ["20 Deluxe Double (₹1,200)", "15 Luxury Triple (₹2,500)", "15 Royal Suites (₹4,000)"],
    image: "/images/real/suite-room-1.jpeg",
    ctaLabel: "Check Room Availability",
    ctaHref: "/book?tab=room",
  },
  {
    id: "garden",
    label: "Marriage Garden",
    icon: Sparkles,
    eyebrow: "Up to 800 Guests · Exclusive Single-Event Daily Hold",
    title: "Grand Open-Air Lawn for Weddings & Celebrations",
    description:
      "Our lush manicured lawn behind the signature cylindrical balcony wing hosts royal mandap ceremonies, grand evening receptions, and sangeet nights under warm canopy lighting.",
    highlights: ["Exclusive 1-Event/Day Lock", "Custom Mandap & Stage", "Block up to 50 Guest Rooms"],
    image: "/images/real/garden-area.avif",
    ctaLabel: "Hold Garden Date",
    ctaHref: "/book?tab=event",
  },
  {
    id: "banquet",
    label: "AC Banquet Hall",
    icon: Building2,
    eyebrow: "Indoor Climate-Controlled Venue",
    title: "Exotika Banquet Hall for Receptions & Gatherings",
    description:
      "Seamlessly connected to the main lawn, our fully air-conditioned banquet hall is ideal for ring ceremonies, corporate seminars, coaching orientations, and family dinners.",
    highlights: ["Full Air-Conditioning", "Direct Lawn Access", "Dedicated Event Support"],
    image: "/images/real/banquet-hall.jpeg",
    ctaLabel: "Inquire for Banquet",
    ctaHref: "/book?tab=event",
  },
  {
    id: "courtyard",
    label: "Garden Wing & Grounds",
    icon: Trees,
    eyebrow: "Kunadi · Bundi Road, Kota",
    title: "Serene Courtyard, Ample Parking & 24-Hr Front Desk",
    description:
      "Located just 2 minutes from Allen Landmark City and 5 minutes from Chambal River Front, with gated parking, express check-in, and Kota Junction cab transfers.",
    highlights: ["0.5 km from Allen Kunadi", "1.7 km to Chambal River Front", "Gated On-Site Parking"],
    image: "/images/real/resort-03.jpeg",
    ctaLabel: "Book Your Stay",
    ctaHref: "/book?tab=room",
  },
];

export default function PropertySpaces() {
  const [activeId, setActiveId] = useState("rooms");
  const active = SPACES.find((s) => s.id === activeId) ?? SPACES[0];

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#b85d3b]">
            The Property
          </span>
          <h2 className="font-serif-display mt-1 text-3xl font-bold text-[#0f2e24] sm:text-4xl">
            Designed for Comfortable Stays &amp; Grand Celebrations
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-2xl bg-[#f4efe6] p-1.5">
          {SPACES.map(({ id, label, icon: Icon }) => {
            const isSelected = id === activeId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveId(id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  isSelected
                    ? "bg-[#0f2e24] text-[#fbf8f3] shadow-sm"
                    : "text-[#0f2e24]/75 hover:bg-white/70 hover:text-[#0f2e24]"
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isSelected ? "text-[#d4a359]" : "text-[#b85d3b]"}`} />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid overflow-hidden rounded-3xl border border-[#d4a359]/30 bg-white shadow-lg lg:grid-cols-12">
        <div className="relative min-h-[280px] overflow-hidden bg-[#0f2e24] lg:col-span-7 lg:min-h-[420px]">
          <img
            key={active.image}
            src={active.image}
            alt={active.title}
            className="h-full w-full object-cover brightness-[1.03] contrast-[1.05] transition duration-700 hover:scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-black/10" />
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#b85d3b]">
              {active.eyebrow}
            </span>
            <h3 className="font-serif-display mt-2 text-2xl font-bold text-[#0f2e24] sm:text-3xl">
              {active.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#545b56]">{active.description}</p>

            <div className="mt-6 flex flex-wrap gap-2">
              {active.highlights.map((h) => (
                <span
                  key={h}
                  className="rounded-full border border-[#d4a359]/35 bg-[#fbf8f3] px-3 py-1 text-xs font-semibold text-[#0f2e24]"
                >
                  {h}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-stone-200">
            <Link
              href={active.ctaHref}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0f2e24] px-5 py-3 text-xs font-bold text-[#fbf8f3] transition hover:-translate-y-0.5 hover:bg-[#1b4335]"
            >
              {active.ctaLabel}
              <ArrowRight className="h-4 w-4 text-[#d4a359]" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

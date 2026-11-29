"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Sun, Sunset, Moon, Sparkles, Compass, Calendar, ArrowRight } from "lucide-react";
import type { GardenLayoutId, MoodId, ZoneId } from "./ResortScene";

const ThreeCanvas = dynamic(
  async () => {
    const [{ Canvas }, { default: ResortScene }] = await Promise.all([
      import("@react-three/fiber"),
      import("./ResortScene"),
    ]);

    return function SceneWrapper(props: {
      activeZone: ZoneId;
      mood: MoodId;
      gardenLayout: GardenLayoutId;
      onSelectZone: (zone: ZoneId) => void;
    }) {
      return (
        <Canvas shadows camera={{ position: [21, 14, 23], fov: 44 }} className="h-full w-full">
          <ResortScene {...props} />
        </Canvas>
      );
    };
  },
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#0f2e24] text-[#fbf8f3]">
        <div className="text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-[#d4a359] border-t-transparent" />
          <p className="text-sm tracking-wide text-[#d4a359]">Loading 3D Resort Exotika Campus…</p>
        </div>
      </div>
    ),
  }
);

const ZONE_DETAILS: Record<
  ZoneId,
  { title: string; subtitle: string; ctaLabel: string; ctaHref: string; image: string }
> = {
  OVERVIEW: {
    title: "Resort Exotika · Kunadi, Kota",
    subtitle: "Drag to orbit, scroll to zoom, or click any building/lawn to fly in.",
    ctaLabel: "Book Your Stay or Event",
    ctaHref: "/book",
    image: "/images/real/hotel-exotika.jpeg",
  },
  ROOMS: {
    title: "50 AC Rooms (Floors 1–3)",
    subtitle: "Deluxe Double Occupancy (₹1,200), Luxury Triple Occupancy (₹2,500) & Royal Suite (₹4,000 + GST).",
    ctaLabel: "Book a Room",
    ctaHref: "/book?tab=room",
    image: "/images/real/suite-room-1.jpeg",
  },
  RESTAURANT: {
    title: "food O'clock · Garden & Dining",
    subtitle: "On-site Garden & Dining Restaurant with Rajasthani & North Indian specialties.",
    ctaLabel: "Reserve a Table",
    ctaHref: "/book?tab=table",
    image: "/images/real/resort-06.jpeg",
  },
  GARDEN: {
    title: "Marriage & Events Garden",
    subtitle: "Manicured green lawn behind the cylindrical balcony wing—preview Mandap, Reception, or Seminar.",
    ctaLabel: "Hold Date / Estimate Event",
    ctaHref: "/book?tab=event",
    image: "/images/real/resort-03.jpeg",
  },
  BANQUET: {
    title: "Exotika AC Banquet Hall",
    subtitle: "Fully air-conditioned celebration hall connected to the Marriage Garden for receptions & sangeet.",
    ctaLabel: "Book Banquet / Event",
    ctaHref: "/book?tab=event",
    image: "/images/real/banquet-hall.jpeg",
  },
};

export default function ResortCanvas() {
  const [activeZone, setActiveZone] = useState<ZoneId>("OVERVIEW");
  const [mood, setMood] = useState<MoodId>("SUNSET");
  const [gardenLayout, setGardenLayout] = useState<GardenLayoutId>("MANDAP");

  const info = ZONE_DETAILS[activeZone];

  return (
    <div className="space-y-3 md:space-y-0">
      {/* Mobile Top Controls (outside canvas so 3D view is 100% unobstructed on phones) */}
      <div className="flex flex-col gap-2 md:hidden">
        <div className="flex flex-wrap gap-1 rounded-2xl border border-[#d4a359]/30 bg-[#0f2e24] p-1.5 shadow">
          {(
            [
              ["OVERVIEW", "Overview"],
              ["ROOMS", "50 Rooms"],
              ["GARDEN", "Marriage Garden"],
              ["BANQUET", "Banquet Hall"],
              ["RESTAURANT", "Restaurant"],
            ] as [ZoneId, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setActiveZone(id)}
              className={`rounded-xl px-2.5 py-1 text-[11px] font-semibold transition ${
                activeZone === id
                  ? "bg-[#d4a359] text-[#0f2e24] shadow"
                  : "text-[#fbf8f3]/85 hover:bg-white/10"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex w-fit items-center gap-1 rounded-2xl border border-[#d4a359]/30 bg-[#0f2e24] p-1.5 shadow">
          <button
            onClick={() => setMood("DAY")}
            className={`flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-medium transition ${
              mood === "DAY" ? "bg-[#fbf8f3] text-[#0f2e24]" : "text-[#fbf8f3]/80"
            }`}
          >
            <Sun className="h-3.5 w-3.5" /> Day
          </button>
          <button
            onClick={() => setMood("SUNSET")}
            className={`flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-medium transition ${
              mood === "SUNSET" ? "bg-[#d4a359] text-[#0f2e24]" : "text-[#fbf8f3]/80"
            }`}
          >
            <Sunset className="h-3.5 w-3.5" /> Sunset
          </button>
          <button
            onClick={() => setMood("NIGHT")}
            className={`flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-medium transition ${
              mood === "NIGHT" ? "bg-[#1e293b] text-[#ffd27d] border border-[#ffd27d]/40" : "text-[#fbf8f3]/80"
            }`}
          >
            <Moon className="h-3.5 w-3.5" /> Wedding Night
          </button>
        </div>
      </div>

    <div className="relative isolate h-[380px] w-full overflow-hidden rounded-3xl border border-[#d4a359]/30 bg-[#0f2e24] shadow-2xl md:h-[640px]">
      <ThreeCanvas
        activeZone={activeZone}
        mood={mood}
        gardenLayout={gardenLayout}
        onSelectZone={(z) => setActiveZone(z)}
      />

      {/* Desktop Top HUD */}
      <div className="pointer-events-none absolute inset-x-4 top-4 z-20 hidden items-start justify-between md:flex">
        {/* Zone Teleporter */}
        <div className="pointer-events-auto flex flex-wrap gap-1 rounded-2xl border border-white/10 bg-[#0f2e24]/85 p-1.5 backdrop-blur-md">
          {(
            [
              ["OVERVIEW", "Overview"],
              ["ROOMS", "50 Rooms"],
              ["GARDEN", "Marriage Garden"],
              ["BANQUET", "Banquet Hall"],
              ["RESTAURANT", "Restaurant"],
            ] as [ZoneId, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setActiveZone(id)}
              className={`rounded-xl px-2.5 py-1 text-[11px] font-semibold transition sm:px-3 sm:py-1.5 sm:text-xs ${
                activeZone === id
                  ? "bg-[#d4a359] text-[#0f2e24] shadow"
                  : "text-[#fbf8f3]/85 hover:bg-white/10"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Mood Switcher */}
        <div className="pointer-events-auto flex w-fit items-center gap-1 rounded-2xl border border-white/10 bg-[#0f2e24]/85 p-1.5 backdrop-blur-md">
          <button
            onClick={() => setMood("DAY")}
            className={`flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-medium transition sm:py-1.5 sm:text-xs ${
              mood === "DAY" ? "bg-[#fbf8f3] text-[#0f2e24]" : "text-[#fbf8f3]/80 hover:bg-white/10"
            }`}
          >
            <Sun className="h-3.5 w-3.5" /> Day
          </button>
          <button
            onClick={() => setMood("SUNSET")}
            className={`flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-medium transition sm:py-1.5 sm:text-xs ${
              mood === "SUNSET" ? "bg-[#d4a359] text-[#0f2e24]" : "text-[#fbf8f3]/80 hover:bg-white/10"
            }`}
          >
            <Sunset className="h-3.5 w-3.5" /> Sunset
          </button>
          <button
            onClick={() => setMood("NIGHT")}
            className={`flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-medium transition sm:py-1.5 sm:text-xs ${
              mood === "NIGHT" ? "bg-[#1e293b] text-[#ffd27d] border border-[#ffd27d]/40" : "text-[#fbf8f3]/80 hover:bg-white/10"
            }`}
          >
            <Moon className="h-3.5 w-3.5" /> Wedding Night
          </button>
        </div>
      </div>

      {/* Bottom Left: Garden Layout Switcher */}
      <div className="pointer-events-auto absolute bottom-4 left-4 z-20 hidden flex-col gap-1.5 rounded-2xl bg-[#0f2e24]/85 p-3 backdrop-blur-md border border-white/10 sm:flex">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#d4a359]">
          <Sparkles className="h-3.5 w-3.5" /> 3D Lawn Layout Preview
        </div>
        <div className="flex gap-1.5">
          {(
            [
              ["EMPTY", "Open Lawn"],
              ["MANDAP", "Royal Mandap"],
              ["RECEPTION", "Reception"],
              ["SEMINAR", "Seminar"],
            ] as [GardenLayoutId, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => {
                setGardenLayout(id);
                setActiveZone("GARDEN");
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                gardenLayout === id
                  ? "bg-[#b85d3b] text-white"
                  : "bg-white/10 text-[#fbf8f3]/80 hover:bg-white/20"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop Bottom Right: Selected Zone Card */}
      <div className="pointer-events-auto absolute bottom-4 right-4 z-20 hidden max-w-xs overflow-hidden rounded-2xl bg-[#0f2e24]/92 text-[#fbf8f3] backdrop-blur-md border border-[#d4a359]/40 shadow-xl md:block">
        <img src={info.image} alt={info.title} className="h-24 w-full object-cover" />
        <div className="p-4">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#d4a359]">
          <Compass className="h-3.5 w-3.5" /> Interactive Explorer
        </div>
        <h3 className="mt-1 text-base font-bold">{info.title}</h3>
        <p className="mt-1 text-xs leading-relaxed text-[#fbf8f3]/80">{info.subtitle}</p>
        <Link
          href={info.ctaHref}
          className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#d4a359] px-3.5 py-2 text-xs font-bold text-[#0f2e24] transition hover:bg-[#e3b56b]"
        >
          <Calendar className="h-3.5 w-3.5" />
          {info.ctaLabel}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        </div>
      </div>
    </div>

    {/* Mobile Selected Zone Card (below 3D canvas so it never blocks touch/3D labels) */}
    <div className="overflow-hidden rounded-2xl border border-[#d4a359]/40 bg-[#0f2e24] text-[#fbf8f3] shadow-lg md:hidden">
      <div className="flex items-center gap-3 p-3.5">
        <img src={info.image} alt={info.title} className="h-20 w-24 shrink-0 rounded-xl object-cover" />
        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#d4a359]">
            {info.title}
          </div>
          <p className="mt-0.5 text-xs text-[#fbf8f3]/80 line-clamp-2">{info.subtitle}</p>
          <Link
            href={info.ctaHref}
            className="mt-2 inline-flex items-center gap-1 rounded-lg bg-[#d4a359] px-3 py-1.5 text-[11px] font-bold text-[#0f2e24]"
          >
            {info.ctaLabel} <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
    </div>
  );
}

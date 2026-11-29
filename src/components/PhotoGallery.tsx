"use client";

import React, { useEffect, useState } from "react";
import { X, Expand, Camera, ChevronLeft, ChevronRight } from "lucide-react";

const GALLERY_ITEMS = [
  {
    src: "/images/real/hotel-exotika.jpeg",
    title: "Hotel & Resort Exotika · Street Exterior (Dusk)",
    category: "Property",
    caption: "Iconic 3-story Kunadi facade with rooftop HOTEL sign, curved entrance canopy & corner signage.",
    orientation: "standard",
  },
  {
    src: "/images/real/resort-03.jpeg",
    title: "Garden-Facing Wing & Marriage Lawn",
    category: "Marriage Garden",
    caption: "Signature cylindrical balcony tower, potted palms & manicured green marriage lawn.",
    orientation: "wide",
  },
  {
    src: "/images/real/resort-10.jpeg",
    title: "Deluxe Double Occupancy Room",
    category: "Rooms",
    caption: "Clean, comfortable double occupancy AC room starting from ₹1,200 + GST.",
    orientation: "portrait",
  },
  {
    src: "/images/real/resort-09.jpeg",
    title: "Luxury Triple Occupancy Room",
    category: "Rooms",
    caption: "Spacious double + single bed layout with warm bedside lighting—ideal for families & groups.",
    orientation: "wide",
  },
  {
    src: "/images/real/suite-room-1.jpeg",
    title: "Royal Exotika Suite",
    category: "Rooms",
    caption: "Premium suite with king bed, velvet lounge sofa & recessed cove lighting (₹4,000 + GST).",
    orientation: "standard",
  },
  {
    src: "/images/real/banquet-hall.jpeg",
    title: "Exotika AC Banquet Hall",
    category: "Marriage Garden",
    caption: "Air-conditioned banquet hall for receptions, engagements & family gatherings.",
    orientation: "standard",
  },
  {
    src: "/images/real/garden-area.avif",
    title: "Grand Marriage & Party Garden",
    category: "Marriage Garden",
    caption: "Expansive open-air lawn best for grand marriage parties in Kota.",
    orientation: "standard",
  },
  {
    src: "/images/real/resort-08.jpeg",
    title: "Resort Exotika & food O'clock (Daytime)",
    category: "Property",
    caption: "Full street-side view featuring the main porch & food O'clock Garden Dining Restaurant.",
    orientation: "wide",
  },
  {
    src: "/images/real/resort-06.jpeg",
    title: "food O'clock Restaurant & Corner Entrance",
    category: "Dining",
    caption: "On-site Garden & Dining Restaurant right at Resort Exotika, Kunadi.",
    orientation: "wide",
  },
];

export default function PhotoGallery() {
  const [filter, setFilter] = useState("All");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const categories = ["All", "Property", "Rooms", "Marriage Garden", "Dining"];
  const visible =
    filter === "All" ? GALLERY_ITEMS : GALLERY_ITEMS.filter((i) => i.category === filter);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i === null ? 0 : (i + 1) % visible.length));
      if (e.key === "ArrowLeft")
        setLightboxIdx((i) => (i === null ? 0 : (i - 1 + visible.length) % visible.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, visible.length]);

  const activeItem = lightboxIdx !== null ? visible[lightboxIdx] : null;

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#b85d3b]">
            <Camera className="h-3.5 w-3.5" /> Real Property Gallery
          </span>
          <h2 className="font-serif-display mt-1 text-3xl font-bold text-[#0f2e24]">
            Inside Resort Exotika, Kota
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setFilter(cat);
                setLightboxIdx(null);
              }}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                filter === cat
                  ? "bg-[#0f2e24] text-[#fbf8f3] shadow"
                  : "border border-stone-200 bg-white text-[#0f2e24] hover:border-[#d4a359]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid auto-rows-[210px] gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {visible.map((item, idx) => {
          const spanClass =
            item.orientation === "portrait"
              ? "row-span-2"
              : idx === 0 && filter === "All"
                ? "sm:col-span-2 lg:col-span-2 row-span-2"
                : item.orientation === "wide"
                  ? "sm:col-span-2 lg:col-span-2"
                  : "";

          return (
            <button
              key={item.src}
              onClick={() => setLightboxIdx(idx)}
              className={`group relative overflow-hidden rounded-3xl border border-[#d4a359]/35 bg-[#0f2e24] text-left shadow-md ring-1 ring-inset ring-white/10 ${spanClass}`}
            >
              <img
                src={item.src}
                alt={item.title}
                className="h-full w-full object-cover brightness-[1.03] contrast-[1.06] saturate-[1.10] transition duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#091c15]/90 via-black/15 to-transparent p-4 transition group-hover:from-[#091c15]/95">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#d4a359] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#0f2e24] shadow">
                    {item.category}
                  </span>
                  <span className="rounded-full bg-black/40 p-1.5 text-white/90 opacity-0 backdrop-blur transition group-hover:opacity-100">
                    <Expand className="h-3.5 w-3.5" />
                  </span>
                </div>
                <h3 className="mt-2 text-sm font-bold text-white drop-shadow">{item.title}</h3>
                <p className="text-xs text-white/80 line-clamp-1">{item.caption}</p>
              </div>
            </button>
          );
        })}
      </div>

      {activeItem && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="relative w-full max-w-5xl overflow-hidden rounded-3xl border border-[#d4a359]/30 bg-[#0f2e24] text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setLightboxIdx(null)}
              className="absolute right-4 top-4 z-10 rounded-full bg-black/60 p-2 text-white hover:bg-black"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              onClick={() => setLightboxIdx((lightboxIdx - 1 + visible.length) % visible.length)}
              className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/60 p-2.5 text-white hover:bg-black"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => setLightboxIdx((lightboxIdx + 1) % visible.length)}
              className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/60 p-2.5 text-white hover:bg-black"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <img
              src={activeItem.src}
              alt={activeItem.title}
              className="max-h-[72vh] w-full bg-black/95 object-contain brightness-[1.03] contrast-[1.05] saturate-[1.08]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 p-5">
              <div>
                <div className="text-xs font-bold uppercase text-[#d4a359]">
                  {activeItem.category} · {lightboxIdx + 1} / {visible.length}
                </div>
                <h3 className="font-serif-display mt-1 text-xl font-bold">{activeItem.title}</h3>
                <p className="mt-1 text-sm text-white/80">{activeItem.caption}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

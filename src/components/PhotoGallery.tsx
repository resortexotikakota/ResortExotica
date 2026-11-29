"use client";

import React, { useState } from "react";
import { X, Expand, Camera } from "lucide-react";

const GALLERY_ITEMS = [
  {
    src: "/images/real/hotel-exotika.jpeg",
    title: "Hotel & Resort Exotika Facade",
    category: "Property",
    caption: "Welcome to Resort Exotika, Bundi Road, Kunadi, Kota — 50 AC rooms & grand celebration lawns.",
  },
  {
    src: "/images/real/garden-area.avif",
    title: "Grand Marriage & Party Garden Lawn",
    category: "Marriage Garden",
    caption: "Expansive green lawn ideal for weddings, receptions, sangeet & large family celebrations.",
  },
  {
    src: "/images/real/banquet-hall.jpeg",
    title: "Exotika Banquet & Event Hall",
    category: "Marriage Garden",
    caption: "Air-conditioned banquet hall for receptions, engagements, and corporate/coaching gatherings.",
  },
  {
    src: "/images/real/suite-room-1.jpeg",
    title: "Royal Exotika Suite & Deluxe Stays",
    category: "Rooms",
    caption: "Rooms starting from ₹1,200 to ₹4,000 + GST with modern amenities & 24-hr room service.",
  },
  {
    src: "/images/real/resort-01.jpeg",
    title: "Deluxe Double & Triple Occupancy Wing",
    category: "Rooms",
    caption: "Clean, spacious interiors tailored for families, couples & Kota visitors.",
  },
  {
    src: "/images/real/resort-02.jpeg",
    title: "Celebration & Evening Ambience",
    category: "Marriage Garden",
    caption: "Best for hotel stays and grand marriage parties in Kota.",
  },
  {
    src: "/images/real/resort-03.jpeg",
    title: "Resort Exotika Courtyard & Grounds",
    category: "Property",
    caption: "Ample parking, lush greenery, and serene hospitality in Kunadi.",
  },
  {
    src: "/images/real/resort-04.jpeg",
    title: "Guest Lounge & Room Comfort",
    category: "Rooms",
    caption: "Thoughtfully designed rooms with warm lighting and crisp linens.",
  },
  {
    src: "/images/real/resort-05.jpeg",
    title: "Party & Event Setup",
    category: "Marriage Garden",
    caption: "Custom stage, mandap, and catering setups for memorable occasions.",
  },
  {
    src: "/images/real/resort-06.jpeg",
    title: "Resort Dining & Hospitality",
    category: "Property",
    caption: "Freshly prepared Rajasthani & North Indian cuisine for stays and events.",
  },
  {
    src: "/images/real/resort-07.jpeg",
    title: "Wedding Reception & Lighting",
    category: "Marriage Garden",
    caption: "Illuminated evening lawns built for unforgettable wedding nights.",
  },
  {
    src: "/images/real/resort-08.jpeg",
    title: "Luxury Triple Occupancy Interior",
    category: "Rooms",
    caption: "Extra space and comfort for groups and wedding families.",
  },
  {
    src: "/images/real/resort-09.jpeg",
    title: "Event Lawn & Gathering Space",
    category: "Marriage Garden",
    caption: "Seamless indoor-outdoor flow between banquet hall and garden lawn.",
  },
  {
    src: "/images/real/resort-10.jpeg",
    title: "Exotika Guest Experience",
    category: "Property",
    caption: "Directed by Dr. Jeetendra Gautam Bhandari — warm Kota hospitality.",
  },
];

export default function PhotoGallery() {
  const [filter, setFilter] = useState("All");
  const [lightbox, setLightbox] = useState<(typeof GALLERY_ITEMS)[number] | null>(null);

  const categories = ["All", "Property", "Rooms", "Marriage Garden"];
  const visible =
    filter === "All" ? GALLERY_ITEMS : GALLERY_ITEMS.filter((i) => i.category === filter);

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
              onClick={() => setFilter(cat)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                filter === cat
                  ? "bg-[#0f2e24] text-[#fbf8f3]"
                  : "bg-white text-[#0f2e24] border border-stone-200 hover:border-[#d4a359]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {visible.map((item, idx) => (
          <button
            key={item.src}
            onClick={() => setLightbox(item)}
            className={`group relative overflow-hidden rounded-3xl border border-[#d4a359]/30 bg-[#0f2e24] text-left shadow-md ${
              idx === 0 && filter === "All" ? "sm:col-span-2 lg:col-span-2" : ""
            }`}
          >
            <img
              src={item.src}
              alt={item.title}
              className="h-60 w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/15 to-transparent p-4">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#d4a359] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#0f2e24]">
                  {item.category}
                </span>
                <Expand className="h-4 w-4 text-white/80 opacity-0 transition group-hover:opacity-100" />
              </div>
              <h3 className="mt-2 text-sm font-bold text-white">{item.title}</h3>
              <p className="text-xs text-white/75 line-clamp-1">{item.caption}</p>
            </div>
          </button>
        ))}
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-w-4xl overflow-hidden rounded-3xl bg-[#0f2e24] text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setLightbox(null)}
              className="absolute right-4 top-4 rounded-full bg-black/60 p-2 text-white hover:bg-black"
            >
              <X className="h-5 w-5" />
            </button>
            <img src={lightbox.src} alt={lightbox.title} className="max-h-[75vh] w-full object-contain bg-black" />
            <div className="p-5">
              <div className="text-xs font-bold uppercase text-[#d4a359]">{lightbox.category}</div>
              <h3 className="font-serif-display mt-1 text-xl font-bold">{lightbox.title}</h3>
              <p className="mt-1 text-sm text-white/80">{lightbox.caption}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

import Link from "next/link";
import { BedDouble, Utensils, Sparkles, Car, Star, ArrowRight, Check } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ResortCanvas from "@/components/three/ResortCanvas";
import GardenEstimator from "@/components/GardenEstimator";
import KotaConcierge from "@/components/KotaConcierge";
import PhotoGallery from "@/components/PhotoGallery";
import { ROOM_CATEGORIES, type RoomCategoryKey } from "@/lib/constants";

const ROOM_IMAGES: Record<RoomCategoryKey, string> = {
  DELUXE: "/images/real/resort-10.jpeg",
  BALCONY: "/images/real/resort-09.jpeg",
  FAMILY: "/images/real/suite-room-1.jpeg",
};

const ROOM_BADGES: Record<RoomCategoryKey, string> = {
  DELUXE: "Best Value",
  BALCONY: "Most Popular",
  FAMILY: "Signature Suite",
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#fbf8f3]">
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-16 px-4 py-8 sm:px-6 sm:py-12">
        {/* Hero + 3D Campus */}
        <section className="space-y-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0f2e24]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0f2e24]">
                <Sparkles className="h-3.5 w-3.5 text-[#b85d3b]" /> Kunadi · Bundi Road · Kota
              </span>
              <h1 className="font-serif-display mt-3 text-4xl font-bold tracking-tight text-[#0f2e24] sm:text-5xl">
                Best for Hotel Stays &amp; Grand Marriage Parties in Kota.
              </h1>
              <p className="mt-3 text-base text-[#545b56] sm:text-lg">
                50 well-appointed AC rooms starting from{" "}
                <strong className="text-[#0f2e24]">₹1,200 to ₹4,000 + GST</strong>, expansive
                Marriage &amp; Banquet lawns, and live 3D exploration—all in one place.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/book"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#0f2e24] px-5 py-3 text-sm font-bold text-[#fbf8f3] shadow-lg transition hover:bg-[#1b4335]"
              >
                Book Stay, Event or Table <ArrowRight className="h-4 w-4 text-[#d4a359]" />
              </Link>
              <Link
                href="/track"
                className="inline-flex items-center gap-2 rounded-2xl border border-[#0f2e24]/25 bg-white px-5 py-3 text-sm font-bold text-[#0f2e24] transition hover:border-[#d4a359]"
              >
                Track Pass (Demo: EXO-1001)
              </Link>
            </div>
          </div>

          <ResortCanvas />
        </section>

        {/* 4 Pillars Strip */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: BedDouble,
              title: "50 AC Rooms",
              desc: "Deluxe Double Occupancy & Luxury Triple Occupancy (₹1,200 – ₹4,000 + GST).",
              href: "/book?tab=room",
            },
            {
              icon: Sparkles,
              title: "Marriage Garden",
              desc: "Up to 800 guests with Mandap, Reception & Seminar setups.",
              href: "/book?tab=event",
            },
            {
              icon: Utensils,
              title: "Exotika Kitchen",
              desc: "Indoor AC dining & garden terrace tables with room service.",
              href: "/book?tab=table",
            },
            {
              icon: Car,
              title: "Banquet & Kota Concierge",
              desc: "AC Banquet Hall, free parking, laundry & Kota Junction pickup.",
              href: "/track",
            },
          ].map(({ icon: Icon, title, desc, href }) => (
            <Link
              key={title}
              href={href}
              className="group rounded-2xl border border-[#d4a359]/25 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#d4a359] hover:shadow-md"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0f2e24] text-[#d4a359]">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-3 font-bold text-[#0f2e24] group-hover:text-[#b85d3b]">{title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#545b56]">{desc}</p>
            </Link>
          ))}
        </section>

        {/* Room Categories */}
        <section className="space-y-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#b85d3b]">
                Accommodations
              </span>
              <h2 className="font-serif-display mt-1 text-3xl font-bold text-[#0f2e24]">
                50 Rooms (₹1,200 – ₹4,000 + GST) for Stays &amp; Marriage Parties
              </h2>
            </div>
            <Link href="/book?tab=room" className="text-sm font-bold text-[#0f2e24] hover:underline">
              Check Live Room Availability →
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {(Object.keys(ROOM_CATEGORIES) as RoomCategoryKey[]).map((key) => {
              const room = ROOM_CATEGORIES[key];
              return (
                <div
                  key={key}
                  className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-[#d4a359]/30 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <div>
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#0f2e24]">
                      <img
                        src={ROOM_IMAGES[key]}
                        alt={room.label}
                        className="h-full w-full object-cover brightness-[1.04] contrast-[1.06] saturate-[1.10] transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                      <span className="absolute left-3 top-3 rounded-full bg-[#d4a359] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#0f2e24] shadow">
                        {ROOM_BADGES[key]}
                      </span>
                    </div>
                    <div className="p-6 pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-[#f4efe6] px-3 py-1 text-[11px] font-semibold text-[#0f2e24]">
                        {room.floorRange}
                      </span>
                      <span className="shrink-0 whitespace-nowrap text-base font-bold text-[#b85d3b] sm:text-lg">
                        ₹{room.pricePerNight.toLocaleString("en-IN")}
                        <span className="text-xs font-normal text-[#545b56]"> + GST/nt</span>
                      </span>
                    </div>
                    <h3 className="font-serif-display mt-4 text-xl font-bold text-[#0f2e24]">
                      {room.label}
                    </h3>
                    <p className="mt-2 text-sm text-[#545b56]">{room.description}</p>
                    <ul className="mt-4 space-y-1.5 text-xs text-[#1a1d1a]">
                      {room.amenities.map((a) => (
                        <li key={a} className="flex items-center gap-2">
                          <Check className="h-3.5 w-3.5 text-[#0f2e24]" /> {a}
                        </li>
                      ))}
                    </ul>
                    </div>
                  </div>

                  <div className="p-6 pt-0">
                  <Link
                    href={`/book?tab=room&category=${key}`}
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0f2e24] px-4 py-2.5 text-xs font-bold text-[#fbf8f3] hover:bg-[#1b4335]"
                  >
                    Book {room.label} <ArrowRight className="h-3.5 w-3.5 text-[#d4a359]" />
                  </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Photo Gallery */}
        <PhotoGallery />

        {/* Marriage Garden Estimator */}
        <GardenEstimator />

        {/* Director's Welcome */}
        <section className="rounded-3xl border border-[#d4a359]/35 bg-[#0f2e24] p-6 text-[#fbf8f3] shadow-lg sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#d4a359]">
                Leadership &amp; Hospitality
              </span>
              <h2 className="font-serif-display mt-1 text-2xl font-bold text-white">
                Directed by Dr. Jeetendra Gautam Bhandari
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#fbf8f3]/80">
                Committed to making Resort Exotika Kota&apos;s most trusted destination for
                comfortable family hotel stays and unforgettable marriage celebrations—with 50
                rooms, grand lawns, and warm personal care.
              </p>
            </div>
            <Link
              href="/book"
              className="shrink-0 rounded-xl bg-[#d4a359] px-5 py-3 text-xs font-bold text-[#0f2e24] hover:bg-[#e3b56b]"
            >
              Book With Us →
            </Link>
          </div>
        </section>

        {/* Kota Concierge */}
        <KotaConcierge />

        {/* Guest Reviews */}
        <section className="space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#b85d3b]">
              Guest Voices
            </span>
            <h2 className="font-serif-display mt-1 text-3xl font-bold text-[#0f2e24]">
              Warm Hospitality in the Heart of Kunadi
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                quote:
                  "Polite, supportive staff and very clean AC rooms. Being minutes from Allen Kunadi made our family trip effortless.",
                author: "Rajeshwari & Family · Jaipur",
              },
              {
                quote:
                  "We hosted our sister's sangeet and wedding in the Marriage Garden—the lighting and homely Rajasthani food won everyone over.",
                author: "Vikramaditya S. · Kota",
              },
              {
                quote:
                  "Loved the garden terrace dinner and quick room service. Having a live pass to request our Kota Junction cab was super handy.",
                author: "Ananya M. · Delhi",
              },
            ].map((rev) => (
              <div
                key={rev.author}
                className="rounded-3xl border border-[#d4a359]/25 bg-white p-6 shadow-sm"
              >
                <div className="flex gap-1 text-[#d4a359]">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#1a1d1a]">&ldquo;{rev.quote}&rdquo;</p>
                <div className="mt-4 text-xs font-bold text-[#0f2e24]">{rev.author}</div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

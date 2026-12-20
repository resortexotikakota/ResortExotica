import Link from "next/link";
import { BedDouble, Sparkles, Car, ArrowRight, Check, MapPin } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import QuickBookingBar from "@/components/QuickBookingBar";
import PropertySpaces from "@/components/PropertySpaces";
import GardenEstimator from "@/components/GardenEstimator";
import KotaConcierge from "@/components/KotaConcierge";
import PhotoGallery from "@/components/PhotoGallery";
import ReviewsSection from "@/components/ReviewsSection";
import { ROOM_CATEGORIES, RESORT_INFO, type RoomCategoryKey } from "@/lib/constants";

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

      {/* Full-Bleed Architectural Hero */}
      <section className="relative overflow-hidden bg-[#0f2e24]">
        <div className="relative mx-auto min-h-[540px] max-w-7xl sm:min-h-[600px]">
          <img
            src="/images/real/hotel-exotika.jpeg"
            alt="Resort Exotika, Kunadi, Kota"
            className="absolute inset-0 h-full w-full object-cover object-center brightness-[0.82] contrast-[1.06]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#091c15] via-[#091c15]/55 to-[#091c15]/25" />

          <div className="animate-hero-enter relative z-10 flex min-h-[540px] flex-col justify-end px-4 pb-20 pt-16 sm:min-h-[600px] sm:px-6 sm:pb-24">
            <div className="max-w-2xl">
              <a
                href={RESORT_INFO.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#d4a359]/40 bg-[#0f2e24]/80 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#d4a359] backdrop-blur-md transition hover:bg-[#0f2e24]"
              >
                <MapPin className="h-3.5 w-3.5" /> Bundi Road · Kunadi, Kota
              </a>

              <h1 className="font-serif-display mt-4 text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-6xl">
                Stay in Comfort. Celebrate in Grandeur.
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#fbf8f3]/85 sm:text-lg">
                50 air-conditioned rooms starting from{" "}
                <strong className="font-semibold text-[#d4a359]">₹1,200 to ₹4,000 + GST</strong>,
                paired with Kota&apos;s finest Marriage Garden &amp; AC Banquet Hall.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/book"
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#d4a359] px-6 py-3.5 text-sm font-bold text-[#0f2e24] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#e3b56b]"
                >
                  Book Stay or Event <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/track"
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
                >
                  Track Pass (EXO-1001)
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl space-y-20 px-4 pb-16 sm:px-6">
        {/* Floating Quick Booking Bar */}
        <QuickBookingBar />

        {/* 3 Pillars Strip */}
        <section className="grid gap-5 sm:grid-cols-3">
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
              desc: "Up to 800 guests with custom Mandap, Reception & Sangeet setups.",
              href: "/book?tab=event",
            },
            {
              icon: Car,
              title: "Banquet & Kota Concierge",
              desc: "AC Banquet Hall, gated parking, laundry & Kota Junction pickup.",
              href: "/track",
            },
          ].map(({ icon: Icon, title, desc, href }) => (
            <Link
              key={title}
              href={href}
              className="group rounded-2xl border border-[#d4a359]/25 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-[#d4a359] hover:shadow-md"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0f2e24] text-[#d4a359]">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-bold text-[#0f2e24] transition group-hover:text-[#b85d3b]">
                {title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#545b56]">{desc}</p>
            </Link>
          ))}
        </section>

        {/* Interactive Property Spaces Showcase */}
        <PropertySpaces />

        {/* Room Categories */}
        <section className="space-y-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#b85d3b]">
                Accommodations
              </span>
              <h2 className="font-serif-display mt-1 text-3xl font-bold text-[#0f2e24] sm:text-4xl">
                50 Rooms (₹1,200 – ₹4,000 + GST) for Stays &amp; Marriage Parties
              </h2>
            </div>
            <Link
              href="/book?tab=room"
              className="text-sm font-bold text-[#0f2e24] underline-offset-4 hover:underline"
            >
              Check Live Room Availability →
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {(Object.keys(ROOM_CATEGORIES) as RoomCategoryKey[]).map((key) => {
              const room = ROOM_CATEGORIES[key];
              return (
                <div
                  key={key}
                  className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-[#d4a359]/30 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-xl"
                >
                  <div>
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#0f2e24]">
                      <img
                        src={ROOM_IMAGES[key]}
                        alt={room.label}
                        className="h-full w-full object-cover brightness-[1.03] contrast-[1.05] transition duration-700 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                      <span className="absolute left-3.5 top-3.5 rounded-full bg-[#d4a359] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#0f2e24] shadow">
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
                      <p className="mt-2 text-sm leading-relaxed text-[#545b56]">
                        {room.description}
                      </p>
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
                      className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0f2e24] px-4 py-3 text-xs font-bold text-[#fbf8f3] transition hover:bg-[#1b4335]"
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
        <section className="rounded-3xl border border-[#d4a359]/35 bg-[#0f2e24] p-7 text-[#fbf8f3] shadow-lg sm:p-10">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#d4a359]">
                Leadership &amp; Hospitality
              </span>
              <h2 className="font-serif-display mt-1.5 text-2xl font-bold text-white sm:text-3xl">
                Directed by Dr. Jeetendra Gautam Bhandari
              </h2>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#fbf8f3]/80">
                Committed to making Resort Exotika Kota&apos;s most trusted destination for
                comfortable family hotel stays and unforgettable marriage celebrations—with 50
                rooms, grand lawns, and warm personal care.
              </p>
            </div>
            <Link
              href="/book"
              className="shrink-0 rounded-xl bg-[#d4a359] px-6 py-3.5 text-xs font-bold text-[#0f2e24] shadow transition hover:-translate-y-0.5 hover:bg-[#e3b56b]"
            >
              Book With Us →
            </Link>
          </div>
        </section>

        {/* Kota Concierge */}
        <KotaConcierge />

        {/* Live Guest Reviews & Ratings */}
        <ReviewsSection />
      </main>

      <Footer />
    </div>
  );
}

import { MapPin, Car, Clock } from "lucide-react";
import Link from "next/link";
import { KOTA_LANDMARKS, RESORT_INFO } from "@/lib/constants";

export default function KotaConcierge() {
  return (
    <section className="rounded-3xl border border-[#d4a359]/30 bg-[#f4efe6] p-6 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#b85d3b]">
            Kota Concierge & Transfers
          </span>
          <h2 className="font-serif-display mt-1 text-2xl font-bold text-[#0f2e24] sm:text-3xl">
            Minutes from Kota&apos;s Coaching Hubs & Heritage Sites
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={RESORT_INFO.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-[#0f2e24]/25 bg-white px-4 py-2.5 text-xs font-bold text-[#0f2e24] hover:border-[#d4a359]"
          >
            <MapPin className="h-4 w-4 text-[#b85d3b]" /> Open in Google Maps
          </a>
          <Link
            href="/book?tab=room&addon=KOTA_PICKUP"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0f2e24] px-4 py-2.5 text-xs font-bold text-[#fbf8f3] hover:bg-[#1b4335]"
          >
            <Car className="h-4 w-4 text-[#d4a359]" /> Book Stay + Station Pickup
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {KOTA_LANDMARKS.map((loc) => (
          <div
            key={loc.name}
            className="rounded-2xl border border-[#d4a359]/25 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center justify-between text-xs font-bold text-[#b85d3b]">
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> {loc.distance}
              </span>
              <span className="flex items-center gap-1 text-[#0f2e24]">
                <Clock className="h-3.5 w-3.5" /> {loc.driveTime}
              </span>
            </div>
            <h3 className="mt-2 font-bold text-[#0f2e24]">{loc.name}</h3>
            <p className="mt-1 text-xs text-[#545b56]">{loc.note}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 overflow-hidden rounded-2xl border border-[#d4a359]/30 bg-white shadow-sm">
        <iframe
          title="Resort Exotika Kota Location Map"
          src={`https://maps.google.com/maps?q=${RESORT_INFO.coordinates.lat},${RESORT_INFO.coordinates.lng}&z=16&output=embed`}
          className="h-64 w-full border-0 sm:h-72"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </section>
  );
}

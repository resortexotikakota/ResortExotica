import Link from "next/link";
import { MapPin, Phone, Mail } from "lucide-react";
import { RESORT_INFO } from "@/lib/constants";

export default function Footer() {
  return (
    <footer className="border-t border-[#d4a359]/30 bg-[#0f2e24] text-[#fbf8f3]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-3 sm:px-6">
        <div>
          <h3 className="font-serif-display text-xl font-bold text-[#d4a359]">
            {RESORT_INFO.name}
          </h3>
          <p className="mt-2 text-sm text-[#fbf8f3]/75">{RESORT_INFO.tagline}</p>
          <p className="mt-2 text-xs font-semibold text-[#d4a359]">
            Director: {RESORT_INFO.director}
          </p>
          <p className="mt-1 text-xs text-[#fbf8f3]/60">
            50 AC Rooms ({RESORT_INFO.priceRangeLabel}) · Marriage &amp; Events Garden · Banquet Hall
          </p>
        </div>

        <div className="space-y-2 text-sm text-[#fbf8f3]/80">
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#d4a359]" />
            <a
              href={RESORT_INFO.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-white"
            >
              {RESORT_INFO.address}
            </a>
          </div>
          <div className="flex items-start gap-2">
            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#d4a359]" />
            <div className="flex flex-wrap gap-x-2 gap-y-1">
              {RESORT_INFO.phones.map((num, idx) => (
                <span key={num}>
                  <a href={`tel:+91${num}`} className="hover:text-white">
                    +91 {num}
                  </a>
                  {idx < RESORT_INFO.phones.length - 1 ? " ·" : ""}
                </span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 shrink-0 text-[#d4a359]" />
            <a href={`mailto:${RESORT_INFO.email}`} className="hover:text-white">
              {RESORT_INFO.email}
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <span className="font-semibold text-[#d4a359]">Quick Links</span>
          <Link href="/book?tab=room" className="text-[#fbf8f3]/80 hover:text-white">
            Book 50-Room Stays
          </Link>
          <Link href="/book?tab=event" className="text-[#fbf8f3]/80 hover:text-white">
            Marriage Garden &amp; Banquet Hall
          </Link>
          <Link href="/track" className="text-[#fbf8f3]/80 hover:text-white">
            Track Booking & Stay Requests
          </Link>
        </div>
      </div>
      <div className="border-t border-white/10 pb-20 pt-4 text-center text-xs text-[#fbf8f3]/50 sm:pb-6">
        © {new Date().getFullYear()} Resort Exotika, Kota. All rights reserved.
      </div>
    </footer>
  );
}

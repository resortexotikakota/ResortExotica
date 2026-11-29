"use client";

import React from "react";
import Link from "next/link";
import { CalendarPlus, MessageCircle, Search, CheckCircle2 } from "lucide-react";
import { buildWhatsAppBookingUrl } from "@/lib/booking";
import { buildIcsContent } from "@/lib/ics";
import { RESORT_INFO } from "@/lib/constants";

interface DigitalPassCardProps {
  referenceCode: string;
  title: string;
  guestName: string;
  phone: string;
  subtitle: string;
  amountLabel?: string;
  startDate: Date;
  endDate: Date;
}

function DeterministicQrSvg({ seed }: { seed: string }) {
  const cells = 9;
  const blocks: { x: number; y: number }[] = [];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const isCorner =
        (x < 2 && y < 2) || (x >= cells - 2 && y < 2) || (x < 2 && y >= cells - 2);
      const bit = ((hash >> ((x + y * cells) % 24)) ^ (x * 7 + y * 13)) & 1;
      if (isCorner || bit === 1) {
        blocks.push({ x, y });
      }
    }
  }

  return (
    <svg viewBox="0 0 90 90" className="h-24 w-24 rounded-xl bg-white p-2 shadow-inner">
      {blocks.map((b, i) => (
        <rect key={i} x={b.x * 10} y={b.y * 10} width={8.5} height={8.5} rx={1.5} fill="#0f2e24" />
      ))}
    </svg>
  );
}

export default function DigitalPassCard({
  referenceCode,
  title,
  guestName,
  phone,
  subtitle,
  amountLabel,
  startDate,
  endDate,
}: DigitalPassCardProps) {
  const handleDownloadIcs = () => {
    const ics = buildIcsContent({
      uid: referenceCode,
      title: `Resort Exotika: ${title}`,
      description: `Reference: ${referenceCode}\nGuest: ${guestName}\n${subtitle}`,
      location: RESORT_INFO.address,
      startDate,
      endDate,
    });
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${referenceCode}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const whatsappUrl = buildWhatsAppBookingUrl(
    RESORT_INFO.whatsappNumber,
    `Namaste Resort Exotika! Confirming my booking ${referenceCode} (${title}) for ${guestName}. Phone: ${phone}`
  );

  return (
    <div className="overflow-hidden rounded-3xl border-2 border-[#d4a359] bg-[#0f2e24] text-[#fbf8f3] shadow-2xl">
      <div className="flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#d4a359]/20 px-3 py-1 text-xs font-semibold text-[#d4a359]">
            <CheckCircle2 className="h-4 w-4" /> Instant Digital Pass
          </div>
          <h3 className="font-serif-display text-2xl font-bold">{title}</h3>
          <p className="text-sm text-[#fbf8f3]/80">{subtitle}</p>
          <div className="pt-2 text-xs text-[#fbf8f3]/70">
            Guest: <strong className="text-white">{guestName}</strong> · Phone:{" "}
            <strong className="text-white">{phone}</strong>
          </div>
          {amountLabel && (
            <div className="text-sm font-semibold text-[#d4a359]">{amountLabel}</div>
          )}
        </div>

        <div className="flex flex-col items-center gap-2 rounded-2xl bg-white/10 p-4 backdrop-blur">
          <DeterministicQrSvg seed={referenceCode} />
          <span className="font-mono text-sm font-bold tracking-wider text-[#d4a359]">
            {referenceCode}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-white/15 bg-black/20 px-6 py-4">
        <button
          onClick={handleDownloadIcs}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold hover:bg-white/25"
        >
          <CalendarPlus className="h-4 w-4 text-[#d4a359]" /> Add to Calendar (.ics)
        </button>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366]/20 px-3.5 py-2 text-xs font-semibold text-[#9ef5be] hover:bg-[#25D366]/30"
        >
          <MessageCircle className="h-4 w-4" /> Send to WhatsApp
        </a>
        <Link
          href={`/track?ref=${encodeURIComponent(referenceCode)}&phone=${encodeURIComponent(phone)}`}
          className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-[#d4a359] px-4 py-2 text-xs font-bold text-[#0f2e24] hover:bg-[#e3b56b]"
        >
          <Search className="h-4 w-4" /> Track Live Status
        </Link>
      </div>
    </div>
  );
}

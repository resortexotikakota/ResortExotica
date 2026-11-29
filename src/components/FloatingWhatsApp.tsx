"use client";

import React, { useState } from "react";
import { MessageCircle, Share2, Check } from "lucide-react";
import { RESORT_INFO } from "@/lib/constants";
import { buildWhatsAppBookingUrl } from "@/lib/booking";

export default function FloatingWhatsApp() {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const shareData = {
      title: "Resort Exotika, Kota | 3D Resort & Marriage Garden",
      text: "Explore Resort Exotika in Kunadi, Kota in 3D—book AC rooms, Marriage Garden events & dining!",
      url: window.location.origin,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // fallback to clipboard
      }
    }
    await navigator.clipboard.writeText(window.location.origin);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const waUrl = buildWhatsAppBookingUrl(
    RESORT_INFO.whatsappNumber,
    `Namaste, Team Resort Exotika Kota,\n\nI would like to inquire about the availability of rooms and the marriage garden. Could you please share the availability and pricing details?\n\nThank you.`
  );

  return (
    <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2">
      <button
        onClick={handleShare}
        title="Share Resort Exotika"
        className="inline-flex items-center gap-1.5 rounded-full border border-[#d4a359]/50 bg-[#0f2e24] px-3.5 py-2.5 text-xs font-bold text-[#fbf8f3] shadow-xl transition hover:bg-[#1b4335]"
      >
        {copied ? <Check className="h-4 w-4 text-[#d4a359]" /> : <Share2 className="h-4 w-4 text-[#d4a359]" />}
        <span className="hidden sm:inline">{copied ? "Link Copied!" : "Share"}</span>
      </button>

      <a
        href={waUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-xs font-bold text-[#052e16] shadow-xl transition hover:scale-105"
      >
        <MessageCircle className="h-4 w-4" />
        <span>WhatsApp Concierge</span>
      </a>
    </div>
  );
}

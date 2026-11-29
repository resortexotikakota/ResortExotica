"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, Send, Clock, CheckCircle2, AlertCircle, Sparkles, CreditCard } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PaymentModal from "@/components/PaymentModal";

interface TrackResponse {
  type: "ROOM" | "EVENT" | "TABLE";
  booking: Record<string, unknown>;
  serviceRequests: {
    id: number;
    requestType: string;
    details: string;
    roomNumber: string | null;
    status: string;
    createdAt: string;
  }[];
}

function TrackPageInner() {
  const searchParams = useSearchParams();
  const [refCode, setRefCode] = useState(searchParams.get("ref") || "");
  const [phone, setPhone] = useState(searchParams.get("phone") || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrackResponse | null>(null);

  const [reqType, setReqType] = useState("ROOM_SERVICE");
  const [reqDetails, setReqDetails] = useState("");
  const [reqSending, setReqSending] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);

  const lookup = useCallback(async (r: string, p: string) => {
    if (!r || !p) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/track?ref=${encodeURIComponent(r)}&phone=${encodeURIComponent(p)}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Not found");
      setResult(data);
    } catch (err: unknown) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Lookup failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const r = searchParams.get("ref");
    const p = searchParams.get("phone");
    if (r && p) {
      lookup(r, p);
    }
  }, [searchParams, lookup]);

  async function handleSubmitRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!result || !reqDetails.trim()) return;
    setReqSending(true);
    try {
      const b = result.booking as { referenceCode: string; rooms?: { room: { roomNumber: string } }[] };
      const roomNum = b.rooms?.[0]?.room?.roomNumber || "";
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingRef: b.referenceCode,
          roomNumber: roomNum,
          requestType: reqType,
          details: reqDetails,
        }),
      });
      if (res.ok) {
        setReqDetails("");
        await lookup(refCode, phone);
      }
    } finally {
      setReqSending(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <span className="text-xs font-bold uppercase tracking-wider text-[#b85d3b]">
        Live Guest Portal
      </span>
      <h1 className="font-serif-display mt-1 text-3xl font-bold text-[#0f2e24] sm:text-4xl">
        Track Your Booking &amp; Live Stay Requests
      </h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookup(refCode, phone);
        }}
        className="mt-6 flex flex-col gap-3 rounded-3xl border border-[#d4a359]/30 bg-white p-5 shadow-sm sm:flex-row"
      >
        <input
          type="text"
          placeholder="Reference Code (e.g. EXO-1001)"
          value={refCode}
          onChange={(e) => setRefCode(e.target.value.toUpperCase())}
          required
          className="flex-1 rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-mono"
        />
        <input
          type="tel"
          placeholder="Phone Number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
          className="flex-1 rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0f2e24] px-6 py-2.5 text-sm font-bold text-[#fbf8f3] hover:bg-[#1b4335]"
        >
          <Search className="h-4 w-4 text-[#d4a359]" /> {loading ? "Checking…" : "Track"}
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#545b56]">
        <span>Try live seeded demos:</span>
        <button
          type="button"
          onClick={() => {
            setRefCode("EXO-1001");
            setPhone("9829011223");
            lookup("EXO-1001", "9829011223");
          }}
          className="rounded-lg bg-[#f4efe6] px-2.5 py-1 font-semibold text-[#0f2e24] hover:bg-[#d4a359]/30"
        >
          Room Stay (EXO-1001)
        </button>
        <button
          type="button"
          onClick={() => {
            setRefCode("EXO-EVT-2026");
            setPhone("9829077889");
            lookup("EXO-EVT-2026", "9829077889");
          }}
          className="rounded-lg bg-[#f4efe6] px-2.5 py-1 font-semibold text-[#0f2e24] hover:bg-[#d4a359]/30"
        >
          Royal Wedding (EXO-EVT-2026)
        </button>
      </div>

      {error && (
        <div className="mt-6 flex items-center gap-2 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="h-4 w-4" /> {error}
        </div>
      )}

      {result && (
        <div className="mt-8 space-y-6">
          <div className="rounded-3xl border border-[#d4a359]/40 bg-[#0f2e24] p-6 text-[#fbf8f3] shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#d4a359]">
                  {result.type} PASS · {String(result.booking.referenceCode)}
                </span>
                <h2 className="font-serif-display mt-1 text-2xl font-bold">
                  {String(result.booking.guestName || result.booking.hostName)}
                </h2>
              </div>
              <span className="rounded-full bg-[#d4a359] px-4 py-1.5 text-xs font-bold text-[#0f2e24]">
                Status: {String(result.booking.status)}
              </span>
            </div>

            {result.type === "ROOM" && (
              <div className="mt-4 grid gap-3 border-t border-white/15 pt-4 text-sm sm:grid-cols-3">
                <div>
                  <span className="block text-xs text-white/60">Category</span>
                  {String(result.booking.category)} ({String(result.booking.roomsCount)} room)
                </div>
                <div>
                  <span className="block text-xs text-white/60">Assigned Room(s)</span>
                  {(
                    (result.booking.rooms as { room: { roomNumber: string } }[]) || []
                  )
                    .map((r) => r.room.roomNumber)
                    .join(", ")}
                </div>
                <div>
                  <span className="block text-xs text-white/60">Total / Paid</span>
                  ₹{Number(result.booking.totalAmount).toLocaleString("en-IN")} (Paid ₹
                  {Number(result.booking.depositAmount).toLocaleString("en-IN")})
                  {Number(result.booking.totalAmount) > Number(result.booking.depositAmount) && (
                    <button
                      type="button"
                      onClick={() => setShowPayModal(true)}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-[#d4a359] px-3 py-1.5 text-xs font-bold text-[#0f2e24] hover:bg-[#e3b56b]"
                    >
                      <CreditCard className="h-3.5 w-3.5" /> Pay Balance Online
                    </button>
                  )}
                </div>
              </div>
            )}

            {result.type === "EVENT" && (
              <div className="mt-4 grid gap-3 border-t border-white/15 pt-4 text-sm sm:grid-cols-3">
                <div>
                  <span className="block text-xs text-white/60">Event &amp; Layout</span>
                  {String(result.booking.eventType)} · {String(result.booking.layoutPreset)}
                </div>
                <div>
                  <span className="block text-xs text-white/60">Guests &amp; Rooms</span>
                  {String(result.booking.guestCount)} guests · {String(result.booking.roomsBlocked)}{" "}
                  rooms
                </div>
                <div>
                  <span className="block text-xs text-white/60">Estimate / Deposit</span>
                  ₹{Number(result.booking.estimatedTotal).toLocaleString("en-IN")} (Paid ₹
                  {Number(result.booking.depositPaid).toLocaleString("en-IN")})
                </div>
              </div>
            )}
          </div>

          {/* Live Service Requests */}
          <div className="grid gap-6 md:grid-cols-2">
            <form
              onSubmit={handleSubmitRequest}
              className="rounded-3xl border border-[#d4a359]/30 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#b85d3b]">
                <Sparkles className="h-4 w-4" /> Send Live Request to Front Desk
              </div>
              <div className="mt-4 space-y-3">
                <select
                  value={reqType}
                  onChange={(e) => setReqType(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                >
                  <option value="ROOM_SERVICE">Room Service / Food</option>
                  <option value="HOUSEKEEPING">Housekeeping / Fresh Towels</option>
                  <option value="LAUNDRY">Laundry Pickup</option>
                  <option value="CAB_TRANSFER">Kota Junction / Allen Cab</option>
                  <option value="EVENT_NOTE">Event / Decor Note</option>
                </select>
                <textarea
                  rows={3}
                  placeholder="Describe your request (e.g. 2 Masala Chai, cab at 6 PM)..."
                  value={reqDetails}
                  onChange={(e) => setReqDetails(e.target.value)}
                  required
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={reqSending}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0f2e24] py-2.5 text-sm font-bold text-[#fbf8f3] hover:bg-[#1b4335]"
                >
                  <Send className="h-4 w-4 text-[#d4a359]" />{" "}
                  {reqSending ? "Sending…" : "Submit Request"}
                </button>
              </div>
            </form>

            <div className="rounded-3xl border border-[#d4a359]/30 bg-white p-6 shadow-sm">
              <h3 className="font-bold text-[#0f2e24]">Request History</h3>
              <div className="mt-4 space-y-3">
                {result.serviceRequests.length === 0 && (
                  <p className="text-xs text-[#545b56]">No requests submitted yet.</p>
                )}
                {result.serviceRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex items-start justify-between gap-3 rounded-2xl bg-[#fbf8f3] p-3 text-xs"
                  >
                    <div>
                      <span className="font-bold text-[#0f2e24]">{req.requestType}</span>
                      <p className="mt-0.5 text-[#545b56]">{req.details}</p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 font-semibold text-[#b85d3b] shadow-sm">
                      {req.status === "DONE" ? (
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                      ) : (
                        <Clock className="h-3 w-3" />
                      )}
                      {req.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {showPayModal && result && result.type === "ROOM" && (
        <PaymentModal
          bookingRef={String(result.booking.referenceCode)}
          totalAmount={Number(result.booking.totalAmount)}
          depositAmount={Number(result.booking.depositAmount)}
          onClose={() => setShowPayModal(false)}
          onSuccess={async () => {
            setShowPayModal(false);
            await lookup(refCode, phone);
          }}
        />
      )}
    </div>
  );
}

export default function TrackPage() {
  return (
    <div className="min-h-screen bg-[#fbf8f3]">
      <Navbar />
      <Suspense fallback={<div className="p-12 text-center text-sm">Loading tracker…</div>}>
        <TrackPageInner />
      </Suspense>
      <Footer />
    </div>
  );
}

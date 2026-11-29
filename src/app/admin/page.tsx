"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ShieldCheck, LogOut, RefreshCw, BedDouble, Sparkles, Utensils, Bell } from "lucide-react";
import Navbar from "@/components/Navbar";

interface OverviewData {
  kpis: {
    totalRooms: number;
    occupiedRooms: number;
    occupancyPct: number;
    upcomingEvents: number;
    openRequests: number;
    totalPipelineRevenue: number;
  };
  rooms: {
    id: number;
    roomNumber: string;
    floor: number;
    category: string;
    pricePerNight: number;
    status: string;
  }[];
  roomBookings: {
    id: number;
    referenceCode: string;
    guestName: string;
    guestPhone: string;
    category: string;
    roomsCount: number;
    checkIn: string;
    checkOut: string;
    totalAmount: number;
    status: string;
    rooms: { room: { roomNumber: string } }[];
  }[];
  eventBookings: {
    id: number;
    referenceCode: string;
    eventType: string;
    layoutPreset: string;
    hostName: string;
    hostPhone: string;
    eventDate: string;
    guestCount: number;
    estimatedTotal: number;
    status: string;
  }[];
  tableReservations: {
    id: number;
    referenceCode: string;
    guestName: string;
    reservationDate: string;
    timeSlot: string;
    partySize: number;
    status: string;
    table: { tableCode: string; zone: string };
  }[];
  serviceRequests: {
    id: number;
    bookingRef: string;
    roomNumber: string | null;
    requestType: string;
    details: string;
    status: string;
  }[];
}

const ROOM_STATUS_COLORS: Record<string, string> = {
  CLEAN: "border-emerald-300 bg-emerald-50 text-emerald-900",
  OCCUPIED: "border-amber-300 bg-amber-50 text-amber-900",
  DIRTY: "border-orange-300 bg-orange-50 text-orange-900",
  MAINTENANCE: "border-red-300 bg-red-50 text-red-900",
};

const NEXT_STATUS: Record<string, string> = {
  CLEAN: "OCCUPIED",
  OCCUPIED: "DIRTY",
  DIRTY: "CLEAN",
  MAINTENANCE: "CLEAN",
};

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [data, setData] = useState<OverviewData | null>(null);
  const [floorFilter, setFloorFilter] = useState<number | "ALL">("ALL");
  const [activeTab, setActiveTab] = useState<"rooms" | "bookings" | "events" | "tables" | "requests">("rooms");

  const loadOverview = useCallback(async () => {
    const res = await fetch("/api/admin/overview");
    if (res.status === 401) {
      setAuthenticated(false);
      return;
    }
    if (res.ok) {
      setAuthenticated(true);
      setData(await res.json());
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    if (!authenticated) return;
    const timer = setInterval(() => {
      loadOverview();
    }, 15000);
    return () => clearInterval(timer);
  }, [authenticated, loadOverview]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      setAuthError("Invalid staff password");
      return;
    }
    setPassword("");
    await loadOverview();
  }

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setData(null);
  }

  async function cycleRoomStatus(roomId: number, current: string) {
    const next = NEXT_STATUS[current] || "CLEAN";
    await fetch(`/api/admin/rooms/${roomId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    await loadOverview();
  }

  async function updateBooking(kind: "ROOM" | "EVENT" | "TABLE", id: number, status: string) {
    await fetch(`/api/admin/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, status }),
    });
    await loadOverview();
  }

  async function updateRequestStatus(id: number, status: string) {
    await fetch(`/api/admin/requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await loadOverview();
  }

  if (authenticated === false) {
    return (
      <div className="min-h-screen bg-[#fbf8f3]">
        <Navbar />
        <div className="mx-auto max-w-md px-4 py-20">
          <form
            onSubmit={handleLogin}
            className="rounded-3xl border border-[#d4a359]/40 bg-white p-8 shadow-xl"
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#b85d3b]">
              <ShieldCheck className="h-4 w-4" /> Staff &amp; Owner Access
            </div>
            <h1 className="font-serif-display mt-2 text-2xl font-bold text-[#0f2e24]">
              Exotika Command Center
            </h1>
            <p className="mt-1 text-xs text-[#545b56]">
              Demo password: <code className="rounded bg-[#f4efe6] px-1.5 py-0.5 font-mono">exotika-admin-2026</code>
            </p>
            <input
              type="password"
              placeholder="Enter staff password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
            />
            {authError && <p className="mt-2 text-xs text-red-600">{authError}</p>}
            <button
              type="submit"
              className="mt-4 w-full rounded-xl bg-[#0f2e24] py-3 text-sm font-bold text-[#fbf8f3] hover:bg-[#1b4335]"
            >
              Sign In to Operations Hub
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fbf8f3]">
      <Navbar />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#b85d3b]">
              Owner &amp; Staff Operations
            </span>
            <h1 className="font-serif-display text-3xl font-bold text-[#0f2e24]">
              Resort Exotika Command Center
            </h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={loadOverview}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-bold text-[#0f2e24]"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f2e24] px-3.5 py-2 text-xs font-bold text-white"
            >
              <LogOut className="h-3.5 w-3.5" /> Lock
            </button>
          </div>
        </div>

        {data && (
          <>
            {/* KPI Strip */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl bg-[#0f2e24] p-5 text-[#fbf8f3]">
                <div className="text-xs text-[#d4a359]">Live Occupancy</div>
                <div className="font-serif-display mt-1 text-3xl font-bold">
                  {data.kpis.occupiedRooms} / {data.kpis.totalRooms} ({data.kpis.occupancyPct}%)
                </div>
              </div>
              <div className="rounded-2xl border border-[#d4a359]/30 bg-white p-5">
                <div className="text-xs font-semibold text-[#545b56]">Active Garden Events</div>
                <div className="font-serif-display mt-1 text-3xl font-bold text-[#0f2e24]">
                  {data.kpis.upcomingEvents}
                </div>
              </div>
              <div className="rounded-2xl border border-[#d4a359]/30 bg-white p-5">
                <div className="text-xs font-semibold text-[#545b56]">Open Guest Requests</div>
                <div className="font-serif-display mt-1 text-3xl font-bold text-[#b85d3b]">
                  {data.kpis.openRequests}
                </div>
              </div>
              <div className="rounded-2xl border border-[#d4a359]/30 bg-white p-5">
                <div className="text-xs font-semibold text-[#545b56]">Pipeline Revenue</div>
                <div className="font-serif-display mt-1 text-3xl font-bold text-[#0f2e24]">
                  ₹{data.kpis.totalPipelineRevenue.toLocaleString("en-IN")}
                </div>
              </div>
            </div>

            {/* Section Tabs */}
            <div className="mt-8 flex flex-wrap gap-2">
              {[
                { id: "rooms", label: `50-Room Grid (${data.rooms.length})`, icon: BedDouble },
                { id: "bookings", label: `Room Stays (${data.roomBookings.length})`, icon: BedDouble },
                { id: "events", label: `Marriage Garden (${data.eventBookings.length})`, icon: Sparkles },
                { id: "tables", label: `Dining Tables (${data.tableReservations.length})`, icon: Utensils },
                { id: "requests", label: `Service Queue (${data.serviceRequests.length})`, icon: Bell },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id as typeof activeTab)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                    activeTab === id
                      ? "bg-[#0f2e24] text-white"
                      : "bg-white text-[#1a1d1a] border border-stone-200"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 text-[#d4a359]" /> {label}
                </button>
              ))}
            </div>

            {/* 50-Room Live Grid */}
            {activeTab === "rooms" && (
              <div className="mt-6 rounded-3xl border border-[#d4a359]/30 bg-white p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-[#545b56]">
                    Click any room card to cycle housekeeping/occupancy status.
                  </p>
                  <div className="flex gap-1.5">
                    {(["ALL", 1, 2, 3] as const).map((f) => (
                      <button
                        key={String(f)}
                        onClick={() => setFloorFilter(f)}
                        className={`rounded-lg px-3 py-1 text-xs font-bold ${
                          floorFilter === f ? "bg-[#0f2e24] text-white" : "bg-[#f4efe6] text-[#0f2e24]"
                        }`}
                      >
                        {f === "ALL" ? "All Floors" : `Floor ${f}`}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 lg:grid-cols-9">
                  {data.rooms
                    .filter((r) => floorFilter === "ALL" || r.floor === floorFilter)
                    .map((r) => (
                      <button
                        key={r.id}
                        onClick={() => cycleRoomStatus(r.id, r.status)}
                        className={`rounded-xl border p-2.5 text-left transition hover:scale-[1.02] ${
                          ROOM_STATUS_COLORS[r.status] || "bg-stone-50"
                        }`}
                      >
                        <div className="text-sm font-bold">{r.roomNumber}</div>
                        <div className="text-[10px] opacity-75">{r.category}</div>
                        <div className="mt-1 text-[10px] font-bold uppercase">{r.status}</div>
                      </button>
                    ))}
                </div>
              </div>
            )}

            {/* Room Bookings */}
            {activeTab === "bookings" && (
              <div className="mt-6 space-y-3">
                {data.roomBookings.map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-4"
                  >
                    <div>
                      <div className="text-xs font-bold text-[#b85d3b]">
                        {b.referenceCode} · {b.status}
                      </div>
                      <div className="font-bold text-[#0f2e24]">
                        {b.guestName} ({b.guestPhone})
                      </div>
                      <div className="text-xs text-[#545b56]">
                        {b.category} · Rooms: {b.rooms.map((r) => r.room.roomNumber).join(", ")} · ₹
                        {b.totalAmount.toLocaleString("en-IN")}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {b.status === "CONFIRMED" && (
                        <button
                          onClick={() => updateBooking("ROOM", b.id, "CHECKED_IN")}
                          className="rounded-lg bg-[#0f2e24] px-3 py-1.5 text-xs font-bold text-white"
                        >
                          Check In
                        </button>
                      )}
                      {b.status === "CHECKED_IN" && (
                        <button
                          onClick={() => updateBooking("ROOM", b.id, "CHECKED_OUT")}
                          className="rounded-lg bg-[#d4a359] px-3 py-1.5 text-xs font-bold text-[#0f2e24]"
                        >
                          Check Out
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Events */}
            {activeTab === "events" && (
              <div className="mt-6 space-y-3">
                {data.eventBookings.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-4"
                  >
                    <div>
                      <div className="text-xs font-bold text-[#b85d3b]">
                        {ev.referenceCode} · {ev.status} · {ev.layoutPreset}
                      </div>
                      <div className="font-bold text-[#0f2e24]">
                        {ev.eventType} — {ev.hostName} ({ev.hostPhone})
                      </div>
                      <div className="text-xs text-[#545b56]">
                        {new Date(ev.eventDate).toLocaleDateString("en-IN")} · {ev.guestCount} guests ·
                        Est. ₹{ev.estimatedTotal.toLocaleString("en-IN")}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {ev.status !== "CONFIRMED" && (
                        <button
                          onClick={() => updateBooking("EVENT", ev.id, "CONFIRMED")}
                          className="rounded-lg bg-[#0f2e24] px-3 py-1.5 text-xs font-bold text-white"
                        >
                          Confirm Event
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Tables */}
            {activeTab === "tables" && (
              <div className="mt-6 space-y-3">
                {data.tableReservations.map((t) => (
                  <div
                    key={t.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-4"
                  >
                    <div>
                      <div className="text-xs font-bold text-[#b85d3b]">
                        {t.referenceCode} · {t.table.tableCode} ({t.table.zone})
                      </div>
                      <div className="font-bold text-[#0f2e24]">{t.guestName}</div>
                      <div className="text-xs text-[#545b56]">
                        {t.timeSlot} · Party of {t.partySize} · Status: {t.status}
                      </div>
                    </div>
                    {t.status === "CONFIRMED" && (
                      <button
                        onClick={() => updateBooking("TABLE", t.id, "SEATED")}
                        className="rounded-lg bg-[#0f2e24] px-3 py-1.5 text-xs font-bold text-white"
                      >
                        Mark Seated
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Service Requests */}
            {activeTab === "requests" && (
              <div className="mt-6 space-y-3">
                {data.serviceRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-4"
                  >
                    <div>
                      <div className="text-xs font-bold text-[#b85d3b]">
                        {req.bookingRef} {req.roomNumber ? `· Room ${req.roomNumber}` : ""} ·{" "}
                        {req.requestType}
                      </div>
                      <div className="text-sm font-semibold text-[#0f2e24]">{req.details}</div>
                    </div>
                    <div className="flex gap-2">
                      {req.status === "OPEN" && (
                        <button
                          onClick={() => updateRequestStatus(req.id, "IN_PROGRESS")}
                          className="rounded-lg bg-[#d4a359] px-3 py-1.5 text-xs font-bold text-[#0f2e24]"
                        >
                          Start
                        </button>
                      )}
                      {req.status !== "DONE" && (
                        <button
                          onClick={() => updateRequestStatus(req.id, "DONE")}
                          className="rounded-lg bg-[#0f2e24] px-3 py-1.5 text-xs font-bold text-white"
                        >
                          Mark Done
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

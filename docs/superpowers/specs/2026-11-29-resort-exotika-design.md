# Resort Exotika — Full-Stack 3D Resort & Marriage Garden Platform Design

**Date:** 2026-11-29
**Status:** Draft (Pending Builder Check & User Approval)
**Target Repo:** `d:\ResortExotika`

---

## 1. Intent & Why

Resort Exotika (located near Allen Coaching Institute, Bundi Road, Kunadi, Kota, Rajasthan – 324008) operates both as a **45-room stay resort** (with an on-site restaurant and 24-hr fitness center) and a **Marriage & Events Garden**. Most local resort websites are static photo galleries with a generic "Call us" form.

This platform turns Resort Exotika into an **interactive 3D destination and unified booking/operations system**:
- **Guests & Event Hosts** can explore the property in 3D (switching between Day, Sunset, and Lit-Up Wedding Night), preview event layouts on the lawn, book rooms/tables/events in one flow, and track their booking & live stay requests with a reference code.
- **Owners & Staff** get a unified `/admin` command center to track all 45 rooms, housekeeping status, marriage garden events, restaurant tables, guest service requests, and revenue.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Memorable 3D Campus Explorer:** Interactive Three.js / React Three Fiber 3D scene of Resort Exotika with smooth camera flythroughs to 5 zones (Aerial Overview, Room Wings, Restaurant & Terrace, Marriage Garden, Fitness & Parking), a **Day / Sunset / Wedding Night** mood switcher, and an **Event Layout Switcher** (*Empty Lawn*, *Royal Mandap*, *Reception Stage*, *Corporate/Coaching Seminar*).
- **All-in-One Booking Engine:** Real database-backed booking flows for:
  1. **Room Stays** (Deluxe, Family, Balcony/Terrace; meal plans; Kota Junction/airport pickup & laundry add-ons).
  2. **Marriage & Events Garden** (Wedding, Reception, Engagement, Seminar; guest capacity; catering & decor tier; site-visit or date-hold).
  3. **Restaurant Table Reservations** (clickable indoor AC vs. garden terrace floor map + time slot).
- **Digital Booking Pass & Guest Tracker (`/track`):** Instant `EXO-XXXX` reference code, QR pass, `.ics` calendar download, WhatsApp summary link, plus live status tracking and stay-request submission (room service, housekeeping, laundry, cab).
- **Owner & Staff Command Center (`/admin`):** Protected by admin login; 45-room live grid (Clean / Occupied / Needs Cleaning / Maintenance), unified availability & event calendar, booking/lead pipeline, service request queue, and daily revenue/occupancy metrics.
- **Kota Concierge & Event Estimator:** Built-in distance/transfer guide (Kota Junction ~5 km, Allen Coaching hubs, Chambal River Front, Jal Mandir) and interactive wedding/room-block budget estimator.

### Non-Goals
- Real online payment gateway integration (Razorpay/Stripe live charges) in v1 — bookings record payment/deposit status (`Pending`, `Advance Paid`, `Settled`) and support WhatsApp/desk confirmation.
- Multi-property tenant management — tailored specifically to Resort Exotika, Kota.
- Uploading heavy external `.glb` architectural CAD files — 3D scenes will be cleanly built procedurally in Three.js / R3F with rich materials, lighting, and instanced foliage/furniture so the app runs fast with zero broken external asset links.

### Anti-Goals
- Slow, blocking 3D canvas that delays initial page paint or breaks on mobile (must use dynamic import with graceful 2D/touch fallback controls).
- Generic template look — visual identity should blend **Rajasthani heritage warmth** (sandstone, marigold, deep emerald, brass) with crisp modern hospitality UI.

---

## 3. Approaches Considered

1. **Approach A (Selected): Next.js (App Router, TypeScript) + React Three Fiber (Three.js) + Tailwind CSS + SQLite (Prisma)**
   - Unified full-stack codebase; SSR/SEO for public pages; dynamic client-only 3D canvas; Prisma + SQLite (`dev.db`) for zero-config local persistence and easy migration to Postgres.
2. **Approach B: Vite + Three.js SPA + Separate Express API**
   - Rejected: Dual servers/deployments and poor SEO for a hospitality business.
3. **Approach C: Next.js + 2.5D Isometric SVG/Canvas Map + SQLite**
   - Rejected: Sacrifices the real-time 3D flythrough, dynamic Day/Sunset/Wedding Night lighting, and "view from here" camera angles.

---

## 4. Architecture & Data Model

### Tech Stack
- **Framework:** Next.js 15+ (App Router, TypeScript)
- **Styling & UI:** Tailwind CSS v4 + Lucide icons + custom hospitality theme tokens (sandstone `#FBF8F3`, deep emerald `#0F2E24`, marigold/gold `#D4A359`, terracotta `#B85D3B`)
- **3D Engine:** `three`, `@react-three/fiber`, `@react-three/drei` (dynamically imported with `ssr: false`)
- **Database:** SQLite via Prisma ORM (`prisma/schema.prisma`, seeded with 45 rooms across 3 categories, 12 restaurant tables, sample events, and default admin credentials)
- **Auth:** Cookie-based signed session token (`ADMIN_SECRET` / `ADMIN_PASSWORD` env vars with sensible dev default) for `/admin` routes and admin APIs.

### Core Prisma Models
- `Room`: `id`, `roomNumber` (101–115, 201–215, 301–315 = 45 rooms), `floor`, `category` (`DELUXE` | `FAMILY` | `BALCONY`), `pricePerNight`, `status` (`CLEAN` | `OCCUPIED` | `DIRTY` | `MAINTENANCE`)
- `RoomBooking`: `id`, `referenceCode` (`EXO-XXXX`), `roomId`, `guestName`, `guestPhone`, `guestEmail`, `checkIn`, `checkOut`, `guestsCount`, `mealPlan`, `addOns` (JSON), `totalAmount`, `depositAmount`, `status` (`PENDING` | `CONFIRMED` | `CHECKED_IN` | `CHECKED_OUT` | `CANCELLED`), `createdAt`
- `EventBooking`: `id`, `referenceCode` (`EXO-EVT-XXXX`), `eventType` (`WEDDING` | `RECEPTION` | `ENGAGEMENT` | `SEMINAR` | `BIRTHDAY`), `layoutPreset` (`MANDAP` | `RECEPTION` | `SEMINAR`), `hostName`, `hostPhone`, `hostEmail`, `eventDate`, `guestCount`, `packageTier`, `roomsBlocked`, `estimatedTotal`, `depositPaid`, `isSiteVisit`, `status` (`INQUIRY` | `SITE_VISIT` | `DATE_HELD` | `CONFIRMED` | `COMPLETED` | `CANCELLED`), `notes`, `createdAt`
- `DiningTable`: `id`, `tableCode` (`IN-01`..`IN-06`, `GD-01`..`GD-06`), `zone` (`INDOOR_AC` | `GARDEN_TERRACE`), `seats`
- `TableReservation`: `id`, `referenceCode` (`EXO-TBL-XXXX`), `tableId`, `guestName`, `guestPhone`, `reservationDate`, `timeSlot`, `partySize`, `occasion`, `status` (`CONFIRMED` | `SEATED` | `COMPLETED` | `CANCELLED`), `createdAt`
- `ServiceRequest`: `id`, `bookingRef`, `roomNumber`, `requestType` (`ROOM_SERVICE` | `HOUSEKEEPING` | `LAUNDRY` | `CAB_TRANSFER` | `EVENT_NOTE`), `details`, `status` (`OPEN` | `IN_PROGRESS` | `DONE`), `createdAt`

---

## 5. Key Pages & Flows

1. **`/` — Flagship 3D Resort & Booking Experience:**
   - Full-bleed interactive 3D Resort Exotika campus with floating HUD:
     - **Zone Teleporter:** Overview · Room Wings · Restaurant · Marriage Garden · Gym & Arrival
     - **Mood Switcher:** Day · Sunset · Wedding Night (changes sky, sun/moon angle, shadows, and garden fairy/stage lights)
     - **Garden Layout Preview:** Empty Lawn · Royal Mandap · Reception Stage · Coaching/Corporate Seminar
   - **Below/Drawer Sections:** Quick Booking Bar, Room Showcase & Interactive Wing Picker, Marriage Garden & Estimator, Restaurant Interactive Floor Plan, Kota Concierge (Chambal River Front, Allen Coaching, Kota Junction distances + transfer booking), and Guest Reviews.
2. **`/book` (or integrated multi-tab Booking Drawer/Page):**
   - Unified booking tabs for **Room Stay**, **Marriage & Events Garden**, and **Restaurant Table**.
   - Submits to `/api/bookings/*`, prevents double-booking on overlapping dates/slots, and returns an **Instant Digital Pass** with `EXO-...` code, QR code SVG, `.ics` calendar download, and WhatsApp share button.
3. **`/track` — Guest Self-Service Tracker:**
   - Look up any booking by `referenceCode` + `phone` (with one-click demo fill for testing).
   - Displays live status timeline, room/table/event details, payment summary, and an interactive form to submit & track live **Service Requests** (room service, housekeeping, laundry, Kota Junction pickup).
4. **`/admin` — Staff & Owner Command Center:**
   - Login gate (with clear demo credentials hint in dev/local mode).
   - **KPI Strip:** Occupancy % (out of 45 rooms), Today's Check-ins/outs, Upcoming Garden Events, Open Service Requests, Total Confirmed Revenue.
   - **45-Room Live Board:** Filter by floor/category/status, one-click status toggle (`CLEAN` / `OCCUPIED` / `DIRTY` / `MAINTENANCE`).
   - **Unified Bookings & Events Pipeline:** Confirm, check-in, check-out, or update deposits on Room Bookings, Event Inquiries, and Table Reservations.
   - **Live Service Queue:** Mark guest requests `IN_PROGRESS` or `DONE`.

---

## 6. Decisions Made (Builder Defaults)
- **Hosting & Database:** Built for immediate local/serverful execution using SQLite (`prisma/dev.db`) with Prisma ORM, structured so `DATABASE_URL` can switch to hosted Postgres (e.g., Neon/Supabase) for Vercel deployment later.
- **Marriage Garden Exclusivity & Room Blocks:** 1 exclusive main Marriage Garden event per day; `DATE_HELD` and `CONFIRMED` statuses lock the date (while `INQUIRY` and `SITE_VISIT` do not). `EventBooking` tracks `roomsBlocked` as a requested block, and `RoomBooking` has an optional `eventBookingId` so staff or the booking engine can allocate specific rooms from the 45-room inventory to an event.
- **Category-First & Multi-Room Bookings:** Guests book by **room category** (`DELUXE`, `FAMILY`, `BALCONY`) and room quantity (or click a preferred wing/floor in the 3D explorer). A `RoomBooking` can cover 1 or more rooms via a `BookingRoom` allocation table, and staff can reassign room numbers at check-in in `/admin`.
- **3D Campus Layout:** An idealized Rajasthani-modern procedural 3D campus representing Resort Exotika's real zones (3-floor 45-room wing, restaurant & garden terrace, marriage lawn with switchable event layouts, 24-hr gym, and arrival court) — built with Three.js primitives, custom materials, and dynamic lighting so there are zero external asset dependencies or 404s.
- **Currency:** INR (`₹`) with realistic Kota 3-star resort pricing (e.g., Deluxe ₹2,800/night, Balcony ₹3,500/night, Family ₹4,200/night; Garden packages starting ₹85,000).
- **Database Seeding:** Automatic/scripted Prisma seed populates all 45 rooms, 12 dining tables, and realistic sample bookings/events/requests so `/admin` and `/track` feel alive immediately.

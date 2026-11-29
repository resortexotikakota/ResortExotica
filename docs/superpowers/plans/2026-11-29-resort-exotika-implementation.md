# Resort Exotika Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the complete Resort Exotika (Kota, Rajasthan) full-stack 3D website with interactive 3D campus & marriage garden explorer, unified room/event/table booking engine, live guest tracker (`/track`), and protected owner/staff operations dashboard (`/admin`).

**Architecture:** Single Next.js (App Router, TypeScript) application with Tailwind CSS, React Three Fiber (`three` + `@react-three/fiber` + `@react-three/drei`, dynamically imported with `ssr: false`), and Prisma + SQLite (`prisma/dev.db`) for zero-config persistence. Core booking conflict/allocation and auth logic lives in pure TypeScript modules under `src/lib/` tested with Vitest, consumed by Next.js Route Handlers under `src/app/api/`.

**Tech Stack:** Next.js (App Router, TypeScript), Tailwind CSS, Three.js / React Three Fiber / Drei, Lucide React, Prisma + SQLite, Vitest.

**Spec:** [2026-11-29-resort-exotika-design.md](file:///d:/ResortExotika/docs/superpowers/specs/2026-11-29-resort-exotika-design.md)

## Global Constraints
- 45 rooms seeded: `101–115` (Floor 1, `DELUXE`, ₹2,800/night), `201–215` (Floor 2, `BALCONY`, ₹3,500/night), `301–315` (Floor 3, `FAMILY`, ₹4,200/night).
- 12 dining tables seeded: `IN-01`..`IN-06` (`INDOOR_AC`) and `GD-01`..`GD-06` (`GARDEN_TERRACE`).
- 1 exclusive main Marriage Garden event per day; `DATE_HELD` and `CONFIRMED` lock the date (`INQUIRY` and `SITE_VISIT` do not).
- 3D canvas must load via `next/dynamic(..., { ssr: false })` with graceful fallback so SSR never crashes.
- Currency is INR (`₹`); branding reflects Resort Exotika, Bundi Road, Kunadi, Kota, Rajasthan – 324008.

## Review Focus
1. **Overlapping Room Dates:** Booking a room category when all rooms in that category are already booked for overlapping `[checkIn, checkOut)` dates must return `409 Conflict` with a clear message, not double-book.
2. **Marriage Garden Date Exclusivity:** Attempting to place a `DATE_HELD` or `CONFIRMED` event on a date that already has a `DATE_HELD` or `CONFIRMED` event must fail with `409 Conflict`, while `INQUIRY`/`SITE_VISIT` on that date is still allowed.
3. **Unauthorized Admin Access:** Calling `/api/admin/*` (except `/api/admin/auth`) without a valid signed admin session cookie must return `401 Unauthorized`.
4. **Invalid Booking Lookup in `/track`:** Querying `/api/track` with a mismatched `referenceCode` + `phone` must return `404 Not Found` without leaking other guests' data.
5. **Invalid Date Ranges:** `checkOut <= checkIn` or `guestsCount < 1` must return `400 Bad Request` before touching the database.

---

### Task 1: Project Scaffold, Theme & Prisma SQLite Schema + Seed

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `src/app/layout.tsx`, `src/app/globals.css`
- Create: `prisma/schema.prisma`, `prisma/seed.ts`, `src/lib/prisma.ts`

- [ ] **Step 1:** Initialize Next.js App Router TypeScript project with Tailwind CSS, install `three`, `@types/three`, `@react-three/fiber`, `@react-three/drei`, `lucide-react`, `prisma`, `@prisma/client`, and `vitest` (`tsx` for running seed).
- [ ] **Step 2:** Configure `prisma/schema.prisma` with models `Room`, `RoomBooking`, `BookingRoom`, `EventBooking`, `DiningTable`, `TableReservation`, and `ServiceRequest`.
- [ ] **Step 3:** Run `npx prisma db push` and create `prisma/seed.ts` (45 rooms, 12 dining tables, sample room bookings `EXO-1001` / `EXO-1002`, sample event `EXO-EVT-2026`, sample table reservation `EXO-TBL-301`, and sample service requests). Run `npx tsx prisma/seed.ts` and verify row counts.
- [ ] **Step 4:** Set up Rajasthani-modern hospitality theme tokens in `src/app/globals.css` (sandstone `#FBF8F3`, deep emerald `#0F2E24`, marigold gold `#D4A359`, terracotta `#B85D3B`) and Google Fonts (`Playfair Display` + `Plus Jakarta Sans`).
- [ ] **Step 5:** Commit scaffold and database schema.

### Task 2: Booking, Availability & Auth Core Logic + Tests

**Files:**
- Create: `src/lib/constants.ts`, `src/lib/booking.ts`, `src/lib/auth.ts`, `src/lib/ics.ts`
- Test: `src/lib/__tests__/booking.test.ts`

- [ ] **Step 1:** Write failing Vitest tests in `src/lib/__tests__/booking.test.ts` for:
  - `hasDateOverlap(startA, endA, startB, endB)` (touching checkout/checkin does NOT overlap; intersecting ranges DO overlap)
  - `calculateRoomTotal(category, nights, mealPlan, roomsCount, addOns)`
  - `calculateEventEstimate(packageTier, guestCount, roomsBlocked)`
  - `signAdminToken` / `verifyAdminToken`
  - `buildIcsContent(...)`
- [ ] **Step 2:** Run `npx vitest run` and verify tests fail.
- [ ] **Step 3:** Implement `src/lib/constants.ts`, `src/lib/booking.ts`, `src/lib/auth.ts`, and `src/lib/ics.ts`.
- [ ] **Step 4:** Run `npx vitest run` and verify all tests pass.
- [ ] **Step 5:** Commit core logic and tests.

### Task 3: Public & Admin API Routes

**Files:**
- Create: `src/app/api/availability/route.ts`
- Create: `src/app/api/bookings/rooms/route.ts`
- Create: `src/app/api/bookings/events/route.ts`
- Create: `src/app/api/bookings/tables/route.ts`
- Create: `src/app/api/track/route.ts`
- Create: `src/app/api/requests/route.ts`
- Create: `src/app/api/admin/auth/route.ts`
- Create: `src/app/api/admin/overview/route.ts`
- Create: `src/app/api/admin/rooms/[id]/route.ts`
- Create: `src/app/api/admin/bookings/[id]/route.ts`
- Create: `src/app/api/admin/requests/[id]/route.ts`

- [ ] **Step 1:** Implement public availability & booking APIs with strict validation (`400` on bad dates, `409` on room/garden/table conflicts, transactional room allocation via `BookingRoom`).
- [ ] **Step 2:** Implement `/api/track` (`GET` by `ref` + `phone`, `404` if not found) and `/api/requests` (`POST` new service request linked to a valid `bookingRef`).
- [ ] **Step 3:** Implement `/api/admin/auth` (`POST` login, `DELETE` logout, `GET` session check) and protected `/api/admin/*` endpoints (`401` if unauthenticated).
- [ ] **Step 4:** Verify TypeScript compilation (`npx tsc --noEmit`) and run Vitest.
- [ ] **Step 5:** Commit API routes.

### Task 4: Interactive 3D Resort & Marriage Garden Explorer

**Files:**
- Create: `src/components/three/ResortScene.tsx`
- Create: `src/components/three/ResortCanvas.tsx` (dynamic `ssr: false` wrapper + HUD controls)

- [ ] **Step 1:** Build procedural 3D Resort Exotika campus in `ResortScene.tsx`:
  - Main 3-floor Rajasthani-modern resort wing (101–315) with sandstone arches, warm lit windows, balconies, and clickable floor/category hotspots.
  - On-site Restaurant & Garden Terrace with clickable indoor/outdoor tables and warm pendant lighting.
  - Marriage & Events Garden lawn with **switchable 3D event presets**: `EMPTY`, `MANDAP` (marigold floral mandap + seating), `RECEPTION` (lit grand stage + round tables + dance floor), `SEMINAR` (podium + rows + LED screen).
  - 24-hr Fitness Center pavilion, Arrival Court with fountain, and palm/ashoka landscaping.
- [ ] **Step 2:** Add smooth camera flythroughs between 5 zones (`OVERVIEW`, `ROOMS`, `RESTAURANT`, `GARDEN`, `GYM`) and **Day / Sunset / Wedding Night** mood lighting (sky dome, directional sun/moon, ambient fill, and twinkling garden string lights in `NIGHT` mode).
- [ ] **Step 3:** Build `ResortCanvas.tsx` with floating HUD (Zone Teleporter, Mood Switcher, Garden Layout Switcher, selected zone/room info card with "Book This" CTA).
- [ ] **Step 4:** Verify `npx tsc --noEmit`.
- [ ] **Step 5:** Commit 3D Explorer components.

### Task 5: Flagship Home Page, Unified Booking Engine (`/book`) & Digital Pass

**Files:**
- Create: `src/components/Navbar.tsx`, `src/components/Footer.tsx`, `src/components/DigitalPassCard.tsx`, `src/components/KotaConcierge.tsx`, `src/components/GardenEstimator.tsx`
- Create: `src/app/page.tsx`
- Create: `src/app/book/page.tsx`

- [ ] **Step 1:** Create shared `Navbar.tsx` (links to Explore 3D, Book, Track Stay, Staff `/admin`) and `Footer.tsx` (Kunadi, Kota address, quick links).
- [ ] **Step 2:** Create `DigitalPassCard.tsx` (renders `EXO-...` pass with deterministic QR SVG, `.ics` calendar download button, WhatsApp confirmation/share link, and direct "Track Live Status" link).
- [ ] **Step 3:** Create `GardenEstimator.tsx` (interactive wedding/event calculator) and `KotaConcierge.tsx` (Kota Junction ~5 km, Allen Coaching, Chambal River Front, Jal Mandir distances + one-click cab transfer add-on).
- [ ] **Step 4:** Build `src/app/page.tsx` featuring the full-bleed 3D Explorer, Quick Booking Bar, Room Categories, Marriage Garden Showcase + Estimator, Interactive Restaurant Floor Plan, Kota Concierge, and Guest Reviews.
- [ ] **Step 5:** Build `src/app/book/page.tsx` with unified 3-tab booking engine (**Room Stay**, **Marriage & Events Garden**, **Restaurant Table**), live availability check, and instant `DigitalPassCard` output.
- [ ] **Step 6:** Commit frontend pages and components.

### Task 6: Guest Tracker (`/track`) & Owner/Staff Command Center (`/admin`)

**Files:**
- Create: `src/app/track/page.tsx`
- Create: `src/app/admin/page.tsx`

- [ ] **Step 1:** Build `src/app/track/page.tsx` with `referenceCode` + `phone` lookup (plus one-click demo fill buttons for seeded `EXO-1001` & `EXO-EVT-2026`), visual status timeline, payment/deposit summary, and live Service Request form (`ROOM_SERVICE`, `HOUSEKEEPING`, `LAUNDRY`, `CAB_TRANSFER`) with live status list.
- [ ] **Step 2:** Build `src/app/admin/page.tsx` with login gate (demo credentials shown cleanly for local evaluation), KPI strip, **45-Room Live Grid** (filterable + one-click status updates), **Bookings & Events Pipeline** (Rooms / Events / Tables tabs with status actions), and **Live Service Request Queue**.
- [ ] **Step 3:** Run full verification: `npx vitest run`, `npx tsc --noEmit`, `npm run build`, and start the dev server to smoke-test `/`, `/book`, `/track`, `/admin`, and API endpoints.
- [ ] **Step 4:** Commit final features and verification.

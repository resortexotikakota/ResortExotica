"use client";

import React, { useEffect, useState } from "react";
import { Star, MessageSquarePlus, CheckCircle2 } from "lucide-react";

interface ReviewItem {
  id: number;
  guestName: string;
  city: string;
  stayType: string;
  rating: number;
  comment: string;
  createdAt: string;
}

const STAY_TYPE_LABELS: Record<string, string> = {
  HOTEL_STAY: "Hotel Stay",
  MARRIAGE_EVENT: "Marriage Party",
  BANQUET: "Banquet Event",
};

export default function ReviewsSection() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [avgRating, setAvgRating] = useState(5.0);
  const [totalCount, setTotalCount] = useState(0);

  const [showForm, setShowForm] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [city, setCity] = useState("");
  const [stayType, setStayType] = useState("HOTEL_STAY");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function loadReviews() {
    try {
      const res = await fetch("/api/reviews");
      if (res.ok) {
        const data = await res.json();
        setReviews(data.reviews || []);
        setAvgRating(data.averageRating ?? 5.0);
        setTotalCount(data.totalCount ?? 0);
      }
    } catch {
      // ignore initial load error
    }
  }

  useEffect(() => {
    loadReviews();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestName, city, stayType, rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to post review");
      setGuestName("");
      setCity("");
      setComment("");
      setRating(5);
      setShowForm(false);
      setSubmitted(true);
      await loadReviews();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not submit review");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="reviews" className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#b85d3b]">
            Guest Reviews &amp; Ratings
          </span>
          <h2 className="font-serif-display mt-1 text-3xl font-bold text-[#0f2e24]">
            Warm Hospitality in the Heart of Kunadi
          </h2>
          <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-[#0f2e24]">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#0f2e24] px-3 py-1 text-xs font-bold text-[#d4a359]">
              <Star className="h-3.5 w-3.5 fill-current" /> {avgRating.toFixed(1)} / 5.0
            </span>
            <span className="text-xs text-[#545b56]">
              Based on {totalCount} verified guest {totalCount === 1 ? "review" : "reviews"}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowForm((s) => !s);
            setSubmitted(false);
          }}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-[#0f2e24] px-4 py-2.5 text-xs font-bold text-[#fbf8f3] shadow hover:bg-[#1b4335] sm:self-auto"
        >
          <MessageSquarePlus className="h-4 w-4 text-[#d4a359]" />
          {showForm ? "Close Form" : "Write a Review"}
        </button>
      </div>

      {submitted && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          Thank you! Your rating and review are now live on Resort Exotika.
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-3xl border border-[#d4a359]/40 bg-white p-6 shadow-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#545b56]">
                Your Rating
              </label>
              <div className="mt-1 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-0.5 transition hover:scale-110"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`h-6 w-6 ${
                        star <= rating ? "fill-[#d4a359] text-[#d4a359]" : "text-stone-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 min-w-[180px]">
              <label className="block text-xs font-bold uppercase text-[#545b56]">
                Visit Type
              </label>
              <select
                value={stayType}
                onChange={(e) => setStayType(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              >
                <option value="HOTEL_STAY">Hotel Stay</option>
                <option value="MARRIAGE_EVENT">Marriage Party</option>
                <option value="BANQUET">Banquet Event</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              placeholder="Your Name *"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              required
              className="rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="City (e.g. Kota, Jaipur)"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <textarea
            rows={3}
            placeholder="Share your experience with our rooms, marriage garden, or staff..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            required
            className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
          />

          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-[#d4a359] px-6 py-2.5 text-xs font-bold text-[#0f2e24] hover:bg-[#e3b56b] disabled:opacity-50"
          >
            {submitting ? "Submitting…" : "Post Review"}
          </button>
        </form>
      )}

      <div className="grid gap-6 md:grid-cols-3">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className="flex flex-col justify-between rounded-3xl border border-[#d4a359]/25 bg-white p-6 shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex gap-1 text-[#d4a359]">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${i <= rev.rating ? "fill-current" : "text-stone-200"}`}
                    />
                  ))}
                </div>
                <span className="rounded-full bg-[#f4efe6] px-2.5 py-0.5 text-[10px] font-bold text-[#0f2e24]">
                  {STAY_TYPE_LABELS[rev.stayType] || "Guest"}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#1a1d1a]">
                &ldquo;{rev.comment}&rdquo;
              </p>
            </div>
            <div className="mt-4 text-xs font-bold text-[#0f2e24]">
              {rev.guestName} · {rev.city}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

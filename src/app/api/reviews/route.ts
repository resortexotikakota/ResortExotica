import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const reviews = await prisma.guestReview.findMany({
      orderBy: { createdAt: "desc" },
      take: 30,
    });
    const totalCount = reviews.length;
    const averageRating =
      totalCount > 0
        ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / totalCount).toFixed(1))
        : 5.0;

    return NextResponse.json({ reviews, averageRating, totalCount });
  } catch (error) {
    console.error("Fetch reviews error:", error);
    return NextResponse.json({ error: "Failed to load reviews" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { guestName, city, stayType = "HOTEL_STAY", rating, comment } = await req.json();

    if (!guestName?.trim() || !comment?.trim()) {
      return NextResponse.json({ error: "Name and review comment are required" }, { status: 400 });
    }
    const numRating = Number(rating);
    if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      return NextResponse.json({ error: "Rating must be between 1 and 5 stars" }, { status: 400 });
    }

    const review = await prisma.guestReview.create({
      data: {
        guestName: guestName.trim(),
        city: city?.trim() || "Kota",
        stayType: ["HOTEL_STAY", "MARRIAGE_EVENT", "BANQUET"].includes(stayType)
          ? stayType
          : "HOTEL_STAY",
        rating: numRating,
        comment: comment.trim(),
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    console.error("Create review error:", error);
    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
  }
}

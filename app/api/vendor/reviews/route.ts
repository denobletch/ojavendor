
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

const responseSchema = z.object({
  reviewId: z.string().trim().min(1),
  response: z.string().trim().min(2).max(2000),
});

async function getAuthenticatedVendor() {
  const session = await getSession();

  if (!session) {
    return { vendorProfile: null, error: "UNAUTHENTICATED" as const };
  }

  if (session.role !== "vendor") {
    return { vendorProfile: null, error: "FORBIDDEN" as const };
  }

  const vendorProfile = await prisma.vendorProfile.findUnique({
    where: { userId: session.id },
    select: {
      id: true,
      businessName: true,
    },
  });

  if (!vendorProfile) {
    return { vendorProfile: null, error: "NOT_FOUND" as const };
  }

  return { vendorProfile, error: null };
}

// GET: Retrieve vendor reviews and rating statistics
export async function GET() {
  try {
    const { vendorProfile, error } = await getAuthenticatedVendor();

    if (error === "UNAUTHENTICATED") {
      return NextResponse.json(
        { message: "Please sign in." },
        { status: 401 }
      );
    }

    if (error === "FORBIDDEN") {
      return NextResponse.json(
        { message: "Vendor access required." },
        { status: 403 }
      );
    }

    if (!vendorProfile) {
      return NextResponse.json(
        { message: "Vendor profile not found." },
        { status: 404 }
      );
    }

    const [reviews, aggregate, ratingGroups] = await Promise.all([
      prisma.review.findMany({
        where: { vendorProfileId: vendorProfile.id },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          rating: true,
          comment: true,
          vendorResponse: true,
          vendorRespondedAt: true,
          createdAt: true,
          customer: {
            select: {
              fullName: true,
              profileImage: true,
            },
          },
          serviceRequest: {
            select: {
              serviceName: true,
            },
          },
        },
      }),

      prisma.review.aggregate({
        where: { vendorProfileId: vendorProfile.id },
        _avg: { rating: true },
        _count: { _all: true },
      }),

      prisma.review.groupBy({
        by: ["rating"],
        where: { vendorProfileId: vendorProfile.id },
        _count: { _all: true },
      }),
    ]);

    const ratingBreakdown = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };

    for (const group of ratingGroups) {
      if (group.rating >= 1 && group.rating <= 5) {
        ratingBreakdown[group.rating as 1 | 2 | 3 | 4 | 5] =
          group._count._all;
      }
    }

    return NextResponse.json({
      success: true,
      businessName: vendorProfile.businessName,
      stats: {
        totalReviews: aggregate._count._all,
        averageRating: aggregate._avg.rating
          ? Number(aggregate._avg.rating.toFixed(1))
          : 0,
        ratingBreakdown,
        unansweredReviews: reviews.filter(
          (review) => !review.vendorResponse
        ).length,
      },
      reviews,
    });
  } catch (error) {
    console.error("GET VENDOR REVIEWS ERROR:", error);

    return NextResponse.json(
      {
        message: "Unable to retrieve reviews.",
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

// PATCH: Publish a vendor response to a review
export async function PATCH(request: Request) {
  try {
    const { vendorProfile, error } = await getAuthenticatedVendor();

    if (error === "UNAUTHENTICATED") {
      return NextResponse.json(
        { message: "Please sign in." },
        { status: 401 }
      );
    }

    if (error === "FORBIDDEN") {
      return NextResponse.json(
        { message: "Vendor access required." },
        { status: 403 }
      );
    }

    if (!vendorProfile) {
      return NextResponse.json(
        { message: "Vendor profile not found." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const parsed = responseSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message:
            parsed.error.issues[0]?.message ?? "Invalid response.",
        },
        { status: 400 }
      );
    }

    const { reviewId, response } = parsed.data;

    const review = await prisma.review.findFirst({
      where: {
        id: reviewId,
        vendorProfileId: vendorProfile.id,
      },
      select: {
        id: true,
        vendorResponse: true,
      },
    });

    if (!review) {
      return NextResponse.json(
        { message: "Review not found." },
        { status: 404 }
      );
    }

    if (review.vendorResponse) {
      return NextResponse.json(
        { message: "You have already responded to this review." },
        { status: 409 }
      );
    }

    const update = await prisma.review.updateMany({
      where: {
        id: reviewId,
        vendorProfileId: vendorProfile.id,
        vendorResponse: null,
      },
      data: {
        vendorResponse: response,
        vendorRespondedAt: new Date(),
      },
    });

    if (update.count === 0) {
      return NextResponse.json(
        { message: "This review has already received a response." },
        { status: 409 }
      );
    }

    const updatedReview = await prisma.review.findUnique({
      where: { id: reviewId },
      select: {
        id: true,
        vendorResponse: true,
        vendorRespondedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Your response has been published.",
      review: updatedReview,
    });
  } catch (error) {
    console.error("VENDOR REVIEW RESPONSE ERROR:", error);

    return NextResponse.json(
      { message: "Unable to publish your response." },
      { status: 500 }
    );
  }
}

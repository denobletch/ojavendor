
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth/session";

export async function GET() {
  try {
    const { session, error } = await getAdminSession();

    if (error === "UNAUTHENTICATED") {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    if (error === "FORBIDDEN" || !session) {
      return NextResponse.json(
        { success: false, message: "Admin access required." },
        { status: 403 }
      );
    }

    const [
      vendors,
      totalVendors,
      activeVendors,
      verificationCounts,
    ] = await Promise.all([
      // Return vendors across ALL verification statuses.
      prisma.vendorProfile.findMany({
        select: {
          id: true,
          businessName: true,
          businessType: true,
          yearsInBusiness: true,
          businessDescription: true,
          location: true,
          services: true,
          verificationStatus: true,
          verificationNote: true,
          createdAt: true,
          updatedAt: true,

          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              phone: true,
              status: true,
            },
          },

          documents: {
            select: {
              id: true,
              documentType: true,
              fileName: true,
              reviewStatus: true,
              reviewNote: true,
              fileSize: true,
              createdAt: true,
            },
            orderBy: {
              createdAt: "desc",
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      }),

      prisma.vendorProfile.count(),

      prisma.vendorProfile.count({
        where: {
          user: {
            status: "ACTIVE",
          },
        },
      }),

      prisma.vendorProfile.groupBy({
        by: ["verificationStatus"],
        _count: {
          _all: true,
        },
      }),
    ]);

    const counts = {
      PENDING: 0,
      APPROVED: 0,
      REJECTED: 0,
      NOT_SUBMITTED: 0,
    };

    for (const item of verificationCounts) {
      counts[item.verificationStatus] = item._count._all;
    }

    return NextResponse.json({
      success: true,
      count: vendors.length,
      stats: {
        totalVendors,
        activeVendors,
        pendingReviews: counts.PENDING,
        approvedVendors: counts.APPROVED,
        rejectedVendors: counts.REJECTED,
        notSubmitted: counts.NOT_SUBMITTED,
      },
      vendors,
    });
  } catch (error) {
    console.error("Admin vendor listing error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve vendors.",
      },
      { status: 500 }
    );
  }
}

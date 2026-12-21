
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth/session";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(
  request: Request,
  { params }: RouteContext
) {
  try {
    // 1. Verify admin authentication
    const { error } = await getAdminSession();

    if (error === "UNAUTHENTICATED") {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    if (error === "FORBIDDEN") {
      return NextResponse.json(
        { success: false, message: "Admin access required." },
        { status: 403 }
      );
    }

    // 2. Get vendor ID
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Vendor ID is required." },
        { status: 400 }
      );
    }

    // 3. Retrieve vendor details
    const vendor = await prisma.vendorProfile.findUnique({
      where: { id },

      select: {
        id: true,
        businessName: true,
        businessType: true,
        yearsInBusiness: true,
        businessDescription: true,

        services: true,
        serviceModes: true,
        location: true,

        startingPrice: true,
        availability: true,
        customerPolicy: true,

        verificationStatus: true,
        verificationNote: true,
        verificationReviewedAt: true,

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

        verificationReviewedBy: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },

        documents: {
          select: {
            id: true,
            documentType: true,
            fileName: true,
            resourceType: true,
            format: true,
            fileSize: true,
            reviewStatus: true,
            reviewNote: true,
            reviewedAt: true,
            createdAt: true,

            reviewedBy: {
              select: {
                id: true,
                fullName: true,
              },
            },
          },

          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    // 4. Check whether vendor exists
    if (!vendor) {
      return NextResponse.json(
        { success: false, message: "Vendor not found." },
        { status: 404 }
      );
    }

    // 5. Return vendor details
    return NextResponse.json({
      success: true,
      vendor,
    });
  } catch (error) {
    console.error("Admin vendor details error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve vendor details.",
      },
      { status: 500 }
    );
  }
}

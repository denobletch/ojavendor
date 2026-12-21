
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth/session";

export async function GET() {
  try {
    const { session, error } = await getAdminSession();

    if (error || !session) {
      return NextResponse.json(
        { success: false, message: "Admin access required." },
        { status: 403 }
      );
    }

    const vendors = await prisma.vendorProfile.findMany({
      select: {
        id: true,
        businessName: true,
        verificationStatus: true,
        user: {
          select: {
            status: true,
          },
        },
        serviceListings: {
          select: {
            id: true,
            name: true,
            status: true,
            category: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const report = vendors.map((vendor) => ({
      id: vendor.id,
      businessName: vendor.businessName,
      verificationStatus: vendor.verificationStatus,
      accountStatus: vendor.user.status,
      services: vendor.serviceListings,
      checks: {
        approved: vendor.verificationStatus === "APPROVED",
        accountActive: vendor.user.status === "ACTIVE",
        hasActiveService: vendor.serviceListings.some(
          (service) => service.status === "ACTIVE"
        ),
      },
      visibleInMarketplace:
        vendor.verificationStatus === "APPROVED" &&
        vendor.user.status === "ACTIVE" &&
        vendor.serviceListings.some(
          (service) => service.status === "ACTIVE"
        ),
    }));

    return NextResponse.json({
      success: true,
      vendors: report,
    });
  } catch (error) {
    console.error("Marketplace diagnostic error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to inspect marketplace records.",
      },
      { status: 500 }
    );
  }
}

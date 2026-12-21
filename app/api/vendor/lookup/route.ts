
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const businessName = searchParams
      .get("businessName")
      ?.trim();

    if (!businessName) {
      return NextResponse.json(
        {
          success: false,
          message: "Business name is required.",
        },
        { status: 400 }
      );
    }

    const vendors = await prisma.vendorProfile.findMany({
      where: {
        businessName: {
          equals: businessName,
          mode: "insensitive",
        },
        verificationStatus: "APPROVED",
        user: {
          status: "ACTIVE",
        },
      },
      select: {
        id: true,
        businessName: true,
        location: true,
      },
      take: 2,
    });

    if (vendors.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This business is not available as an approved vendor.",
        },
        { status: 404 }
      );
    }

    if (vendors.length > 1) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Multiple businesses have this name. Please contact support.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      vendor: vendors[0],
    });
  } catch (error) {
    console.error("Vendor lookup error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to find this business.",
      },
      { status: 500 }
    );
  }
}

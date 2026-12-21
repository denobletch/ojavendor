
import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Please log in to continue." },
        { status: 401 }
      );
    }

    if (session.role !== "customer") {
      return NextResponse.json(
        { success: false, message: "Only customers can access saved businesses." },
        { status: 403 }
      );
    }

    const savedRecords = await prisma.savedBusiness.findMany({
      where: {
        customerId: session.id,
        vendorProfile: {
          verificationStatus: "APPROVED",
          user: {
            status: "ACTIVE",
          },
          serviceListings: {
            some: {
              status: "ACTIVE",
            },
          },
        },
      },
      include: {
        vendorProfile: {
          select: {
            id: true,
            businessName: true,
            businessType: true,
            businessDescription: true,
            location: true,
            user: {
              select: {
                fullName: true,
              },
            },
            serviceListings: {
              where: {
                status: "ACTIVE",
              },
              select: {
                id: true,
                name: true,
                category: true,
                description: true,
                pricingModel: true,
                price: true,
                serviceArea: true,
                availability: true,
                imageUrls: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const businesses = savedRecords.map((record) => {
      const vendor = record.vendorProfile;
      const services = vendor.serviceListings;

      const categories = Array.from(
        new Set(services.map((service) => service.category))
      );

      return {
        id: vendor.id,
        name: vendor.businessName || vendor.user.fullName,
        businessType: vendor.businessType,
        category: categories.join(" · ") || "General Services",
        categories,
        description:
          vendor.businessDescription || "No business description available.",
        location: vendor.location || "Location not specified",
        image: services
          .flatMap((service) => service.imageUrls)
          .find((image) => Boolean(image)) || "",
        serviceCount: services.length,
        serviceNames: services.map((service) => service.name),
        services,
        savedAt: record.createdAt,
      };
    });

    return NextResponse.json({
      success: true,
      businesses,
    });
  } catch (error) {
    console.error("GET SAVED BUSINESSES ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load saved businesses." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Please log in to continue." },
        { status: 401 }
      );
    }

    if (session.role !== "customer") {
      return NextResponse.json(
        { success: false, message: "Only customers can save businesses." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const vendorProfileId = body.vendorProfileId;

    if (
      typeof vendorProfileId !== "string" ||
      !vendorProfileId.trim()
    ) {
      return NextResponse.json(
        { success: false, message: "A valid business ID is required." },
        { status: 400 }
      );
    }

    const vendor = await prisma.vendorProfile.findFirst({
      where: {
        id: vendorProfileId,
        verificationStatus: "APPROVED",
        user: {
          status: "ACTIVE",
        },
        serviceListings: {
          some: {
            status: "ACTIVE",
          },
        },
      },
      select: {
        id: true,
      },
    });

    if (!vendor) {
      return NextResponse.json(
        { success: false, message: "This business is unavailable." },
        { status: 404 }
      );
    }

    const savedBusiness = await prisma.savedBusiness.upsert({
      where: {
        customerId_vendorProfileId: {
          customerId: session.id,
          vendorProfileId: vendor.id,
        },
      },
      update: {},
      create: {
        customerId: session.id,
        vendorProfileId: vendor.id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Business saved successfully.",
      savedBusiness,
    });
  } catch (error) {
    console.error("SAVE BUSINESS ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Unable to save this business." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Please log in to continue." },
        { status: 401 }
      );
    }

    if (session.role !== "customer") {
      return NextResponse.json(
        { success: false, message: "Only customers can remove saved businesses." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const vendorProfileId = body.vendorProfileId;

    if (
      typeof vendorProfileId !== "string" ||
      !vendorProfileId.trim()
    ) {
      return NextResponse.json(
        { success: false, message: "A valid business ID is required." },
        { status: 400 }
      );
    }

    await prisma.savedBusiness.deleteMany({
      where: {
        customerId: session.id,
        vendorProfileId,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Business removed from saved businesses.",
    });
  } catch (error) {
    console.error("REMOVE SAVED BUSINESS ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Unable to remove this business." },
      { status: 500 }
    );
  }
}

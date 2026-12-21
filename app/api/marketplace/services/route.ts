
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const vendors = await prisma.vendorProfile.findMany({
      where: {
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
        businessName: true,
        businessType: true,
        businessDescription: true,
        location: true,
        serviceListings: {
          where: {
            status: "ACTIVE",
          },
          orderBy: {
            createdAt: "desc",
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
            additionalInfo: true,
            imageUrls: true,
            status: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const businesses = vendors.map((vendor) => {
      const categories = Array.from(
        new Set(
          vendor.serviceListings.map((service) => service.category)
        )
      );

      const images = vendor.serviceListings.flatMap(
        (service) => service.imageUrls
      );

      return {
        id: vendor.id,
        name: vendor.businessName || "Business",
        businessDescription: vendor.businessDescription,
        businessType: vendor.businessType,
        categories,
        category: categories.join(" · "),
        description:
          vendor.businessDescription ||
          vendor.serviceListings[0]?.description ||
          "Explore the services offered by this business.",
        location: vendor.location || "Location not specified",
        image: images[0] || "",
        serviceCount: vendor.serviceListings.length,
        serviceNames: vendor.serviceListings.map(
          (service) => service.name
        ),
        services: vendor.serviceListings.map((service) => ({
          id: service.id,
          name: service.name,
          category: service.category,
          description: service.description,
          pricingModel: service.pricingModel,
          price: service.price?.toString() ?? null,
          serviceArea: service.serviceArea,
          availability: service.availability,
          additionalInfo: service.additionalInfo,
          imageUrls: service.imageUrls,
          status: service.status,
        })),
      };
    });

    return NextResponse.json({
      success: true,
      businesses,
    });
  } catch (error) {
    console.error("Marketplace services error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load marketplace services.",
      },
      { status: 500 }
    );
  }
}

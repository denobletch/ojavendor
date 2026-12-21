import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getVendorSession } from "@/app/lib/auth/session";

export async function GET() {
  try {
    const { session, error } = await getVendorSession();

    if (error === "UNAUTHENTICATED" || !session) {
      return NextResponse.json(
        { message: "Please log in to continue." },
        { status: 401 }
      );
    }

    if (error === "FORBIDDEN") {
      return NextResponse.json(
        { message: "You are not authorized to access this resource." },
        { status: 403 }
      );
    }

    const profile = await prisma.vendorProfile.findUnique({
      where: { userId: session.id },
      select: {
        id: true,
        businessName: true,
        businessDescription: true,
        businessType: true,
        yearsInBusiness: true,
        location: true,
        services: true,
        serviceModes: true,
        startingPrice: true,
        publicPhone: true,
        businessEmail: true,
        website: true,
        serviceAreas: true,
        verificationStatus: true,
        acceptingNewRequests: true,
        user: {
          select: {
            fullName: true,
          },
        },
      },
    });

    if (!profile) {
      return NextResponse.json({
        message: "Vendor overview retrieved successfully.",
        overview: {
          businessName: null,
          ownerName: "",
          verificationStatus: "NOT_SUBMITTED",
          acceptingNewRequests: true,
          profileStrength: 0,
          openEnquiries: 0,
          activeServices: 0,
          recentEnquiries: [],
          newRequests: 0,
          recentRequests: [],
        },
      });
    }

    const [
      openEnquiries,
      activeServices,
      recentEnquiries,
      newRequests,
      recentRequests,
    ] = await Promise.all([
      prisma.enquiry.count({
        where: {
          vendorProfileId: profile.id,
          status: "OPEN",
        },
      }),

      prisma.service.count({
        where: {
          vendorProfileId: profile.id,
          status: "ACTIVE",
        },
      }),

      prisma.enquiry.findMany({
        where: {
          vendorProfileId: profile.id,
          status: "OPEN",
        },
        orderBy: {
          updatedAt: "desc",
        },
        take: 5,
        select: {
          id: true,
          serviceName: true,
          createdAt: true,
          updatedAt: true,
          customer: {
            select: {
              fullName: true,
            },
          },
        },
      }),

      prisma.serviceRequest.count({
        where: {
          vendorProfileId: profile.id,
          status: "NEW",
        },
      }),

      prisma.serviceRequest.findMany({
        where: {
          vendorProfileId: profile.id,
          status: "NEW",
        },
        orderBy: {
          createdAt: "desc",
        },
        take: 5,
        select: {
          id: true,
          serviceName: true,
          status: true,
          createdAt: true,
          customer: {
            select: {
              id: true,
              fullName: true,
            },
          },
        },
      }),
    ]);

    const profileFields = [
      profile.businessName,
      profile.businessDescription,
      profile.businessType,
      profile.yearsInBusiness,
      profile.location,
      profile.services.length > 0,
      profile.serviceModes.length > 0,
      profile.startingPrice,
      profile.publicPhone,
      profile.businessEmail,
      profile.website,
      profile.serviceAreas.length > 0,
    ];

    const completedFields = profileFields.filter(Boolean).length;

    const profileStrength = Math.round(
      (completedFields / profileFields.length) * 100
    );

    return NextResponse.json({
      message: "Vendor overview retrieved successfully.",
      overview: {
        businessName: profile.businessName,
        ownerName: profile.user.fullName,
        verificationStatus: profile.verificationStatus,
        acceptingNewRequests: profile.acceptingNewRequests,
        profileStrength,
        openEnquiries,
        activeServices,
        recentEnquiries,
        newRequests,
        recentRequests,
      },
    });
  } catch (error) {
    console.error("GET VENDOR OVERVIEW ERROR:", error);

    return NextResponse.json(
      { message: "Unable to retrieve dashboard overview." },
      { status: 500 }
    );
  }
}
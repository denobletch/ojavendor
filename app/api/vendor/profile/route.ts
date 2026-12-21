
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getVendorSession } from "@/app/lib/auth/session";

const profileSchema = z.object({
  businessName: z.string().trim().min(2).optional(),
  businessType: z.string().trim().optional().nullable(),
  yearsInBusiness: z.string().trim().optional().nullable(),
  businessDescription: z.string().trim().optional().nullable(),

  services: z.array(z.string().trim().min(1)).optional(),
  serviceModes: z.array(z.string().trim().min(1)).optional(),
  location: z.string().trim().optional().nullable(),

  startingPrice: z.string().trim().optional().nullable(),
  availability: z.string().trim().optional().nullable(),
  customerPolicy: z.string().trim().optional().nullable(),

  // Contact information
  publicPhone: z.string().trim().optional().nullable(),
  businessEmail: z.string().trim().email().optional().nullable().or(z.literal("")),
  website: z.string().trim().optional().nullable(),
  showPhoneNumber: z.boolean().optional(),

  // Service coverage
  serviceAreas: z.array(z.string().trim().min(1)).optional(),
  maxTravelDistance: z.string().trim().optional().nullable(),

  // Availability settings
  acceptingNewRequests: z.boolean().optional(),
  businessHours: z.string().trim().optional().nullable(),
  emergencyAvailability: z.string().trim().optional().nullable(),

  // Customer policies
  callOutPolicy: z.string().trim().optional().nullable(),
  cancellationPolicy: z.string().trim().optional().nullable(),
  paymentTerms: z.string().trim().optional().nullable(),
});

// GET: Retrieve authenticated vendor profile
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
      where: {
        userId: session.id,
      },
      include: {
        documents: {
          orderBy: {
            createdAt: "desc",
          },
        },
        serviceListings: {
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    return NextResponse.json({
      message: "Vendor profile retrieved successfully.",
      profile,
    });
  } catch (error) {
    console.error("GET VENDOR PROFILE ERROR:", error);

    return NextResponse.json(
      { message: "Unable to retrieve vendor profile." },
      { status: 500 }
    );
  }
}

// PATCH: Create or update authenticated vendor profile
export async function PATCH(request: NextRequest) {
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

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const validation = profileSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          message: "Invalid profile information.",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const data = validation.data;

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { message: "No profile information was provided." },
        { status: 400 }
      );
    }

    const profile = await prisma.vendorProfile.upsert({
      where: {
        userId: session.id,
      },

      create: {
        user: {
          connect: {
            id: session.id,
          },
        },
        businessName: data.businessName ?? "",
        businessType: data.businessType ?? null,
        yearsInBusiness: data.yearsInBusiness ?? null,
        businessDescription: data.businessDescription ?? null,
        services: data.services ?? [],
        serviceModes: data.serviceModes ?? [],
        location: data.location ?? null,
        startingPrice: data.startingPrice ?? null,
        availability: data.availability ?? null,
        customerPolicy: data.customerPolicy ?? null,

        publicPhone: data.publicPhone ?? null,
        businessEmail: data.businessEmail || null,
        website: data.website ?? null,
        showPhoneNumber: data.showPhoneNumber ?? false,

        serviceAreas: data.serviceAreas ?? [],
        maxTravelDistance: data.maxTravelDistance ?? null,

        acceptingNewRequests: data.acceptingNewRequests ?? true,
        businessHours: data.businessHours ?? null,
        emergencyAvailability: data.emergencyAvailability ?? null,

        callOutPolicy: data.callOutPolicy ?? null,
        cancellationPolicy: data.cancellationPolicy ?? null,
        paymentTerms: data.paymentTerms ?? null,
      },

      update: data,

      include: {
        documents: true,
        serviceListings: true,
      },
    });

    return NextResponse.json({
      message: "Vendor profile saved successfully.",
      profile,
    });
  } catch (error) {
    console.error("SAVE VENDOR PROFILE ERROR:", error);

    return NextResponse.json(
      { message: "Unable to save vendor profile." },
      { status: 500 }
    );
  }
}


import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

// Validate the data required to start an enquiry.
const createEnquirySchema = z.object({
  vendorProfileId: z.string().trim().min(1, "Vendor ID is required."),
  serviceName: z.string().trim().min(1).max(150).optional(),
});

// GET /api/enquiries
// Retrieve conversations belonging to the authenticated customer or vendor.
export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Please sign in." },
        { status: 401 }
      );
    }

    if (session.role !== "customer" && session.role !== "vendor") {
      return NextResponse.json(
        { success: false, message: "Customer or vendor access required." },
        { status: 403 }
      );
    }

    let enquiries;

    if (session.role === "customer") {
      enquiries = await prisma.enquiry.findMany({
        where: {
          customerId: session.id,
        },
        include: {
          vendorProfile: {
            select: {
              id: true,
              businessName: true,
              location: true,
              user: {
                select: {
                  fullName: true,
                },
              },
            },
          },
          messages: {
            orderBy: {
              createdAt: "asc",
            },
            select: {
              id: true,
              senderId: true,
              type: true,
              content: true,
              mediaUrl: true,
              duration: true,
              moderationStatus: true,
              createdAt: true,
            },
          },
        },
        orderBy: {
          updatedAt: "desc",
        },
      });
    } else {
      enquiries = await prisma.enquiry.findMany({
        where: {
          vendorProfile: {
            userId: session.id,
          },
        },
        include: {
          customer: {
            select: {
              id: true,
              fullName: true,
            },
          },
          vendorProfile: {
            select: {
              id: true,
              businessName: true,
              location: true,
            },
          },
          messages: {
            orderBy: {
              createdAt: "asc",
            },
            select: {
              id: true,
              senderId: true,
              type: true,
              content: true,
              mediaUrl: true,
              duration: true,
              moderationStatus: true,
              createdAt: true,
            },
          },
        },
        orderBy: {
          updatedAt: "desc",
        },
      });
    }

    return NextResponse.json({
  success: true,
  currentUserId: session.id,
  enquiries,
});

  } catch (error) {
    console.error("Enquiries retrieval error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve enquiries.",
      },
      { status: 500 }
    );
  }
}

// POST /api/enquiries
// Create a conversation or return the existing customer-vendor conversation.
export async function POST(request: Request) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Please sign in to contact a vendor." },
        { status: 401 }
      );
    }

    if (session.role !== "customer") {
      return NextResponse.json(
        { success: false, message: "Only customers can start enquiries." },
        { status: 403 }
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid request body." },
        { status: 400 }
      );
    }

    const validation = createEnquirySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid enquiry information.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { vendorProfileId, serviceName } = validation.data;

    // Confirm that the customer has a customer profile.
    const customerProfile = await prisma.customerProfile.findUnique({
      where: {
        userId: session.id,
      },
      select: {
        id: true,
      },
    });

    if (!customerProfile) {
      return NextResponse.json(
        {
          success: false,
          message: "Customer profile not found.",
        },
        { status: 404 }
      );
    }

    // Find the actual vendor database record.
    const vendorProfile = await prisma.vendorProfile.findUnique({
      where: {
        id: vendorProfileId,
      },
      select: {
        id: true,
        businessName: true,
        verificationStatus: true,
        user: {
          select: {
            status: true,
          },
        },
      },
    });

    if (!vendorProfile) {
      return NextResponse.json(
        {
          success: false,
          message: "Vendor not found.",
        },
        { status: 404 }
      );
    }

    if (
      vendorProfile.verificationStatus !== "APPROVED" ||
      vendorProfile.user.status !== "ACTIVE"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "This vendor is not currently available for enquiries.",
        },
        { status: 403 }
      );
    }

    // A customer cannot start an enquiry with their own vendor profile.
    const ownVendorProfile = await prisma.vendorProfile.findUnique({
      where: {
        userId: session.id,
      },
      select: {
        id: true,
      },
    });

    if (ownVendorProfile?.id === vendorProfile.id) {
      return NextResponse.json(
        {
          success: false,
          message: "You cannot contact your own business.",
        },
        { status: 400 }
      );
    }

    // Return the existing conversation if one already exists.
    const existingEnquiry = await prisma.enquiry.findUnique({
      where: {
        customerId_vendorProfileId: {
          customerId: session.id,
          vendorProfileId: vendorProfile.id,
        },
      },
      include: {
        vendorProfile: {
          select: {
            id: true,
            businessName: true,
            location: true,
          },
        },
        messages: {
          orderBy: {
            createdAt: "asc",
          },
          select: {
            id: true,
            senderId: true,
            type: true,
            content: true,
            mediaUrl: true,
            duration: true,
            moderationStatus: true,
            createdAt: true,
          },
        },
      },
    });

    if (existingEnquiry) {
      // Reopen a closed conversation when the customer contacts the vendor again.
      const enquiry =
        existingEnquiry.status === "CLOSED"
          ? await prisma.enquiry.update({
              where: {
                id: existingEnquiry.id,
              },
              data: {
                status: "OPEN",
                ...(serviceName
                  ? { serviceName }
                  : {}),
              },
              include: {
                vendorProfile: {
                  select: {
                    id: true,
                    businessName: true,
                    location: true,
                  },
                },
                messages: {
                  orderBy: {
                    createdAt: "asc",
                  },
                  select: {
                    id: true,
                    senderId: true,
                    type: true,
                    content: true,
                    mediaUrl: true,
                    duration: true,
                    moderationStatus: true,
                    createdAt: true,
                  },
                },
              },
            })
          : existingEnquiry;

      return NextResponse.json({
        success: true,
        message: "Existing enquiry retrieved successfully.",
        enquiry,
        existing: true,
      });
    }

    // Create a new conversation.
    const enquiry = await prisma.enquiry.create({
      data: {
        customerId: session.id,
        vendorProfileId: vendorProfile.id,
        serviceName: serviceName ?? null,
        status: "OPEN",
      },
      include: {
        vendorProfile: {
          select: {
            id: true,
            businessName: true,
            location: true,
          },
        },
        messages: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Enquiry created successfully.",
        enquiry,
        existing: false,
      },
      { status: 201 }
    );
  } catch (error) {
    // Handle simultaneous requests for the same customer-vendor pair.
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    ) {
      try {
        const session = await getSession();

        if (session?.role === "customer") {
          const body = createEnquirySchema.safeParse(
            await request.clone().json()
          );

          if (body.success) {
            const enquiry = await prisma.enquiry.findUnique({
              where: {
                customerId_vendorProfileId: {
                  customerId: session.id,
                  vendorProfileId: body.data.vendorProfileId,
                },
              },
            });

            if (enquiry) {
              return NextResponse.json({
                success: true,
                message: "Existing enquiry retrieved successfully.",
                enquiry,
                existing: true,
              });
            }
          }
        }
      } catch (recoveryError) {
        console.error("Enquiry creation recovery error:", recoveryError);
      }
    }

    console.error("Enquiry creation error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create enquiry. Please try again.",
      },
      { status: 500 }
    );
  }
}

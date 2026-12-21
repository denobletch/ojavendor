
import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

const updateEnquirySchema = z.object({
  status: z.enum(["OPEN", "CLOSED"]),
});

// GET /api/enquiries/[id]
// Retrieve one conversation and its messages.
export async function GET(
  _request: Request,
  { params }: RouteContext
) {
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

    const { id } = await params;

    if (!id?.trim()) {
      return NextResponse.json(
        { success: false, message: "Enquiry ID is required." },
        { status: 400 }
      );
    }

    const enquiry = await prisma.enquiry.findFirst({
      where: {
        id,
        ...(session.role === "customer"
          ? { customerId: session.id }
          : {
              vendorProfile: {
                userId: session.id,
              },
            }),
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
            user: {
              select: {
                id: true,
                fullName: true,
              },
            },
          },
        },
        messages: {
          where: {
            moderationStatus: "APPROVED",
          },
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

    if (!enquiry) {
      return NextResponse.json(
        { success: false, message: "Enquiry not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
  success: true,
  currentUserId: session.id,
  enquiry,
});
  } catch (error) {
    console.error("Individual enquiry retrieval error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve this enquiry.",
      },
      { status: 500 }
    );
  }
}

// PATCH /api/enquiries/[id]
// Update the conversation status.
export async function PATCH(
  request: Request,
  { params }: RouteContext
) {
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

    const { id } = await params;

    if (!id?.trim()) {
      return NextResponse.json(
        { success: false, message: "Enquiry ID is required." },
        { status: 400 }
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

    const validation = updateEnquirySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Select a valid enquiry status.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    // Verify that the authenticated user participates in this enquiry.
    const existingEnquiry = await prisma.enquiry.findFirst({
      where: {
        id,
        ...(session.role === "customer"
          ? { customerId: session.id }
          : {
              vendorProfile: {
                userId: session.id,
              },
            }),
      },
      select: {
        id: true,
        status: true,
      },
    });

    if (!existingEnquiry) {
      return NextResponse.json(
        { success: false, message: "Enquiry not found." },
        { status: 404 }
      );
    }

    const updatedEnquiry = await prisma.enquiry.update({
      where: {
        id: existingEnquiry.id,
      },
      data: {
        status: validation.data.status,
      },
      select: {
        id: true,
        status: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Enquiry ${validation.data.status.toLowerCase()} successfully.`,
      enquiry: updatedEnquiry,
    });
  } catch (error) {
    console.error("Enquiry status update error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update enquiry status.",
      },
      { status: 500 }
    );
  }
}

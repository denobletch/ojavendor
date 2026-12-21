
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    requestId: string;
  }>;
};

// GET: Retrieve one service request belonging to the signed-in customer.
export async function GET(
  _request: Request,
  { params }: RouteContext
) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: "Please sign in.",
        },
        { status: 401 }
      );
    }

    if (session.role !== "customer") {
      return NextResponse.json(
        {
          success: false,
          message: "Customer access required.",
        },
        { status: 403 }
      );
    }

    const { requestId } = await params;

    if (!requestId) {
      return NextResponse.json(
        {
          success: false,
          message: "Request ID is required.",
        },
        { status: 400 }
      );
    }

    const serviceRequest = await prisma.serviceRequest.findFirst({
      where: {
        id: requestId,
        customerId: session.id,
      },
      include: {
        attachments: {
          orderBy: {
            createdAt: "asc",
          },
        },
        service: {
          select: {
            id: true,
            name: true,
            category: true,
            description: true,
          },
        },
        vendorProfile: {
          select: {
            id: true,
            businessName: true,
            businessDescription: true,
            location: true,
            verificationStatus: true,
            acceptingNewRequests: true,
            user: {
              select: {
                fullName: true,
                phone: true,
              },
            },
          },
        },
      },
    });

    if (!serviceRequest) {
      return NextResponse.json(
        {
          success: false,
          message: "Service request not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      request: serviceRequest,
    });
  } catch (error) {
    console.error("Customer service request details error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve service request details.",
      },
      { status: 500 }
    );
  }
}

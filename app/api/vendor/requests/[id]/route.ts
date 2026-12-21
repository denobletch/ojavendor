
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getVendorSession } from "@/app/lib/auth/session";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const updateSchema = z.object({
  status: z.enum([
    "IN_PROGRESS",
    "COMPLETED",
    "REJECTED",
    "CANCELLED",
  ]),
  reason: z.string().trim().max(500).optional(),
});

async function getAuthenticatedVendor() {
  const { session, error } = await getVendorSession();

  if (error === "UNAUTHENTICATED") {
    return {
      response: NextResponse.json(
        { message: "Please log in to continue." },
        { status: 401 }
      ),
    };
  }

  if (error === "FORBIDDEN" || !session) {
    return {
      response: NextResponse.json(
        { message: "You are not authorized to access these requests." },
        { status: 403 }
      ),
    };
  }

  const vendorProfile = await prisma.vendorProfile.findUnique({
    where: { userId: session.id },
    select: { id: true },
  });

  if (!vendorProfile) {
    return {
      response: NextResponse.json(
        { message: "Vendor profile not found." },
        { status: 404 }
      ),
    };
  }

  return { vendorProfile };
}

const requestInclude = {
  customer: {
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      profileImage: true,
    },
  },
  service: {
    select: {
      id: true,
      name: true,
      category: true,
      pricingModel: true,
      price: true,
    },
  },
  attachments: true,
};

// GET: Retrieve one request belonging to this vendor.
export async function GET(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const auth = await getAuthenticatedVendor();

    if (auth.response) return auth.response;

    const { id } = await context.params;

    const serviceRequest = await prisma.serviceRequest.findFirst({
      where: {
        id,
        vendorProfileId: auth.vendorProfile.id,
      },
      include: requestInclude,
    });

    if (!serviceRequest) {
      return NextResponse.json(
        { message: "Service request not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Service request retrieved successfully.",
      request: serviceRequest,
    });
  } catch (error) {
    console.error("GET VENDOR REQUEST ERROR:", error);

    return NextResponse.json(
      { message: "Unable to retrieve this service request." },
      { status: 500 }
    );
  }
}

// PATCH: Update the status of one vendor request.
export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const auth = await getAuthenticatedVendor();

    if (auth.response) return auth.response;

    const { id } = await context.params;

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const parsed = updateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Invalid request update.",
          errors: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { status, reason } = parsed.data;

    const allowedPreviousStatuses = {
      IN_PROGRESS: ["NEW"],
      REJECTED: ["NEW"],
      COMPLETED: ["IN_PROGRESS"],
      CANCELLED: ["IN_PROGRESS"],
    } as const;

    const updateData = {
      status,
      ...(status === "IN_PROGRESS"
        ? { acceptedAt: new Date() }
        : {}),
      ...(status === "COMPLETED"
        ? { completedAt: new Date() }
        : {}),
      ...(status === "REJECTED"
        ? { rejectionReason: reason || null }
        : {}),
      ...(status === "CANCELLED"
        ? { cancellationReason: reason || null }
        : {}),
    };

    // Ownership and status checks happen in the same database update.
    const updated = await prisma.serviceRequest.updateMany({
      where: {
        id,
        vendorProfileId: auth.vendorProfile.id,
        status: {
          in: [...allowedPreviousStatuses[status]],
        },
      },
      data: updateData,
    });

    if (updated.count === 0) {
      const existingRequest = await prisma.serviceRequest.findFirst({
        where: {
          id,
          vendorProfileId: auth.vendorProfile.id,
        },
        select: {
          id: true,
          status: true,
        },
      });

      if (!existingRequest) {
        return NextResponse.json(
          { message: "Service request not found." },
          { status: 404 }
        );
      }

      return NextResponse.json(
        {
          message: `This request cannot be changed to ${status} from its current status (${existingRequest.status}).`,
        },
        { status: 409 }
      );
    }

    // Return the complete updated request, including attachments.
    const updatedRequest = await prisma.serviceRequest.findFirst({
      where: {
        id,
        vendorProfileId: auth.vendorProfile.id,
      },
      include: requestInclude,
    });

    if (!updatedRequest) {
      return NextResponse.json(
        { message: "Updated request could not be retrieved." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Service request updated successfully.",
      request: updatedRequest,
    });
  } catch (error) {
    console.error("UPDATE VENDOR REQUEST ERROR:", error);

    return NextResponse.json(
      { message: "Unable to update this service request." },
      { status: 500 }
    );
  }
}

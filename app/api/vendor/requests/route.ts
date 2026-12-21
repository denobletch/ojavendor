
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getVendorSession } from "@/app/lib/auth/session";

const querySchema = z.object({
  status: z
    .enum([
      "NEW",
      "IN_PROGRESS",
      "COMPLETED",
      "REJECTED",
      "CANCELLED",
    ])
    .optional(),

  search: z.string().trim().max(100).optional(),

  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export async function GET(request: NextRequest) {
  try {
    // 1. Authenticate vendor
    const { session, error } = await getVendorSession();

    if (error === "UNAUTHENTICATED") {
      return NextResponse.json(
        { message: "Please log in to continue." },
        { status: 401 }
      );
    }

    if (error === "FORBIDDEN" || !session) {
      return NextResponse.json(
        { message: "You are not authorized to access these requests." },
        { status: 403 }
      );
    }

    // 2. Validate query parameters
    const parsedQuery = querySchema.safeParse({
      status: request.nextUrl.searchParams.get("status") || undefined,
      search: request.nextUrl.searchParams.get("search") || undefined,
      page: request.nextUrl.searchParams.get("page") || 1,
      limit: request.nextUrl.searchParams.get("limit") || 10,
    });

    if (!parsedQuery.success) {
      return NextResponse.json(
        {
          message: "Invalid request filters.",
          errors: parsedQuery.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { status, search, page, limit } = parsedQuery.data;

    // 3. Find the vendor profile
    const vendorProfile = await prisma.vendorProfile.findUnique({
      where: {
        userId: session.id,
      },
      select: {
        id: true,
        businessName: true,
      },
    });

    if (!vendorProfile) {
      return NextResponse.json(
        { message: "Vendor profile not found." },
        { status: 404 }
      );
    }

    // 4. Build database filters
    const searchFilter = search
      ? {
          OR: [
            {
              serviceName: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
            {
              description: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
            {
              location: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
            {
              customer: {
                fullName: {
                  contains: search,
                  mode: "insensitive" as const,
                },
              },
            },
            {
              customer: {
                email: {
                  contains: search,
                  mode: "insensitive" as const,
                },
              },
            },
          ],
        }
      : {};

    const baseWhere = {
      vendorProfileId: vendorProfile.id,
      ...searchFilter,
    };

    const where = {
      ...baseWhere,
      ...(status ? { status } : {}),
    };

    // 5. Fetch requests, counts and pagination information
    const skip = (page - 1) * limit;

    const [
      requests,
      total,
      newCount,
      inProgressCount,
      completedCount,
      rejectedCount,
      cancelledCount,
    ] = await Promise.all([
      prisma.serviceRequest.findMany({
        where,
        include: {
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
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: limit,
      }),

      prisma.serviceRequest.count({ where }),

      prisma.serviceRequest.count({
        where: { ...baseWhere, status: "NEW" },
      }),

      prisma.serviceRequest.count({
        where: { ...baseWhere, status: "IN_PROGRESS" },
      }),

      prisma.serviceRequest.count({
        where: { ...baseWhere, status: "COMPLETED" },
      }),

      prisma.serviceRequest.count({
        where: { ...baseWhere, status: "REJECTED" },
      }),

      prisma.serviceRequest.count({
        where: { ...baseWhere, status: "CANCELLED" },
      }),
    ]);

    // 6. Return database records
    return NextResponse.json({
      message: "Vendor requests retrieved successfully.",
      vendor: vendorProfile,
      requests,
      counts: {
        NEW: newCount,
        IN_PROGRESS: inProgressCount,
        COMPLETED: completedCount,
        REJECTED: rejectedCount,
        CANCELLED: cancelledCount,
      },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("GET VENDOR REQUESTS ERROR:", error);

    return NextResponse.json(
      { message: "An unexpected error occurred while loading requests." },
      { status: 500 }
    );
  }
}


import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

const reportSchema = z.object({
  targetType: z.enum(["BUSINESS", "USER", "REVIEW"]),
  targetId: z.string().trim().min(1, "Select what you want to report."),
  reason: z.string().trim().min(2).max(100),
  details: z.string().trim().min(10).max(3000),
});

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Please sign in." },
        { status: 401 }
      );
    }

    if (session.role !== "customer") {
      return NextResponse.json(
        { success: false, message: "Customer access required." },
        { status: 403 }
      );
    }

    const reports = await prisma.safetyReport.findMany({
      where: {
        customerId: session.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      reports,
    });
  } catch (error) {
    console.error("Customer safety reports retrieval error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve your reports.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Please sign in." },
        { status: 401 }
      );
    }

    if (session.role !== "customer") {
      return NextResponse.json(
        { success: false, message: "Only customers can submit reports." },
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

    const validation = reportSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check the report details.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = validation.data;

    // Confirm that the reported target exists.
    if (data.targetType === "BUSINESS") {
      const business = await prisma.vendorProfile.findUnique({
        where: { id: data.targetId },
        select: {
          id: true,
          userId: true,
        },
      });

      if (!business) {
        return NextResponse.json(
          { success: false, message: "Business not found." },
          { status: 404 }
        );
      }

      if (business.userId === session.id) {
        return NextResponse.json(
          { success: false, message: "You cannot report your own business." },
          { status: 400 }
        );
      }
    }

    if (data.targetType === "USER") {
      const reportedUser = await prisma.user.findUnique({
        where: { id: data.targetId },
        select: {
          id: true,
          role: true,
        },
      });

      if (!reportedUser) {
        return NextResponse.json(
          { success: false, message: "User not found." },
          { status: 404 }
        );
      }

      if (reportedUser.id === session.id) {
        return NextResponse.json(
          { success: false, message: "You cannot report yourself." },
          { status: 400 }
        );
      }
    }

    if (data.targetType === "REVIEW") {
      const review = await prisma.review.findUnique({
        where: { id: data.targetId },
        select: {
          id: true,
        },
      });

      if (!review) {
        return NextResponse.json(
          { success: false, message: "Review not found." },
          { status: 404 }
        );
      }
    }

    const report = await prisma.safetyReport.create({
      data: {
        customerId: session.id,
        targetType: data.targetType,
        targetId: data.targetId,
        reason: data.reason,
        details: data.details,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message:
          "Your report has been submitted and will be reviewed by the OjaVendor safety team.",
        report,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Customer safety report submission error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to submit your report. Please try again.",
      },
      { status: 500 }
    );
  }
}

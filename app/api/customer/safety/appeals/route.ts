
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

const appealSchema = z.object({
  decisionType: z.enum(["MODERATION", "VERIFICATION", "ACCOUNT"]),
  reason: z.string().trim().min(3, "Please provide a reason."),
  details: z
    .string()
    .trim()
    .min(10, "Please provide more details.")
    .max(3000, "Details cannot exceed 3000 characters."),
});

// GET: Fetch appeals submitted by the signed-in customer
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

    const appeals = await prisma.safetyAppeal.findMany({
      where: {
        customerId: session.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      appeals,
    });
  } catch (error) {
    console.error("Fetch safety appeals error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch appeals." },
      { status: 500 }
    );
  }
}

// POST: Submit a new appeal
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
        { success: false, message: "Customer access required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validation = appealSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check your appeal details.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const appeal = await prisma.safetyAppeal.create({
      data: {
        customerId: session.id,
        decisionType: validation.data.decisionType,
        reason: validation.data.reason,
        details: validation.data.details,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Your appeal has been submitted successfully.",
        appeal,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Submit safety appeal error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to submit your appeal." },
      { status: 500 }
    );
  }
}

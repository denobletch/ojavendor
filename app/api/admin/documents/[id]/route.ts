
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth/session";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const reviewSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
  note: z.string().trim().max(1000).optional(),
});

export async function PATCH(
  request: Request,
  { params }: RouteContext
) {
  try {
    // 1. Verify admin authentication.
    const { session, error } = await getAdminSession();

    if (error === "UNAUTHENTICATED") {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    if (error === "FORBIDDEN" || !session) {
      return NextResponse.json(
        { success: false, message: "Admin access required." },
        { status: 403 }
      );
    }

    // 2. Get document ID.
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Document ID is required." },
        { status: 400 }
      );
    }

    // 3. Validate request body.
    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid review details." },
        { status: 400 }
      );
    }

    const { status, note } = parsed.data;

    if (status === "REJECTED" && !note?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "A reason is required to reject a document.",
        },
        { status: 400 }
      );
    }

    // 4. Confirm the document exists.
    const existingDocument = await prisma.vendorDocument.findUnique({
      where: { id },
      select: {
        id: true,
        fileName: true,
        vendorProfileId: true,
      },
    });

    if (!existingDocument) {
      return NextResponse.json(
        { success: false, message: "Document not found." },
        { status: 404 }
      );
    }

    // 5. Save the admin's review decision.
    const updatedDocument = await prisma.vendorDocument.update({
      where: { id },
      data: {
        reviewStatus: status,
        reviewNote: note?.trim() || null,
        reviewedAt: new Date(),
        reviewedById: session.id,
      },
      select: {
        id: true,
        documentType: true,
        fileName: true,
        reviewStatus: true,
        reviewNote: true,
        reviewedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      message:
        status === "APPROVED"
          ? "Document approved successfully."
          : "Document rejected successfully.",
      document: updatedDocument,
    });
  } catch (error) {
    console.error("Admin document review error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update document review.",
      },
      { status: 500 }
    );
  }
}

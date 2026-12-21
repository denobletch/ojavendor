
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

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Vendor ID is required." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid review details." },
        { status: 400 }
      );
    }

    const { status, note } = parsed.data;
    const reviewNote = note?.trim() || null;

    if (status === "REJECTED" && !reviewNote) {
      return NextResponse.json(
        {
          success: false,
          message: "A rejection reason is required.",
        },
        { status: 400 }
      );
    }

    const vendor = await prisma.vendorProfile.findUnique({
      where: { id },
      select: {
        id: true,
        documents: {
          select: {
            documentType: true,
          },
        },
      },
    });

    if (!vendor) {
      return NextResponse.json(
        { success: false, message: "Vendor not found." },
        { status: 404 }
      );
    }

    // Both required documents must exist before approval.
    if (status === "APPROVED") {
      const hasGovernmentId = vendor.documents.some(
        (document) => document.documentType === "GOVERNMENT_ID"
      );

      const hasProofOfAddress = vendor.documents.some(
        (document) => document.documentType === "PROOF_OF_ADDRESS"
      );

      if (!hasGovernmentId || !hasProofOfAddress) {
        return NextResponse.json(
          {
            success: false,
            message:
              "The vendor must upload both Government ID and Proof of Address before approval.",
          },
          { status: 400 }
        );
      }
    }

    const documentReviewStatus =
      status === "APPROVED" ? "APPROVED" : "REJECTED";

    // Update the vendor and all submitted documents atomically.
    const updatedVendor = await prisma.$transaction(async (tx) => {
      await tx.vendorDocument.updateMany({
        where: {
          vendorProfileId: id,
        },
        data: {
          reviewStatus: documentReviewStatus,
          reviewNote,
          reviewedAt: new Date(),
          reviewedById: session.id,
        },
      });

      return tx.vendorProfile.update({
        where: { id },
        data: {
          verificationStatus: status,
          verificationNote: reviewNote,
          verificationReviewedAt: new Date(),
          verificationReviewedById: session.id,
        },
        select: {
          id: true,
          verificationStatus: true,
          verificationNote: true,
          verificationReviewedAt: true,
        },
      });
    });

    return NextResponse.json({
      success: true,
      message:
        status === "APPROVED"
          ? "Vendor application and documents approved successfully."
          : "Vendor application and documents rejected successfully.",
      vendor: updatedVendor,
    });
  } catch (error) {
    console.error("Admin vendor verification error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update vendor verification.",
      },
      { status: 500 }
    );
  }
}


import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import type { UploadApiResponse } from "cloudinary";
import { z } from "zod";

import cloudinary from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

export const runtime = "nodejs";

const documentSchema = z.enum([
  "GOVERNMENT_ID",
  "CAC_DOCUMENT",
  "PROOF_OF_ADDRESS",
  "WORK_SAMPLE",
]);

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

async function getVendorProfile() {
  const session = await getSession();

  if (!session) {
    return { session: null, vendorProfile: null, error: "UNAUTHENTICATED" };
  }

  if (session.role !== "vendor") {
    return { session, vendorProfile: null, error: "FORBIDDEN" };
  }

  const vendorProfile = await prisma.vendorProfile.findUnique({
    where: { userId: session.id },
    select: {
      id: true,
      verificationStatus: true,
      verificationNote: true,
    },
  });

  if (!vendorProfile) {
    return { session, vendorProfile: null, error: "NOT_FOUND" };
  }

  return { session, vendorProfile, error: null };
}

function validateFileSignature(buffer: Buffer, mimeType: string) {
  if (mimeType === "application/pdf") {
    return buffer.subarray(0, 5).toString() === "%PDF-";
  }

  if (mimeType === "image/jpeg") {
    return (
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    );
  }

  if (mimeType === "image/png") {
    return buffer.subarray(0, 8).equals(
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
    );
  }

  if (mimeType === "image/webp") {
    return (
      buffer.subarray(0, 4).toString() === "RIFF" &&
      buffer.subarray(8, 12).toString() === "WEBP"
    );
  }

  return false;
}

function uploadToCloudinary(
  buffer: Buffer,
  publicId: string
): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: "ojavendor/vendor-verification",
          public_id: publicId,
          resource_type: "auto",
          type: "authenticated",
          overwrite: false,
        },
        (error, result) => {
          if (error) {
            reject(error);
            return;
          }

          if (!result) {
            reject(new Error("Cloudinary returned no upload result."));
            return;
          }

          resolve(result);
        }
      )
      .end(buffer);
  });
}

// Retrieve the signed-in vendor's documents and application status.
export async function GET() {
  try {
    const { vendorProfile, error } = await getVendorProfile();

    if (error === "UNAUTHENTICATED") {
      return NextResponse.json(
        { success: false, message: "Please sign in." },
        { status: 401 }
      );
    }

    if (error === "FORBIDDEN") {
      return NextResponse.json(
        { success: false, message: "Vendor access required." },
        { status: 403 }
      );
    }

    if (!vendorProfile) {
      return NextResponse.json(
        { success: false, message: "Vendor profile not found." },
        { status: 404 }
      );
    }

    const documents = await prisma.vendorDocument.findMany({
      where: {
        vendorProfileId: vendorProfile.id,
      },
      select: {
        id: true,
        documentType: true,
        fileName: true,
        fileSize: true,
        reviewStatus: true,
        reviewNote: true,
        reviewedAt: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      vendor: {
        verificationStatus: vendorProfile.verificationStatus,
        verificationNote: vendorProfile.verificationNote,
      },
      documents,
    });
  } catch (error) {
    console.error("Vendor document retrieval error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to retrieve verification documents." },
      { status: 500 }
    );
  }
}

// Upload a new verification document.
export async function POST(request: Request) {
  let uploadedAsset: UploadApiResponse | null = null;

  try {
    const { vendorProfile, error } = await getVendorProfile();

    if (error === "UNAUTHENTICATED") {
      return NextResponse.json(
        { success: false, message: "Please sign in to upload documents." },
        { status: 401 }
      );
    }

    if (error === "FORBIDDEN") {
      return NextResponse.json(
        { success: false, message: "Only vendors can upload documents." },
        { status: 403 }
      );
    }

    if (!vendorProfile) {
      return NextResponse.json(
        { success: false, message: "Vendor profile not found." },
        { status: 404 }
      );
    }

    if (vendorProfile.verificationStatus === "APPROVED") {
      return NextResponse.json(
        {
          success: false,
          message: "Your vendor verification is already approved.",
        },
        { status: 400 }
      );
    }

    const formData = await request.formData();

    const file = formData.get("file");
    const documentTypeResult = documentSchema.safeParse(
      formData.get("documentType")
    );

    if (!documentTypeResult.success) {
      return NextResponse.json(
        { success: false, message: "Select a valid document type." },
        { status: 400 }
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Please select a file." },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { success: false, message: "The selected file is empty." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, message: "File size must not exceed 10 MB." },
        { status: 400 }
      );
    }

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: "Only PDF, JPG, PNG and WEBP files are allowed.",
        },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    if (!validateFileSignature(buffer, file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: "The file content does not match its file type.",
        },
        { status: 400 }
      );
    }

    const publicId = randomUUID();

    uploadedAsset = await uploadToCloudinary(buffer, publicId);

    const safeFileName =
      file.name
        .split(/[\\/]/)
        .pop()
        ?.replace(/[\r\n]/g, "")
        .slice(0, 255) || "vendor-document";

    const document = await prisma.vendorDocument.create({
      data: {
        vendorProfileId: vendorProfile.id,
        documentType: documentTypeResult.data,
        fileName: safeFileName,
        fileUrl: uploadedAsset.secure_url,
        publicId: uploadedAsset.public_id,
        resourceType: uploadedAsset.resource_type,
        format: uploadedAsset.format ?? null,
        fileSize: file.size,
      },
      select: {
        id: true,
        documentType: true,
        fileName: true,
        fileSize: true,
        reviewStatus: true,
        reviewNote: true,
        createdAt: true,
      },
    });

    // Check whether both required document types have been uploaded.
    const uploadedDocuments = await prisma.vendorDocument.findMany({
      where: {
        vendorProfileId: vendorProfile.id,
        documentType: {
          in: ["GOVERNMENT_ID", "PROOF_OF_ADDRESS"],
        },
      },
      select: {
        documentType: true,
      },
    });

    const hasGovernmentId = uploadedDocuments.some(
      (item) => item.documentType === "GOVERNMENT_ID"
    );

    const hasProofOfAddress = uploadedDocuments.some(
      (item) => item.documentType === "PROOF_OF_ADDRESS"
    );

let applicationStatus: "NOT_SUBMITTED" | "PENDING" | "APPROVED" | "REJECTED" =
  vendorProfile.verificationStatus;
    if (hasGovernmentId && hasProofOfAddress) {
      const updatedVendor = await prisma.vendorProfile.update({
        where: {
          id: vendorProfile.id,
        },
        data: {
          verificationStatus: "PENDING",
          verificationNote: null,
          verificationReviewedAt: null,
          verificationReviewedById: null,
        },
        select: {
          verificationStatus: true,
        },
      });

      applicationStatus = updatedVendor.verificationStatus;
    }

    return NextResponse.json(
      {
        success: true,
        message: "Document uploaded successfully.",
        document,
        applicationStatus,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Vendor document upload error:", error);

    if (uploadedAsset) {
      try {
        await cloudinary.uploader.destroy(
          uploadedAsset.public_id,
          {
            resource_type: uploadedAsset.resource_type,
            type: "authenticated",
          }
        );
      } catch (cleanupError) {
        console.error("Cloudinary cleanup error:", cleanupError);
      }
    }

    return NextResponse.json(
      {
        success: false,
        message: "Document upload failed. Please try again.",
      },
      { status: 500 }
    );
  }
}

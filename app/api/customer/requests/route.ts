
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import type { UploadApiResponse } from "cloudinary";
import { z } from "zod";

import cloudinary from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

export const runtime = "nodejs";

const MAX_IMAGES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const requestSchema = z.object({
  vendorProfileId: z.string().trim().min(1),
  serviceId: z.string().trim().min(1),
  description: z.string().trim().min(10).max(3000),
  preferredDate: z.string().nullable().optional(),
  preferredTime: z.string().trim().max(100).nullable().optional(),
  location: z.string().trim().min(5).max(255),
  customerNotes: z.string().trim().max(2000).nullable().optional(),
});

function validImageSignature(buffer: Buffer, mimeType: string) {
  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff;
  }

  if (mimeType === "image/png") {
    return buffer.subarray(0, 8).equals(
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
    );
  }

  if (mimeType === "image/webp") {
    return buffer.subarray(0, 4).toString() === "RIFF" &&
      buffer.subarray(8, 12).toString() === "WEBP";
  }

  return false;
}

function uploadImage(
  buffer: Buffer,
  publicId: string
): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      {
        folder: "ojavendor/service-requests",
        public_id: publicId,
        resource_type: "image",
        type: "upload",
        overwrite: false,
      },
      (error, result) => {
        if (error) return reject(error);

        if (!result) {
          return reject(new Error("Image upload failed."));
        }

        resolve(result);
      }
    ).end(buffer);
  });
}

async function cleanupUploads(assets: UploadApiResponse[]) {
  await Promise.allSettled(
    assets.map((asset) =>
      cloudinary.uploader.destroy(asset.public_id, {
        resource_type: "image",
        type: "upload",
      })
    )
  );
}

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

    const requests = await prisma.serviceRequest.findMany({
      where: { customerId: session.id },
      include: {
        vendorProfile: {
          select: {
            id: true,
            businessName: true,
            location: true,
            user: {
              select: { fullName: true },
            },
          },
        },
        service: {
          select: { id: true, name: true },
        },
        attachments: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      requests,
    });
  } catch (error) {
    console.error("Customer requests retrieval error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to retrieve requests." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const uploadedAssets: UploadApiResponse[] = [];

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
        { success: false, message: "Only customers can submit requests." },
        { status: 403 }
      );
    }

    const formData = await request.formData();

    const files = formData
      .getAll("attachments")
      .filter((item): item is File => item instanceof File && item.size > 0);

    if (files.length > MAX_IMAGES) {
      return NextResponse.json(
        { success: false, message: "You can attach a maximum of 5 photos." },
        { status: 400 }
      );
    }

    const validation = requestSchema.safeParse({
      vendorProfileId: formData.get("vendorProfileId"),
      serviceId: formData.get("serviceId"),
      description: formData.get("description"),
      preferredDate: formData.get("preferredDate") || null,
      preferredTime: formData.get("preferredTime") || null,
      location: formData.get("location"),
      customerNotes: formData.get("customerNotes") || null,
    });

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check the request details.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = validation.data;

    const customerProfile = await prisma.customerProfile.findUnique({
      where: { userId: session.id },
      select: { id: true },
    });

    if (!customerProfile) {
      return NextResponse.json(
        { success: false, message: "Customer profile not found." },
        { status: 404 }
      );
    }

    const vendorProfile = await prisma.vendorProfile.findUnique({
      where: { id: data.vendorProfileId },
      select: {
        id: true,
        verificationStatus: true,
        acceptingNewRequests: true,
        user: {
          select: { status: true },
        },
      },
    });

    if (
      !vendorProfile ||
      vendorProfile.verificationStatus !== "APPROVED" ||
      vendorProfile.user.status !== "ACTIVE" ||
      !vendorProfile.acceptingNewRequests
    ) {
      return NextResponse.json(
        { success: false, message: "This vendor is currently unavailable." },
        { status: 400 }
      );
    }

    const service = await prisma.service.findFirst({
      where: {
        id: data.serviceId,
        vendorProfileId: vendorProfile.id,
        status: "ACTIVE",
      },
      select: {
        id: true,
        name: true,
      },
    });

    if (!service) {
      return NextResponse.json(
        { success: false, message: "The selected service is unavailable." },
        { status: 404 }
      );
    }

    let preferredDate: Date | null = null;

    if (data.preferredDate) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(data.preferredDate)) {
        return NextResponse.json(
          { success: false, message: "Invalid preferred date." },
          { status: 400 }
        );
      }

      preferredDate = new Date(`${data.preferredDate}T00:00:00.000Z`);

      if (
        Number.isNaN(preferredDate.getTime()) ||
        preferredDate.toISOString().slice(0, 10) !== data.preferredDate
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid preferred date." },
          { status: 400 }
        );
      }

      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);

      if (preferredDate < today) {
        return NextResponse.json(
          { success: false, message: "Preferred date cannot be in the past." },
          { status: 400 }
        );
      }
    }

    const preparedFiles: {
      buffer: Buffer;
      file: File;
    }[] = [];

    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        return NextResponse.json(
          { success: false, message: "Only JPG, PNG and WEBP photos are allowed." },
          { status: 400 }
        );
      }

      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { success: false, message: "Each photo must be 5MB or smaller." },
          { status: 400 }
        );
      }

      const buffer = Buffer.from(await file.arrayBuffer());

      if (!validImageSignature(buffer, file.type)) {
        return NextResponse.json(
          { success: false, message: "One of your uploaded photos is invalid." },
          { status: 400 }
        );
      }

      preparedFiles.push({ buffer, file });
    }

    for (const item of preparedFiles) {
      const asset = await uploadImage(item.buffer, randomUUID());
      uploadedAssets.push(asset);
    }

    const createdRequest = await prisma.serviceRequest.create({
      data: {
        customerId: session.id,
        vendorProfileId: vendorProfile.id,
        serviceId: service.id,
        serviceName: service.name,
        description: data.description,
        customerNotes: data.customerNotes || null,
        preferredDate,
        preferredTime: data.preferredTime || null,
        location: data.location,
        attachments: {
          create: uploadedAssets.map((asset, index) => ({
            url: asset.secure_url,
            publicId: asset.public_id,
            fileName: preparedFiles[index].file.name.slice(0, 255),
            mimeType: preparedFiles[index].file.type,
            fileSize: preparedFiles[index].file.size,
          })),
        },
      },
      include: {
        attachments: true,
        vendorProfile: {
          select: {
            id: true,
            businessName: true,
            location: true,
          },
        },
        service: {
          select: { id: true, name: true },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Service request submitted successfully.",
        request: createdRequest,
      },
      { status: 201 }
    );
  } catch (error) {
    await cleanupUploads(uploadedAssets);

    console.error("Service request creation error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to submit your service request. Please try again.",
      },
      { status: 500 }
    );
  }
}

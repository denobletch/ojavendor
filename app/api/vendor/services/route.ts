
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import type { UploadApiResponse } from "cloudinary";
import { z } from "zod";

import cloudinary from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

export const runtime = "nodejs";

const MAX_IMAGES = 8;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const serviceSchema = z.object({
  name: z.string().trim().min(2).max(100),
  category: z.string().trim().min(2).max(80),
  description: z.string().trim().min(10).max(3000),
  pricingModel: z.enum([
    "STARTING_PRICE",
    "FIXED_PRICE",
    "QUOTE_REQUIRED",
  ]),
  price: z.number().positive().finite().optional(),
  serviceArea: z.string().trim().max(255).optional(),
  availability: z.string().trim().max(255).optional(),
  additionalInfo: z.string().trim().max(2000).optional(),
});

async function getVendorProfile() {
  const session = await getSession();

  if (!session) {
    return {
      vendorProfile: null,
      error: "UNAUTHENTICATED",
    };
  }

  if (session.role !== "vendor") {
    return {
      vendorProfile: null,
      error: "FORBIDDEN",
    };
  }

  const vendorProfile = await prisma.vendorProfile.findUnique({
    where: {
      userId: session.id,
    },
    select: {
      id: true,
      verificationStatus: true,
    },
  });

  if (!vendorProfile) {
    return {
      vendorProfile: null,
      error: "NOT_FOUND",
    };
  }

  return {
    vendorProfile,
    error: null,
  };
}

function validateImageSignature(buffer: Buffer, mimeType: string) {
  if (mimeType === "image/jpeg") {
    return (
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    );
  }

  if (mimeType === "image/png") {
    return buffer
      .subarray(0, 8)
      .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  }

  if (mimeType === "image/webp") {
    return (
      buffer.subarray(0, 4).toString() === "RIFF" &&
      buffer.subarray(8, 12).toString() === "WEBP"
    );
  }

  return false;
}

function uploadImage(
  buffer: Buffer,
  publicId: string
): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: "ojavendor/vendor-services",
          public_id: publicId,
          resource_type: "image",
          type: "upload",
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

async function deleteUploadedImages(
  assets: UploadApiResponse[]
) {
  await Promise.allSettled(
    assets.map((asset) =>
      cloudinary.uploader.destroy(asset.public_id, {
        resource_type: "image",
        type: "upload",
      })
    )
  );
}

// Retrieve services belonging to the signed-in vendor.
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

    const services = await prisma.service.findMany({
      where: {
        vendorProfileId: vendorProfile.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      services,
    });
  } catch (error) {
    console.error("Vendor services retrieval error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve your services.",
      },
      { status: 500 }
    );
  }
}

// Create a service and upload its images.
export async function POST(request: Request) {
  const uploadedAssets: UploadApiResponse[] = [];

  try {
    const { vendorProfile, error } = await getVendorProfile();

    if (error === "UNAUTHENTICATED") {
      return NextResponse.json(
        { success: false, message: "Please sign in to add a service." },
        { status: 401 }
      );
    }

    if (error === "FORBIDDEN") {
      return NextResponse.json(
        { success: false, message: "Only vendors can add services." },
        { status: 403 }
      );
    }

    if (!vendorProfile) {
      return NextResponse.json(
        { success: false, message: "Vendor profile not found." },
        { status: 404 }
      );
    }

    const formData = await request.formData();

    const rawPrice = String(formData.get("price") ?? "").trim();

    const parsedPrice =
      rawPrice.length > 0 ? Number(rawPrice) : undefined;

    const serviceResult = serviceSchema.safeParse({
      name: formData.get("name"),
      category: formData.get("category"),
      description: formData.get("description"),
      pricingModel: formData.get("pricingModel"),
      price: parsedPrice,
      serviceArea: String(formData.get("serviceArea") ?? ""),
      availability: String(formData.get("availability") ?? ""),
      additionalInfo: String(formData.get("additionalInfo") ?? ""),
    });

    if (!serviceResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check the service details and try again.",
          errors: serviceResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = serviceResult.data;

    if (
      data.pricingModel !== "QUOTE_REQUIRED" &&
      data.price === undefined
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Enter a valid service price.",
        },
        { status: 400 }
      );
    }

    if (data.pricingModel === "QUOTE_REQUIRED" && data.price !== undefined) {
      return NextResponse.json(
        {
          success: false,
          message: "A quote-required service should not have a fixed price.",
        },
        { status: 400 }
      );
    }

    if (data.price !== undefined && data.price > 9999999999.99) {
      return NextResponse.json(
        {
          success: false,
          message: "The service price is too high.",
        },
        { status: 400 }
      );
    }

    const imageFiles = formData
      .getAll("images")
      .filter((item): item is File => item instanceof File);

    if (imageFiles.length > MAX_IMAGES) {
      return NextResponse.json(
        {
          success: false,
          message: `You can upload a maximum of ${MAX_IMAGES} images.`,
        },
        { status: 400 }
      );
    }

    const imageUrls: string[] = [];

    // Validate and upload images one at a time.
    for (const file of imageFiles) {
      if (file.size === 0) {
        return NextResponse.json(
          { success: false, message: "One of the selected images is empty." },
          { status: 400 }
        );
      }

      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          {
            success: false,
            message: "Each image must not exceed 5 MB.",
          },
          { status: 400 }
        );
      }

      if (!ALLOWED_FILE_TYPES.includes(file.type)) {
        return NextResponse.json(
          {
            success: false,
            message: "Only JPG, PNG and WEBP images are allowed.",
          },
          { status: 400 }
        );
      }

      const buffer = Buffer.from(await file.arrayBuffer());

      if (!validateImageSignature(buffer, file.type)) {
        return NextResponse.json(
          {
            success: false,
            message: "An image's content does not match its file type.",
          },
          { status: 400 }
        );
      }

      const asset = await uploadImage(buffer, randomUUID());

      uploadedAssets.push(asset);
      imageUrls.push(asset.secure_url);
    }

    const service = await prisma.service.create({
      data: {
        vendorProfileId: vendorProfile.id,
        name: data.name,
        category: data.category,
        description: data.description,
        pricingModel: data.pricingModel,
        price: data.price ?? null,
        serviceArea: data.serviceArea || null,
        availability: data.availability || null,
        additionalInfo: data.additionalInfo || null,
        imageUrls,
        status: "ACTIVE",
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Service added successfully.",
        service,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Vendor service creation error:", error);

    if (uploadedAssets.length > 0) {
      await deleteUploadedImages(uploadedAssets);
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to add your service. Please try again.",
      },
      { status: 500 }
    );
  }
}


import { NextResponse } from "next/server";
import type { UploadApiResponse } from "cloudinary";
import { z } from "zod";
import cloudinary from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ serviceId: string }>;
};

const updateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  category: z.string().trim().min(2).max(80),
  description: z.string().trim().min(10).max(2000),
  pricingModel: z.enum([
    "STARTING_PRICE",
    "FIXED_PRICE",
    "QUOTE_REQUIRED",
  ]),
  price: z.string().optional(),
  serviceArea: z.string().trim().max(200).optional(),
  availability: z.string().trim().max(200).optional(),
  additionalInfo: z.string().trim().max(2000).optional(),
});

async function getOwnedService(serviceId: string) {
  const session = await getSession();

  if (!session || session.role !== "vendor") {
    return {
      error: NextResponse.json(
        { success: false, message: "Vendor access required." },
        { status: 401 }
      ),
    };
  }

  const vendor = await prisma.vendorProfile.findUnique({
    where: { userId: session.id },
    select: { id: true },
  });

  if (!vendor) {
    return {
      error: NextResponse.json(
        { success: false, message: "Vendor profile not found." },
        { status: 404 }
      ),
    };
  }

  const service = await prisma.service.findFirst({
    where: {
      id: serviceId,
      vendorProfileId: vendor.id,
    },
  });

  if (!service) {
    return {
      error: NextResponse.json(
        { success: false, message: "Service not found." },
        { status: 404 }
      ),
    };
  }

  return { service, vendor };
}

function isValidImageSignature(buffer: Buffer, mimeType: string) {
  if (mimeType === "image/jpeg") {
    return (
      buffer.length > 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    );
  }

  if (mimeType === "image/png") {
    return (
      buffer.length > 8 &&
      buffer.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
      )
    );
  }

  if (mimeType === "image/webp") {
    return (
      buffer.length > 12 &&
      buffer.toString("ascii", 0, 4) === "RIFF" &&
      buffer.toString("ascii", 8, 12) === "WEBP"
    );
  }

  return false;
}

async function uploadImage(file: File): Promise<UploadApiResponse> {
  const buffer = Buffer.from(await file.arrayBuffer());

  if (!isValidImageSignature(buffer, file.type)) {
    throw new Error(
      `${file.name} is not a valid JPEG, PNG or WEBP image.`
    );
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "ojavendor/vendor-services",
        resource_type: "image",
        type: "upload",
        overwrite: false,
      },
      (error, result) => {
        if (error || !result) {
          reject(error || new Error("Image upload failed."));
          return;
        }

        resolve(result);
      }
    );

    stream.end(buffer);
  });
}

// GET: Load one service belonging to the signed-in vendor.
export async function GET(
  _request: Request,
  context: RouteContext
) {
  try {
    const { serviceId } = await context.params;
    const result = await getOwnedService(serviceId);

    if (result.error) return result.error;

    return NextResponse.json({
      success: true,
      service: {
        ...result.service,
        price: result.service.price?.toString() ?? null,
      },
    });
  } catch (error) {
    console.error("Get vendor service error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load this service." },
      { status: 500 }
    );
  }
}

// PUT: Update one service.
export async function PUT(
  request: Request,
  context: RouteContext
) {
  const uploadedPublicIds: string[] = [];

  try {
    const { serviceId } = await context.params;
    const result = await getOwnedService(serviceId);

    if (result.error) return result.error;

    const formData = await request.formData();

    const parsed = updateSchema.safeParse({
      name: formData.get("name"),
      category: formData.get("category"),
      description: formData.get("description"),
      pricingModel: formData.get("pricingModel"),
      price: formData.get("price") ?? undefined,
      serviceArea: formData.get("serviceArea") ?? "",
      availability: formData.get("availability") ?? "",
      additionalInfo: formData.get("additionalInfo") ?? "",
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error.issues[0]?.message || "Invalid service details.",
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const priceValue = data.price?.trim() || "";

    if (data.pricingModel === "QUOTE_REQUIRED") {
      if (priceValue) {
        return NextResponse.json(
          {
            success: false,
            message: "Remove the price when selecting Quote required.",
          },
          { status: 400 }
        );
      }
    } else {
      const numericPrice = Number(priceValue);

      if (
        !priceValue ||
        !Number.isFinite(numericPrice) ||
        numericPrice <= 0 ||
        numericPrice > 9999999999.99
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Enter a valid price greater than zero.",
          },
          { status: 400 }
        );
      }
    }

    let retainedImages: string[];

    try {
      const rawImages = formData.get("existingImages");

      retainedImages = JSON.parse(
        typeof rawImages === "string" ? rawImages : "[]"
      );

      if (
        !Array.isArray(retainedImages) ||
        !retainedImages.every((url) => typeof url === "string")
      ) {
        throw new Error("Invalid image list.");
      }
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid existing image list." },
        { status: 400 }
      );
    }

    const originalImages = result.service.imageUrls;

    const validRetainedImages = retainedImages.filter((url) =>
      originalImages.includes(url)
    );

    const newFiles = formData
      .getAll("images")
      .filter(
        (item): item is File => item instanceof File && item.size > 0
      );

    if (validRetainedImages.length + newFiles.length > 8) {
      return NextResponse.json(
        {
          success: false,
          message: "A service can have a maximum of 8 images.",
        },
        { status: 400 }
      );
    }

    for (const file of newFiles) {
      if (
        !["image/jpeg", "image/png", "image/webp"].includes(file.type)
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Only JPEG, PNG and WEBP images are supported.",
          },
          { status: 400 }
        );
      }

      if (file.size > 5 * 1024 * 1024) {
        return NextResponse.json(
          {
            success: false,
            message: "Each image must be 5MB or smaller.",
          },
          { status: 400 }
        );
      }
    }

    const uploadedImages: string[] = [];

    for (const file of newFiles) {
      const uploaded = await uploadImage(file);
      uploadedImages.push(uploaded.secure_url);
      uploadedPublicIds.push(uploaded.public_id);
    }

    const updatedService = await prisma.service.update({
      where: { id: serviceId },
      data: {
        name: data.name,
        category: data.category,
        description: data.description,
        pricingModel: data.pricingModel,
        price:
          data.pricingModel === "QUOTE_REQUIRED"
            ? null
            : priceValue,
        serviceArea: data.serviceArea || null,
        availability: data.availability || null,
        additionalInfo: data.additionalInfo || null,
        imageUrls: [...validRetainedImages, ...uploadedImages],
      },
    });

    // Remove Cloudinary images that were removed from the gallery.
    const removedImages = originalImages.filter(
      (url) => !validRetainedImages.includes(url)
    );

    await Promise.all(
      removedImages.map(async (url) => {
        try {
          const match = url.match(
            /\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z0-9]+$/
          );

          if (match?.[1]) {
            await cloudinary.uploader.destroy(match[1], {
              resource_type: "image",
              type: "upload",
            });
          }
        } catch (cleanupError) {
          console.error("Removed image cleanup error:", cleanupError);
        }
      })
    );

    return NextResponse.json({
      success: true,
      message: "Service updated successfully.",
      service: {
        ...updatedService,
        price: updatedService.price?.toString() ?? null,
      },
    });
  } catch (error) {
    console.error("Update vendor service error:", error);

    await Promise.all(
      uploadedPublicIds.map((publicId) =>
        cloudinary.uploader
          .destroy(publicId, {
            resource_type: "image",
            type: "upload",
          })
          .catch((cleanupError) => {
            console.error("Cloudinary cleanup error:", cleanupError);
          })
      )
    );

    return NextResponse.json(
      { success: false, message: "Unable to update this service." },
      { status: 500 }
    );
  }
}

// DELETE: Remove one service belonging to the signed-in vendor.
export async function DELETE(
  _request: Request,
  context: RouteContext
) {
  try {
    const { serviceId } = await context.params;
    const result = await getOwnedService(serviceId);

    if (result.error) return result.error;

    // Delete the database record first.
    await prisma.service.delete({
      where: {
        id: serviceId,
      },
    });

    // Then clean up its Cloudinary images.
    const cleanupResults = await Promise.allSettled(
      result.service.imageUrls.map(async (url) => {
        const match = url.match(
          /\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z0-9]+$/
        );

        if (!match?.[1]) return;

        await cloudinary.uploader.destroy(match[1], {
          resource_type: "image",
          type: "upload",
        });
      })
    );

    cleanupResults.forEach((item) => {
      if (item.status === "rejected") {
        console.error("Cloudinary image deletion failed:", item.reason);
      }
    });

    return NextResponse.json({
      success: true,
      message: "Service deleted successfully.",
    });
  } catch (error) {
    console.error("Delete vendor service error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete this service." },
      { status: 500 }
    );
  }
}

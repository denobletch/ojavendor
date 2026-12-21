
import { NextResponse } from "next/server";
import type { UploadApiResponse } from "cloudinary";

import cloudinary from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 3 * 1024 * 1024;

const ALLOWED_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

async function getCustomer() {
  const session = await getSession();

  if (!session) {
    return { session: null, user: null, error: "UNAUTHENTICATED" };
  }

  if (session.role !== "customer") {
    return { session, user: null, error: "FORBIDDEN" };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: {
      id: true,
      fullName: true,
      profileImage: true,
    },
  });

  if (!user) {
    return { session, user: null, error: "NOT_FOUND" };
  }

  return { session, user, error: null };
}

function validateFileSignature(buffer: Buffer, mimeType: string) {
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
          folder: "ojavendor/profile-images",
          public_id: publicId,
          resource_type: "image",
          type: "upload",
          overwrite: true,
          invalidate: true,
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

// GET: Retrieve customer name and profile picture.
export async function GET() {
  try {
    const { user, error } = await getCustomer();

    if (error === "UNAUTHENTICATED") {
      return NextResponse.json(
        { success: false, message: "Please sign in." },
        { status: 401 }
      );
    }

    if (error === "FORBIDDEN") {
      return NextResponse.json(
        { success: false, message: "Customer access required." },
        { status: 403 }
      );
    }

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      fullName: user.fullName,
      profileImage: user.profileImage,
    });
  } catch (error) {
    console.error("Profile retrieval error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve customer profile.",
      },
      { status: 500 }
    );
  }
}

// POST: Upload or replace customer profile picture.
export async function POST(request: Request) {
  try {
    const { session, user, error } = await getCustomer();

    if (error === "UNAUTHENTICATED") {
      return NextResponse.json(
        { success: false, message: "Please sign in to continue." },
        { status: 401 }
      );
    }

    if (error === "FORBIDDEN") {
      return NextResponse.json(
        { success: false, message: "Customer access required." },
        { status: 403 }
      );
    }

    if (!user || !session) {
      return NextResponse.json(
        { success: false, message: "User not found." },
        { status: 404 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Please select an image." },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { success: false, message: "The selected image is empty." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, message: "Image size must not exceed 3 MB." },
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

    if (!validateFileSignature(buffer, file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: "The image content does not match its file type.",
        },
        { status: 400 }
      );
    }

    const publicId = `customer-${session.id}`;

    const uploadedAsset = await uploadToCloudinary(buffer, publicId);

    const updatedUser = await prisma.user.update({
      where: { id: session.id },
      data: {
        profileImage: uploadedAsset.secure_url,
      },
      select: {
        profileImage: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Profile picture updated successfully.",
      fullName: user.fullName,
      profileImage: updatedUser.profileImage,
    });
  } catch (error) {
    console.error("Profile image upload error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Profile picture upload failed. Please try again.",
      },
      { status: 500 }
    );
  }
}

// DELETE: Remove customer profile picture.
export async function DELETE() {
  try {
    const { session, user, error } = await getCustomer();

    if (error === "UNAUTHENTICATED") {
      return NextResponse.json(
        { success: false, message: "Please sign in." },
        { status: 401 }
      );
    }

    if (error === "FORBIDDEN") {
      return NextResponse.json(
        { success: false, message: "Customer access required." },
        { status: 403 }
      );
    }

    if (!user || !session) {
      return NextResponse.json(
        { success: false, message: "User not found." },
        { status: 404 }
      );
    }

    if (!user.profileImage) {
      return NextResponse.json({
        success: true,
        message: "No profile picture to remove.",
        profileImage: null,
      });
    }

    const publicId = `ojavendor/profile-images/customer-${session.id}`;

    const deletion = await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
      type: "upload",
      invalidate: true,
    });

    if (
      deletion.result !== "ok" &&
      deletion.result !== "not found"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Unable to remove the profile picture. Please try again.",
        },
        { status: 500 }
      );
    }

    await prisma.user.update({
      where: { id: session.id },
      data: {
        profileImage: null,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Profile picture removed successfully.",
      profileImage: null,
    });
  } catch (error) {
    console.error("Profile image removal error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to remove profile picture. Please try again.",
      },
      { status: 500 }
    );
  }
}

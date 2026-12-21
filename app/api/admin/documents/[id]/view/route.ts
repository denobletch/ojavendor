
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth/session";
import cloudinary from "@/lib/cloudinary";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const ALLOWED_RESOURCE_TYPES = ["image", "raw", "video"];

export async function GET(
  request: Request,
  { params }: RouteContext
) {
  try {
    // 1. Verify admin authentication
    const { error } = await getAdminSession();

    if (error === "UNAUTHENTICATED") {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    if (error === "FORBIDDEN") {
      return NextResponse.json(
        { success: false, message: "Admin access required." },
        { status: 403 }
      );
    }

    // 2. Retrieve document ID
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Document ID is required." },
        { status: 400 }
      );
    }

    // 3. Retrieve document from database
    const document = await prisma.vendorDocument.findUnique({
      where: { id },
      select: {
        id: true,
        publicId: true,
        resourceType: true,
        format: true,
      },
    });

    if (!document) {
      return NextResponse.json(
        { success: false, message: "Document not found." },
        { status: 404 }
      );
    }

    // 4. Validate Cloudinary metadata
    if (
      !document.publicId ||
      !document.format ||
      !document.resourceType ||
      !ALLOWED_RESOURCE_TYPES.includes(document.resourceType)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid document storage metadata." },
        { status: 500 }
      );
    }

    // 5. Generate a temporary signed download URL
    const expiresAt = Math.floor(Date.now() / 1000) + 300;

    const signedUrl = cloudinary.utils.private_download_url(
      document.publicId,
      document.format,
      {
        resource_type: document.resourceType as
          | "image"
          | "raw"
          | "video",
        type: "authenticated",
        expires_at: expiresAt,
      }
    );

    // 6. Redirect admin to the protected Cloudinary asset
    return new NextResponse(null, {
      status: 302,
      headers: {
        Location: signedUrl,
        "Cache-Control": "private, no-store, max-age=0",
        "Referrer-Policy": "no-referrer",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Admin document viewing error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to access document.",
      },
      { status: 500 }
    );
  }
}

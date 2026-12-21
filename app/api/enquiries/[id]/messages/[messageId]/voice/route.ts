
import { NextResponse } from "next/server";

import cloudinary from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    id: string;
    messageId: string;
  }>;
};

const VOICE_URL_EXPIRY_SECONDS = 5 * 60;

// GET /api/enquiries/[id]/messages/[messageId]/voice
// Generate a temporary playback URL for an authorized participant.
export async function GET(
  _request: Request,
  { params }: RouteContext
) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: "Please sign in to play this voice message.",
        },
        { status: 401 }
      );
    }

    if (
      session.role !== "customer" &&
      session.role !== "vendor"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Customer or vendor access required.",
        },
        { status: 403 }
      );
    }

    const { id, messageId } = await params;

    if (!id?.trim() || !messageId?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Enquiry ID and message ID are required.",
        },
        { status: 400 }
      );
    }

    // Verify that the requester participates in this conversation.
    const enquiry = await prisma.enquiry.findFirst({
      where: {
        id,
        ...(session.role === "customer"
          ? {
              customerId: session.id,
            }
          : {
              vendorProfile: {
                userId: session.id,
              },
            }),
      },
      select: {
        id: true,
      },
    });

    if (!enquiry) {
      return NextResponse.json(
        {
          success: false,
          message: "Enquiry not found.",
        },
        { status: 404 }
      );
    }

    // Only approved voice messages can be played.
    const voiceMessage = await prisma.message.findFirst({
      where: {
        id: messageId,
        enquiryId: enquiry.id,
        type: "VOICE",
        moderationStatus: "APPROVED",
        publicId: {
          not: null,
        },
        resourceType: {
          not: null,
        },
      },
      select: {
        id: true,
        publicId: true,
        resourceType: true,
        format: true,
      },
    });

    if (
      !voiceMessage ||
      !voiceMessage.publicId ||
      !voiceMessage.resourceType
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Voice message not found or not yet approved.",
        },
        { status: 404 }
      );
    }

    // Generate a short-lived authenticated Cloudinary URL.
    const expiresAt =
      Math.floor(Date.now() / 1000) +
      VOICE_URL_EXPIRY_SECONDS;

    const playbackUrl = cloudinary.url(
      voiceMessage.publicId,
      {
        resource_type: voiceMessage.resourceType as "video",
        type: "authenticated",
        secure: true,
        sign_url: true,
        expires_at: expiresAt,
        ...(voiceMessage.format
          ? { format: voiceMessage.format }
          : {}),
      }
    );

    return NextResponse.json(
      {
        success: true,
        playbackUrl,
        expiresIn: VOICE_URL_EXPIRY_SECONDS,
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (error) {
    console.error("Voice playback authorization error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load this voice message.",
      },
      { status: 500 }
    );
  }
}

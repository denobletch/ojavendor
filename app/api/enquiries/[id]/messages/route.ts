
import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";
import { moderateContactSharing } from "@/lib/moderation/contact-sharing";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

const messageSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Message cannot be empty.")
    .max(3000, "Message cannot exceed 3000 characters."),
});

async function getEnquiryAccess(
  enquiryId: string,
  userId: string,
  role: string
) {
  if (role === "customer") {
    return prisma.enquiry.findFirst({
      where: {
        id: enquiryId,
        customerId: userId,
      },
      select: {
        id: true,
        status: true,
      },
    });
  }

  if (role === "vendor") {
    return prisma.enquiry.findFirst({
      where: {
        id: enquiryId,
        vendorProfile: {
          userId,
        },
      },
      select: {
        id: true,
        status: true,
      },
    });
  }

  return null;
}

// GET /api/enquiries/[id]/messages
// Retrieve approved messages belonging to a conversation.
export async function GET(
  _request: Request,
  { params }: RouteContext
) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Please sign in." },
        { status: 401 }
      );
    }

    if (
      session.role !== "customer" &&
      session.role !== "vendor"
    ) {
      return NextResponse.json(
        { success: false, message: "Customer or vendor access required." },
        { status: 403 }
      );
    }

    const { id } = await params;

    const enquiry = await getEnquiryAccess(
      id,
      session.id,
      session.role
    );

    if (!enquiry) {
      return NextResponse.json(
        { success: false, message: "Enquiry not found." },
        { status: 404 }
      );
    }

    const messages = await prisma.message.findMany({
      where: {
        enquiryId: enquiry.id,
        moderationStatus: "APPROVED",
      },
      select: {
        id: true,
        senderId: true,
        type: true,
        content: true,
        transcript: true,
        mediaUrl: true,
        duration: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    return NextResponse.json({
      success: true,
      messages,
    });
  } catch (error) {
    console.error("Message retrieval error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve messages.",
      },
      { status: 500 }
    );
  }
}

// POST /api/enquiries/[id]/messages
// Send a text message using shared contact moderation.
export async function POST(
  request: Request,
  { params }: RouteContext
) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Please sign in to send messages." },
        { status: 401 }
      );
    }

    if (
      session.role !== "customer" &&
      session.role !== "vendor"
    ) {
      return NextResponse.json(
        { success: false, message: "Customer or vendor access required." },
        { status: 403 }
      );
    }

    const { id } = await params;

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid request body." },
        { status: 400 }
      );
    }

    const validation = messageSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid message.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const content = validation.data.content;

    const enquiry = await getEnquiryAccess(
      id,
      session.id,
      session.role
    );

    if (!enquiry) {
      return NextResponse.json(
        { success: false, message: "Enquiry not found." },
        { status: 404 }
      );
    }

    if (enquiry.status === "CLOSED") {
      return NextResponse.json(
        {
          success: false,
          message: "This conversation is closed. Reopen it before sending a message.",
        },
        { status: 400 }
      );
    }

    // Use the same moderation rules as voice transcripts.
    const moderation = moderateContactSharing(content);

    if (moderation.blocked) {
      await prisma.message.create({
        data: {
          enquiryId: enquiry.id,
          senderId: session.id,
          type: "TEXT",
          content: null,
          moderationStatus: "BLOCKED",
          moderationReason: moderation.reason,
        },
      });

      return NextResponse.json(
        {
          success: false,
          blocked: true,
          reason: moderation.reason,
          message:
            "For your safety, sharing phone numbers, email addresses and external contact details is not allowed. Please continue your conversation on OjaVendor.",
        },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const newMessage = await tx.message.create({
        data: {
          enquiryId: enquiry.id,
          senderId: session.id,
          type: "TEXT",
          content,
          moderationStatus: "APPROVED",
        },
        select: {
          id: true,
          senderId: true,
          type: true,
          content: true,
          moderationStatus: true,
          createdAt: true,
        },
      });

      await tx.enquiry.update({
        where: {
          id: enquiry.id,
        },
        data: {
          lastMessage: content.slice(0, 250),
          lastMessageAt: newMessage.createdAt,
        },
      });

      return newMessage;
    });

    return NextResponse.json(
      {
        success: true,
        message: "Message sent successfully.",
        data: result,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Message sending error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to send message. Please try again.",
      },
      { status: 500 }
    );
  }
}

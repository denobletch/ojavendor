
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import type { UploadApiResponse } from "cloudinary";

import cloudinary from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";
import { moderateContactSharing } from "@/lib/moderation/contact-sharing";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_AUDIO_TYPES = [
  "audio/webm",
  "audio/ogg",
  "audio/mp4",
  "audio/mpeg",
  "audio/wav",
  "audio/x-wav",
  "audio/aac",
];

const AUDIO_FORMATS: Record<string, string> = {
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/mp4": "m4a",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/aac": "aac",
};

function validateAudioSignature(
  buffer: Buffer,
  mimeType: string
): boolean {
  if (mimeType === "audio/wav" || mimeType === "audio/x-wav") {
    return (
      buffer.subarray(0, 4).toString() === "RIFF" &&
      buffer.subarray(8, 12).toString() === "WAVE"
    );
  }

  if (mimeType === "audio/mpeg") {
    return (
      buffer.subarray(0, 3).toString() === "ID3" ||
      (buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0)
    );
  }

  if (mimeType === "audio/ogg") {
    return buffer.subarray(0, 4).toString() === "OggS";
  }

  if (mimeType === "audio/webm") {
    return buffer.subarray(0, 4).equals(
      Buffer.from([0x1a, 0x45, 0xdf, 0xa3])
    );
  }

  if (mimeType === "audio/mp4") {
    return buffer.subarray(4, 8).toString() === "ftyp";
  }

  if (mimeType === "audio/aac") {
    return buffer[0] === 0xff && (buffer[1] & 0xf6) === 0xf0;
  }

  return false;
}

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

async function transcribeAudio(
  buffer: Buffer,
  mimeType: string,
  format: string
): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }

  const formData = new FormData();

  const audioBlob = new Blob(
    [new Uint8Array(buffer)],
    { type: mimeType }
  );

  formData.append("file", audioBlob, `voice.${format}`);
  formData.append("model", "gpt-4o-mini-transcribe");
  formData.append("response_format", "json");

  const response = await fetch(
    "https://api.openai.com/v1/audio/transcriptions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      body: formData,
      signal: AbortSignal.timeout(120000),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error("OpenAI transcription error:", errorText);

    throw new Error("Voice transcription failed.");
  }

  const result = await response.json();

  if (typeof result.text !== "string" || !result.text.trim()) {
    throw new Error("No speech was detected in the recording.");
  }

  return result.text.trim();
}

function uploadVoiceNote(
  buffer: Buffer,
  publicId: string,
  format: string
): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: "ojavendor/enquiry-voice-notes",
          public_id: publicId,
          resource_type: "video",
          type: "authenticated",
          overwrite: false,
          format,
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

// POST /api/enquiries/[id]/messages/voice
export async function POST(
  request: Request,
  { params }: RouteContext
) {
  let uploadedAsset: UploadApiResponse | null = null;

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

    if (enquiry.status === "CLOSED") {
      return NextResponse.json(
        { success: false, message: "This conversation is closed." },
        { status: 400 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { success: false, message: "Select a valid voice recording." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, message: "Voice recordings cannot exceed 10 MB." },
        { status: 400 }
      );
    }

    const mimeType = file.type.split(";")[0].trim().toLowerCase();

    if (!ALLOWED_AUDIO_TYPES.includes(mimeType)) {
      return NextResponse.json(
        { success: false, message: "Unsupported audio format." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    if (!validateAudioSignature(buffer, mimeType)) {
      return NextResponse.json(
        { success: false, message: "Invalid audio file content." },
        { status: 400 }
      );
    }

    const format = AUDIO_FORMATS[mimeType];

    // Transcribe before uploading or making the recording available.
    const transcript = await transcribeAudio(
      buffer,
      mimeType,
      format
    );

    // Check the transcript for contact-sharing attempts.
    const moderation = moderateContactSharing(transcript);

    if (moderation.blocked) {
      // Do not upload or deliver the prohibited recording.
      // Store only the internal moderation record.
      await prisma.message.create({
        data: {
          enquiryId: enquiry.id,
          senderId: session.id,
          type: "VOICE",
          content: null,
          transcript,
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
            "Your voice message contains contact details or external contact information. Please keep communication on OjaVendor.",
        },
        { status: 400 }
      );
    }

    // Upload only recordings that pass the initial text checks.
    const publicId = randomUUID();

    uploadedAsset = await uploadVoiceNote(
      buffer,
      publicId,
      format
    );

    // Save the recording as approved after transcription checks.
    const message = await prisma.$transaction(async (tx) => {
      const createdMessage = await tx.message.create({
        data: {
          enquiryId: enquiry.id,
          senderId: session.id,
          type: "VOICE",
          content: null,
          transcript,
          mediaUrl: uploadedAsset!.secure_url,
          publicId: uploadedAsset!.public_id,
          resourceType: uploadedAsset!.resource_type,
          format: uploadedAsset!.format ?? format,
          fileSize: file.size,
          moderationStatus: "APPROVED",
        },
        select: {
          id: true,
          senderId: true,
          type: true,
          transcript: true,
          moderationStatus: true,
          createdAt: true,
        },
      });

      await tx.enquiry.update({
        where: {
          id: enquiry.id,
        },
        data: {
          lastMessage: "Voice message",
          lastMessageAt: createdMessage.createdAt,
        },
      });

      return createdMessage;
    });

    return NextResponse.json(
      {
        success: true,
        message: "Voice message sent successfully.",
        data: message,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Voice transcription and upload error:", error);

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
        message: "Unable to process your voice message. Please try again.",
      },
      { status: 500 }
    );
  }
}


import { NextResponse } from "next/server";
import { Prisma } from "@/app/generated/prisma/client";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    // Verify the Supabase Google session on the server.
    const supabase = await createClient();

    const {
      data: { user: googleUser },
      error: authError,
    } = await supabase.auth.getUser();

    if (
      authError ||
      !googleUser ||
      !googleUser.email ||
      !googleUser.email_confirmed_at ||
      googleUser.app_metadata?.provider !== "google"
    ) {
      return NextResponse.json(
        { success: false, message: "Please authenticate with Google first." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const requiredFields = [
      "fullName",
      "businessName",
      "businessType",
      "location",
      "startingPrice",
    ];

    for (const field of requiredFields) {
      if (
        typeof body[field] !== "string" ||
        !body[field].trim()
      ) {
        return NextResponse.json(
          { success: false, message: `${field} is required.` },
          { status: 400 }
        );
      }
    }

    if (
      !Array.isArray(body.services) ||
      body.services.length === 0 ||
      !Array.isArray(body.serviceModes)
    ) {
      return NextResponse.json(
        { success: false, message: "Select your services and service modes." },
        { status: 400 }
      );
    }

    const email = googleUser.email.trim().toLowerCase();

    // Never silently convert an existing customer or admin into a vendor.
    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        role: true,
        status: true,
        vendorProfile: { select: { id: true } },
      },
    });

    if (existingUser) {
      if (existingUser.role !== "VENDOR") {
        return NextResponse.json(
          {
            success: false,
            message:
              "This Google email is already registered with another account type. Please sign in to that account.",
          },
          { status: 409 }
        );
      }

      if (existingUser.status !== "ACTIVE") {
        return NextResponse.json(
          {
            success: false,
            message: "Your account is not active. Please contact support.",
          },
          { status: 403 }
        );
      }

      if (existingUser.vendorProfile) {
        return NextResponse.json(
          {
            success: false,
            message: "A vendor application already exists for this account. Please sign in.",
          },
          { status: 409 }
        );
      }
    }

    const metadata = googleUser.user_metadata ?? {};
    const fullName = String(body.fullName).trim();

    const vendorData = {
      businessName: String(body.businessName).trim(),
      businessType: String(body.businessType),
      yearsInBusiness: String(body.yearsInBusiness || ""),
      businessDescription: String(body.businessDescription || "").trim(),
      services: body.services.map(String),
      serviceModes: body.serviceModes.map(String),
      location: String(body.location).trim(),
      startingPrice: String(body.startingPrice).trim(),
      availability: String(body.availability || ""),
      customerPolicy: String(body.customerPolicy || "").trim(),
      verificationStatus: "NOT_SUBMITTED" as const,
    };

    const user = existingUser
      ? await prisma.user.update({
          where: { id: existingUser.id },
          data: {
            fullName,
            phone: body.phone ? String(body.phone).trim() : undefined,
            vendorProfile: { create: vendorData },
          },
          select: { id: true, role: true, status: true },
        })
      : await prisma.user.create({
          data: {
            fullName:
              fullName ||
              String(metadata.full_name || metadata.name || email.split("@")[0]),
            email,
            phone: body.phone ? String(body.phone).trim() : null,
            passwordHash: null,
            role: "VENDOR",
            vendorProfile: { create: vendorData },
          },
          select: { id: true, role: true, status: true },
        });

    const secret = process.env.SESSION_SECRET;

    if (!secret) {
      throw new Error("SESSION_SECRET is not configured.");
    }

    const { SignJWT } = await import("jose");

    const token = await new SignJWT({
      role: user.role.toLowerCase(),
    })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(user.id)
      .setIssuedAt()
      .setExpirationTime("7d")
      .sign(new TextEncoder().encode(secret));

    const response = NextResponse.json({
      success: true,
      message: "Vendor account created successfully.",
      redirectTo: "/dashboard/vendor",
    });

    response.cookies.set("ojavendor-session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Google vendor registration error:", error);

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { success: false, message: "This email or phone number is already registered." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Unable to create your vendor account. Please try again." },
      { status: 500 }
    );
  }
}

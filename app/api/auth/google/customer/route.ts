
import { NextResponse } from "next/server";
import { SignJWT } from "jose";
import { Prisma } from "@/app/generated/prisma/client";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

const secret = process.env.SESSION_SECRET;

if (!secret) {
  throw new Error("SESSION_SECRET is not configured.");
}

const secretKey = new TextEncoder().encode(secret);

export async function POST() {
  try {
    // Verify the Supabase session on the server.
    const supabase = await createClient();

    const {
      data: { user: googleUser },
      error,
    } = await supabase.auth.getUser();

    if (error || !googleUser || !googleUser.email) {
      return NextResponse.json(
        { message: "Please authenticate with Google first." },
        { status: 401 }
      );
    }

    if (!googleUser.email_confirmed_at) {
      return NextResponse.json(
        { message: "Your Google email address is not verified." },
        { status: 403 }
      );
    }

    const email = googleUser.email.trim().toLowerCase();

    const metadata = googleUser.user_metadata ?? {};

    const fullName =
      metadata.full_name ||
      metadata.name ||
      [metadata.given_name, metadata.family_name]
        .filter(Boolean)
        .join(" ") ||
      email.split("@")[0];

    // Find an existing OjaVendor account.
    let user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        role: true,
        status: true,
      },
    });

    if (user) {
      if (user.role !== "CUSTOMER") {
        return NextResponse.json(
          {
            message:
              "This Google email is already registered with a different account type. Please sign in using your existing account.",
          },
          { status: 409 }
        );
      }

      if (user.status !== "ACTIVE") {
        return NextResponse.json(
          {
            message:
              "Your OjaVendor account is not active. Please contact support.",
          },
          { status: 403 }
        );
      }

      // Ensure the customer profile exists.
      await prisma.customerProfile.upsert({
        where: { userId: user.id },
        create: { userId: user.id },
        update: {},
      });
    } else {
      // Create a Google-only customer account.
      user = await prisma.user.create({
        data: {
          fullName: String(fullName).trim(),
          email,
          passwordHash: null,
          role: "CUSTOMER",
          customerProfile: {
            create: {},
          },
        },
        select: {
          id: true,
          role: true,
          status: true,
        },
      });
    }

    const token = await new SignJWT({
      role: user.role.toLowerCase(),
    })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(user.id)
      .setIssuedAt()
      .setExpirationTime("7d")
      .sign(secretKey);

    const response = NextResponse.json({
      message: "Google customer authentication successful.",
      redirectTo: "/dashboard/customer",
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
    console.error("Google customer registration error:", error);

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { message: "An account with this email already exists." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Unable to create your Google account. Please try again." },
      { status: 500 }
    );
  }
}

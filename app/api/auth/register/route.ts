
import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { z } from "zod";
import { Prisma } from "@/app/generated/prisma/client";
import { SignJWT } from "jose";
import { prisma } from "@/lib/prisma";

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  role: z.enum(["customer", "vendor"]),
  phone: z.string().trim().optional(),

  businessName: z.string().trim().optional(),
  businessType: z.string().optional(),
  yearsInBusiness: z.string().optional(),
  businessDescription: z.string().optional(),

  services: z.array(z.string()).optional(),
  serviceModes: z.array(z.string()).optional(),
  location: z.string().optional(),

  startingPrice: z.string().optional(),
  availability: z.string().optional(),
  customerPolicy: z.string().optional(),
});

const secret = process.env.SESSION_SECRET;

if (!secret) {
  throw new Error("SESSION_SECRET is not configured.");
}

const secretKey = new TextEncoder().encode(secret);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = registerSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          message:
            result.error.issues[0]?.message ?? "Invalid information.",
        },
        { status: 400 }
      );
    }

    const data = result.data;
    const normalizedEmail = data.email.toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          message:
            "An account with this email already exists. Please sign in.",
        },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    const user = await prisma.user.create({
      data: {
        fullName: data.fullName,
        email: normalizedEmail,
        phone: data.phone || undefined,
        passwordHash,
        role: data.role === "vendor" ? "VENDOR" : "CUSTOMER",

        ...(data.role === "customer"
          ? {
              customerProfile: {
                create: {},
              },
            }
          : {
              vendorProfile: {
                create: {
                  businessName: data.businessName || null,
                  businessType: data.businessType || null,
                  yearsInBusiness: data.yearsInBusiness || null,
                  businessDescription:
                    data.businessDescription || null,
                  services: data.services || [],
                  serviceModes: data.serviceModes || [],
                  location: data.location || null,
                  startingPrice: data.startingPrice || null,
                  availability: data.availability || null,
                  customerPolicy: data.customerPolicy || null,
                  verificationStatus: "PENDING",
                },
              },
            }),
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        vendorProfile: {
          select: {
            id: true,
            verificationStatus: true,
          },
        },
      },
    });

    // Create an authenticated session for the newly registered user.
    const token = await new SignJWT({
      role: user.role.toLowerCase(),
    })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(user.id)
      .setIssuedAt()
      .setExpirationTime("7d")
      .sign(secretKey);

    const response = NextResponse.json(
      {
        message: "Account and vendor application created successfully.",
        user,
      },
      { status: 201 }
    );

    // Store the session securely in an HTTP-only cookie.
    response.cookies.set("ojavendor-session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Registration error:", error);

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          message:
            "This email or phone number is already registered.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        message: "Something went wrong. Please try again.",
      },
      { status: 500 }
    );
  }
}


import { NextResponse } from "next/server";
import { SignJWT } from "jose";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

const secret = process.env.SESSION_SECRET;

if (!secret) {
  throw new Error("SESSION_SECRET is not configured.");
}

const secretKey = new TextEncoder().encode(secret);

const allowedNextPaths = [
  "/auth/signup",
  "/auth/signup/customer",
  "/auth/signup/vendor",
];

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const requestedNext = requestUrl.searchParams.get("next");

  const nextPath =
    requestedNext && allowedNextPaths.includes(requestedNext)
      ? requestedNext
      : null;

  const loginUrl = new URL("/auth", requestUrl.origin);

  try {
    if (!code) {
      loginUrl.searchParams.set("error", "Google authentication was cancelled.");
      return NextResponse.redirect(loginUrl);
    }

    const supabase = await createClient();

    const { error: exchangeError } =
      await supabase.auth.exchangeCodeForSession(code);

    if (exchangeError) {
      console.error("Google OAuth exchange error:", exchangeError.message);

      loginUrl.searchParams.set(
        "error",
        "Unable to complete Google authentication."
      );

      return NextResponse.redirect(loginUrl);
    }

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user || !user.email || !user.email_confirmed_at) {
      loginUrl.searchParams.set(
        "error",
        "We could not verify your Google account."
      );

      return NextResponse.redirect(loginUrl);
    }

    // Vendor and customer registration must finish through
    // their respective application forms.
    if (nextPath) {
      return NextResponse.redirect(
        new URL(nextPath, requestUrl.origin)
      );
    }

    // Google login: find the existing OjaVendor account.
    const normalizedEmail = user.email.toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: {
        id: true,
        role: true,
        status: true,
      },
    });

    if (!existingUser) {
      const signupUrl = new URL("/auth/signup", requestUrl.origin);

      signupUrl.searchParams.set(
        "error",
        "No OjaVendor account exists with this Google email. Please create an account first."
      );

      return NextResponse.redirect(signupUrl);
    }

    if (existingUser.status !== "ACTIVE") {
      loginUrl.searchParams.set(
        "error",
        "Your OjaVendor account is not active. Please contact support."
      );

      return NextResponse.redirect(loginUrl);
    }

    // Create the same OjaVendor session used by password login.
    const token = await new SignJWT({
      role: existingUser.role.toLowerCase(),
    })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(existingUser.id)
      .setIssuedAt()
      .setExpirationTime("7d")
      .sign(secretKey);

    const dashboard =
      existingUser.role === "ADMIN"
        ? "/dashboard/admin"
        : existingUser.role === "VENDOR"
          ? "/dashboard/vendor"
          : "/dashboard/customer";

    const response = NextResponse.redirect(
      new URL(dashboard, requestUrl.origin)
    );

    response.cookies.set("ojavendor-session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Google callback error:", error);

    loginUrl.searchParams.set(
      "error",
      "Something went wrong during Google authentication."
    );

    return NextResponse.redirect(loginUrl);
  }
}

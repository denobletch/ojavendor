
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";

const secret = process.env.SESSION_SECRET;

if (!secret) {
  throw new Error("SESSION_SECRET is not configured.");
}

const secretKey = new TextEncoder().encode(secret);

export async function getSession() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("ojavendor-session")?.value;

    if (!token) {
      return null;
    }

    const { payload } = await jwtVerify(token, secretKey);

    if (
      typeof payload.sub !== "string" ||
      typeof payload.role !== "string"
    ) {
      return null;
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        status: true,
      },
    });

    if (!user || user.status !== "ACTIVE") {
      return null;
    }

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role.toLowerCase(),
    };
  } catch {
    return null;
  }
}

export async function getVendorSession() {
  const session = await getSession();

  if (!session) {
    return {
      session: null,
      error: "UNAUTHENTICATED" as const,
    };
  }

  if (session.role !== "vendor") {
    return {
      session: null,
      error: "FORBIDDEN" as const,
    };
  }

  return {
    session,
    error: null,
  };
}

export async function getAdminSession() {
  const session = await getSession();

  if (!session) {
    return {
      session: null,
      error: "UNAUTHENTICATED" as const,
    };
  }

  if (session.role !== "admin") {
    return {
      session: null,
      error: "FORBIDDEN" as const,
    };
  }

  return {
    session,
    error: null,
  };
}

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "@/lib/db";
import type { UserRole, UserSession } from "@/lib/types";

export const SESSION_COOKIE_NAME = "bela_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const JWT_ISSUER = "bela-homes";
const JWT_AUDIENCE = "bela-homes-web";

function getSecretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "SESSION_SECRET environment variable must be set and at least 32 characters in production."
      );
    }
    // Development-only fallback so local boot doesn't crash before .env is configured
    return new TextEncoder().encode(
      "dev-only-insecure-fallback-secret-replace-in-env-32chars"
    );
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export async function verifyPassword(
  plain: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

interface SessionPayload {
  sub: string;
  role: UserRole;
  iat?: number;
}

export async function signSessionToken(
  userId: string,
  role: UserRole
): Promise<string> {
  return new SignJWT({ role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });
    if (
      typeof payload.sub !== "string" ||
      (payload.role !== "user" && payload.role !== "staff")
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      role: payload.role,
      iat: payload.iat,
    };
  } catch {
    return null;
  }
}

export function attachSessionCookie(res: NextResponse, token: string): void {
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<UserSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload) return null;

  try {
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        title: true,
      },
    });
    if (!user) return null;

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      title: user.title,
      signedInAt: payload.iat
        ? new Date(payload.iat * 1000).toISOString()
        : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export async function requireAuth(): Promise<
  { user: UserSession } | { response: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      response: NextResponse.json(
        { error: "Authentication required. Please sign in." },
        { status: 401 }
      ),
    };
  }
  return { user };
}

export async function requireStaff(): Promise<
  { user: UserSession } | { response: NextResponse }
> {
  const auth = await requireAuth();
  if ("response" in auth) return auth;
  if (auth.user.role !== "staff") {
    return {
      response: NextResponse.json(
        { error: "Forbidden. Staff privileges required." },
        { status: 403 }
      ),
    };
  }
  return auth;
}

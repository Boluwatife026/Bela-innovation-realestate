import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  attachSessionCookie,
  hashPassword,
  signSessionToken,
} from "@/lib/auth";
import { registerSchema } from "@/lib/validation";
import {
  checkRateLimit,
  csrfErrorResponse,
  isDatabaseError,
  jsonError,
  rateLimitResponse,
  verifySameOrigin,
} from "@/lib/security";

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) return csrfErrorResponse();

  const rl = checkRateLimit(req, "auth:register", 10, 15 * 60 * 1000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid input.", 400);
  }

  const { name, email, password } = parsed.data;

  try {
    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existing) {
      return jsonError("An account with this email already exists.", 409);
    }

    const passwordHash = await hashPassword(password);
    // Security: Never accept role from client input on registration.
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "user",
        title: "Registered Client",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        title: true,
      },
    });

    const token = await signSessionToken(user.id, user.role);
    const res = NextResponse.json(
      {
        user: {
          ...user,
          signedInAt: new Date().toISOString(),
        },
      },
      { status: 201 }
    );
    attachSessionCookie(res, token);
    return res;
  } catch (err) {
    if (isDatabaseError(err)) {
      return jsonError("Database is not connected yet. Configure DATABASE_URL in .env.", 503);
    }
    console.error("Register error:", err);
    return jsonError("Unable to create account right now.", 500);
  }
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  attachSessionCookie,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { loginSchema } from "@/lib/validation";
import {
  checkRateLimit,
  csrfErrorResponse,
  getClientIp,
  isDatabaseError,
  jsonError,
  rateLimitResponse,
  verifySameOrigin,
} from "@/lib/security";

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) return csrfErrorResponse();

  const rl = checkRateLimit(req, "auth:login", 10, 15 * 60 * 1000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid email or password.", 400);
  }

  const { email, password, role } = parsed.data;

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
        role: true,
        title: true,
      },
    });

    // Generic error prevents user/role enumeration
    if (!user) {
      return jsonError("Invalid email or password.", 401);
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid || (role && user.role !== role)) {
      return jsonError("Invalid email or password.", 401);
    }

    if (user.role === "staff") {
      await prisma.auditLog.create({
        data: {
          actor: user.name,
          role: "Staff",
          action: "STAFF_LOGIN",
          propertyId: "-",
          details: `${user.name} signed into the Staff Portal.`,
          ipAddress: getClientIp(req),
        },
      });
    }

    const token = await signSessionToken(user.id, user.role);
    const res = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        title: user.title,
        signedInAt: new Date().toISOString(),
      },
    });
    attachSessionCookie(res, token);
    return res;
  } catch (err) {
    if (isDatabaseError(err)) {
      return jsonError("Database is not connected yet. Configure DATABASE_URL in .env.", 503);
    }
    console.error("Login error:", err);
    return jsonError("Unable to sign in right now.", 500);
  }
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { toggleSavedSchema } from "@/lib/validation";
import {
  checkRateLimit,
  csrfErrorResponse,
  isDatabaseError,
  jsonError,
  rateLimitResponse,
  verifySameOrigin,
} from "@/lib/security";

export async function GET() {
  const auth = await requireAuth();
  if ("response" in auth) return auth.response;

  try {
    const rows = await prisma.savedProperty.findMany({
      where: { userId: auth.user.id },
      select: { propertyId: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({
      savedIds: rows.map((r) => r.propertyId),
    });
  } catch (err) {
    if (isDatabaseError(err)) {
      return jsonError("Database is not connected yet.", 503);
    }
    return jsonError("Unable to load saved properties.", 500);
  }
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) return csrfErrorResponse();

  const rl = checkRateLimit(req, "saved:toggle", 60, 60 * 1000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  const auth = await requireAuth();
  if ("response" in auth) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = toggleSavedSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid property ID.", 400);
  }

  const { propertyId } = parsed.data;

  try {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      select: { id: true, verificationStatus: true },
    });
    if (!property || property.verificationStatus !== "verified") {
      return jsonError("Property not found.", 404);
    }

    const existing = await prisma.savedProperty.findUnique({
      where: {
        userId_propertyId: {
          userId: auth.user.id,
          propertyId,
        },
      },
    });

    if (existing) {
      await prisma.savedProperty.delete({ where: { id: existing.id } });
    } else {
      await prisma.savedProperty.create({
        data: {
          userId: auth.user.id,
          propertyId,
        },
      });
    }

    const rows = await prisma.savedProperty.findMany({
      where: { userId: auth.user.id },
      select: { propertyId: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      saved: !existing,
      savedIds: rows.map((r) => r.propertyId),
    });
  } catch (err) {
    if (isDatabaseError(err)) {
      return jsonError("Database is not connected yet.", 503);
    }
    return jsonError("Unable to update saved list.", 500);
  }
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, requireAuth } from "@/lib/auth";
import { createPropertySchema } from "@/lib/validation";
import {
  checkRateLimit,
  csrfErrorResponse,
  getClientIp,
  isDatabaseError,
  jsonError,
  rateLimitResponse,
  serializeProperty,
  verifySameOrigin,
} from "@/lib/security";

export async function GET(req: NextRequest) {
  try {
    const includeAll = req.nextUrl.searchParams.get("includeAll") === "true";
    let isStaff = false;

    if (includeAll) {
      const user = await getCurrentUser();
      isStaff = user?.role === "staff";
    }

    const properties = await prisma.property.findMany({
      where: isStaff ? {} : { verificationStatus: "verified" },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      properties: properties.map(serializeProperty),
    });
  } catch (err) {
    if (isDatabaseError(err)) {
      return jsonError("Database is not connected yet.", 503);
    }
    console.error("GET /api/properties error:", err);
    return jsonError("Unable to load properties.", 500);
  }
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) return csrfErrorResponse();

  const rl = checkRateLimit(req, "properties:create", 20, 60 * 1000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  const auth = await requireAuth();
  if ("response" in auth) return auth.response;
  const { user } = auth;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = createPropertySchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid property data.", 400);
  }

  const data = parsed.data;
  const isStaff = user.role === "staff";
  // Security: Only staff can publish immediately as verified; clients always enter pending queue.
  const verifyNow = isStaff && Boolean(data.publishVerified);

  try {
    const existingIds = await prisma.property.findMany({
      select: { id: true },
    });
    const maxNum = existingIds.reduce((max, row) => {
      const num = Number(row.id.replace(/\D/g, "")) || 0;
      return Math.max(max, num);
    }, 100);
    const newId = `BH-${maxNum + 1}`;

    const created = await prisma.property.create({
      data: {
        id: newId,
        title: data.title,
        listingType: data.listingType,
        category: data.category,
        price: BigInt(Math.round(data.price)),
        pricePeriod: data.pricePeriod,
        city: data.city,
        neighborhood: data.neighborhood,
        address: data.address,
        lat: data.lat,
        lng: data.lng,
        bedrooms: data.bedrooms,
        bathrooms: data.bathrooms,
        areaSqft: data.areaSqft,
        availability: "Available",
        verificationStatus: verifyNow ? "verified" : "pending",
        verifiedBy: verifyNow ? `${user.name} (${user.title})` : null,
        verifiedAt: verifyNow ? new Date() : null,
        verificationNote: verifyNow
          ? "Verified & published by Bela staff."
          : "Submitted to Bela Homes verification queue.",
        images: data.images,
        amenities: data.amenities,
        description: data.description,
        landlordName: data.landlordName || user.name,
        landlordVerified: verifyNow,
        createdBy: user.name,
        ownerId: user.id,
      },
    });

    await prisma.auditLog.create({
      data: {
        actor: user.name,
        role: isStaff ? "Staff" : "User",
        action: verifyNow ? "PROPERTY_POSTED_VERIFIED" : "PROPERTY_SUBMITTED",
        propertyId: created.id,
        details: `Posted ${created.title} (${created.neighborhood}, ${created.city}).`,
        ipAddress: getClientIp(req),
      },
    });

    return NextResponse.json(
      { property: serializeProperty(created) },
      { status: 201 }
    );
  } catch (err) {
    if (isDatabaseError(err)) {
      return jsonError("Database is not connected yet.", 503);
    }
    console.error("POST /api/properties error:", err);
    return jsonError("Unable to create property.", 500);
  }
}

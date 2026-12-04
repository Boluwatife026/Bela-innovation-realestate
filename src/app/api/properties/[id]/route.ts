import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, requireStaff } from "@/lib/auth";
import { updatePropertySchema } from "@/lib/validation";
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

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  try {
    const property = await prisma.property.findUnique({ where: { id } });
    if (!property) {
      return jsonError("Property not found.", 404);
    }

    if (property.verificationStatus !== "verified") {
      const user = await getCurrentUser();
      if (user?.role !== "staff") {
        return jsonError("Property not found.", 404);
      }
    }

    return NextResponse.json({ property: serializeProperty(property) });
  } catch (err) {
    if (isDatabaseError(err)) {
      return jsonError("Database is not connected yet.", 503);
    }
    return jsonError("Unable to load property.", 500);
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  if (!verifySameOrigin(req)) return csrfErrorResponse();

  const rl = checkRateLimit(req, "properties:update", 30, 60 * 1000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  const auth = await requireStaff();
  if ("response" in auth) return auth.response;
  const { user } = auth;

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = updatePropertySchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid update payload.", 400);
  }

  const updates = parsed.data;

  try {
    const existing = await prisma.property.findUnique({ where: { id } });
    if (!existing) {
      return jsonError("Property not found.", 404);
    }

    const updateData: Record<string, unknown> = {};
    if (updates.title !== undefined) updateData.title = updates.title;
    if (updates.listingType !== undefined) updateData.listingType = updates.listingType;
    if (updates.category !== undefined) updateData.category = updates.category;
    if (updates.price !== undefined) updateData.price = BigInt(Math.round(updates.price));
    if (updates.pricePeriod !== undefined) updateData.pricePeriod = updates.pricePeriod;
    if (updates.city !== undefined) updateData.city = updates.city;
    if (updates.neighborhood !== undefined) updateData.neighborhood = updates.neighborhood;
    if (updates.address !== undefined) updateData.address = updates.address;
    if (updates.lat !== undefined) updateData.lat = updates.lat;
    if (updates.lng !== undefined) updateData.lng = updates.lng;
    if (updates.bedrooms !== undefined) updateData.bedrooms = updates.bedrooms;
    if (updates.bathrooms !== undefined) updateData.bathrooms = updates.bathrooms;
    if (updates.areaSqft !== undefined) updateData.areaSqft = updates.areaSqft;
    if (updates.availability !== undefined) updateData.availability = updates.availability;
    if (updates.images !== undefined) updateData.images = updates.images;
    if (updates.amenities !== undefined) updateData.amenities = updates.amenities;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.verificationNote !== undefined) {
      updateData.verificationNote = updates.verificationNote;
    }

    if (updates.verificationStatus !== undefined) {
      updateData.verificationStatus = updates.verificationStatus;
      updateData.landlordVerified = updates.verificationStatus === "verified";
      updateData.verifiedBy =
        updates.verificationStatus === "verified"
          ? `${user.name} (${user.title})`
          : null;
      updateData.verifiedAt =
        updates.verificationStatus === "verified" ? new Date() : null;
    }

    const updated = await prisma.property.update({
      where: { id },
      data: updateData,
    });

    let action = "PROPERTY_EDITED";
    let details = `Updated ${updated.title} (${updated.neighborhood}, ${updated.city}).`;
    if (updates.verificationStatus === "verified") {
      action = "PROPERTY_VERIFIED";
      details = `Verified & published ${id}: ${updated.verificationNote}`;
    } else if (updates.verificationStatus === "rejected") {
      action = "PROPERTY_REJECTED";
      details = `Rejected ${id}: ${updated.verificationNote}`;
    } else if (updates.availability && Object.keys(updates).length === 1) {
      action = "AVAILABILITY_CHANGED";
      details = `Updated availability for ${id} to ${updates.availability}.`;
    }

    await prisma.auditLog.create({
      data: {
        actor: user.name,
        role: "Staff",
        action,
        propertyId: id,
        details,
        ipAddress: getClientIp(req),
      },
    });

    return NextResponse.json({ property: serializeProperty(updated) });
  } catch (err) {
    if (isDatabaseError(err)) {
      return jsonError("Database is not connected yet.", 503);
    }
    console.error(`PATCH /api/properties/${id} error:`, err);
    return jsonError("Unable to update property.", 500);
  }
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  if (!verifySameOrigin(req)) return csrfErrorResponse();

  const rl = checkRateLimit(req, "properties:delete", 20, 60 * 1000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  const auth = await requireStaff();
  if ("response" in auth) return auth.response;
  const { user } = auth;

  const { id } = await context.params;

  try {
    const existing = await prisma.property.findUnique({ where: { id } });
    if (!existing) {
      return jsonError("Property not found.", 404);
    }

    await prisma.property.delete({ where: { id } });

    await prisma.auditLog.create({
      data: {
        actor: user.name,
        role: "Staff",
        action: "PROPERTY_DELETED",
        propertyId: id,
        details: `Removed listing ${id} (${existing.title}).`,
        ipAddress: getClientIp(req),
      },
    });

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    if (isDatabaseError(err)) {
      return jsonError("Database is not connected yet.", 503);
    }
    console.error(`DELETE /api/properties/${id} error:`, err);
    return jsonError("Unable to delete property.", 500);
  }
}

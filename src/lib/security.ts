import { NextRequest, NextResponse } from "next/server";
import type { Property as PrismaProperty } from "@prisma/client";
import type {
  AvailabilityStatus,
  ListingType,
  Property,
  PropertyCategory,
  VerificationStatus,
} from "@/lib/types";

// ── In-memory sliding-window rate limiter ──
// For multi-instance production deployments, swap backing store to Redis / Upstash.
interface RateEntry {
  timestamps: number[];
}

const rateBuckets = new Map<string, RateEntry>();
const MAX_BUCKETS = 10_000;

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "127.0.0.1";
}

export function checkRateLimit(
  req: NextRequest,
  bucketName: string,
  limit: number,
  windowMs: number
): { allowed: true } | { allowed: false; retryAfterSec: number } {
  const ip = getClientIp(req);
  const key = `${bucketName}:${ip}`;
  const now = Date.now();
  const cutoff = now - windowMs;

  if (rateBuckets.size > MAX_BUCKETS) {
    rateBuckets.clear();
  }

  const entry = rateBuckets.get(key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((t) => t > cutoff);

  if (entry.timestamps.length >= limit) {
    const oldest = entry.timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    rateBuckets.set(key, entry);
    return { allowed: false, retryAfterSec };
  }

  entry.timestamps.push(now);
  rateBuckets.set(key, entry);
  return { allowed: true };
}

export function rateLimitResponse(retryAfterSec: number) {
  return NextResponse.json(
    {
      error: "Too many requests. Please wait a moment and try again.",
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSec),
      },
    }
  );
}

// ── Same-Origin CSRF Guard for mutating API routes ──
export function verifySameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) {
    // Non-browser clients or same-origin requests without Origin header
    return true;
  }
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (!host) return false;
  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}

export function csrfErrorResponse() {
  return NextResponse.json(
    { error: "Cross-origin request blocked." },
    { status: 403 }
  );
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function isDatabaseError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const name = (err as { name?: string }).name || "";
  const code = (err as { code?: string }).code || "";
  return (
    name.includes("PrismaClientInitializationError") ||
    name.includes("PrismaClientRustPanicError") ||
    code === "P1001" ||
    code === "P1000" ||
    code === "P1003"
  );
}

export function serializeProperty(p: PrismaProperty): Property {
  return {
    id: p.id,
    title: p.title,
    listingType: p.listingType as ListingType,
    category: p.category as PropertyCategory,
    price: Number(p.price),
    pricePeriod: p.pricePeriod as Property["pricePeriod"],
    city: p.city as Property["city"],
    neighborhood: p.neighborhood,
    address: p.address,
    lat: p.lat,
    lng: p.lng,
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    areaSqft: p.areaSqft,
    availability: p.availability as AvailabilityStatus,
    verificationStatus: p.verificationStatus as VerificationStatus,
    verifiedBy: p.verifiedBy,
    verifiedAt: p.verifiedAt ? p.verifiedAt.toISOString() : null,
    verificationNote: p.verificationNote,
    images: p.images,
    amenities: p.amenities,
    description: p.description,
    landlordName: p.landlordName,
    landlordVerified: p.landlordVerified,
    createdAt: p.createdAt.toISOString(),
    createdBy: p.createdBy,
  };
}

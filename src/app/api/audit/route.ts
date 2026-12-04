import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/auth";
import { isDatabaseError, jsonError } from "@/lib/security";

export async function GET() {
  const auth = await requireStaff();
  if ("response" in auth) return auth.response;

  try {
    const logs = await prisma.auditLog.findMany({
      orderBy: { timestamp: "desc" },
      take: 200,
    });

    return NextResponse.json(
      {
        auditLogs: logs.map((l) => ({
          id: l.id,
          timestamp: l.timestamp.toISOString(),
          actor: l.actor,
          role: l.role as "Staff" | "User",
          action: l.action,
          propertyId: l.propertyId,
          details: l.details,
        })),
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (err) {
    if (isDatabaseError(err)) {
      return jsonError("Database is not connected yet.", 503);
    }
    return jsonError("Unable to load audit logs.", 500);
  }
}

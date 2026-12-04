import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie, getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  csrfErrorResponse,
  getClientIp,
  verifySameOrigin,
} from "@/lib/security";

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) return csrfErrorResponse();

  try {
    const user = await getCurrentUser();
    if (user?.role === "staff") {
      await prisma.auditLog.create({
        data: {
          actor: user.name,
          role: "Staff",
          action: "STAFF_LOGOUT",
          propertyId: "-",
          details: `${user.name} signed out.`,
          ipAddress: getClientIp(req),
        },
      });
    }
  } catch {
    // Still clear cookie even if audit write fails
  }

  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { createThreadSchema } from "@/lib/validation";
import {
  checkRateLimit,
  csrfErrorResponse,
  isDatabaseError,
  jsonError,
  rateLimitResponse,
  verifySameOrigin,
} from "@/lib/security";

function formatMsgTime(date: Date): string {
  return date.toLocaleTimeString("en-NG", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export async function GET() {
  const auth = await requireAuth();
  if ("response" in auth) return auth.response;

  try {
    const threads = await prisma.chatThread.findMany({
      where: auth.user.role === "staff" ? {} : { userId: auth.user.id },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json({
      threads: threads.map((t) => ({
        id: t.id,
        propertyId: t.propertyId,
        propertyTitle: t.propertyTitle,
        neighborhood: t.neighborhood,
        contactName: t.contactName,
        contactRole: t.contactRole,
        verified: t.verified,
        messages: t.messages.map((m) => ({
          id: m.id,
          sender: m.sender,
          text: m.text,
          timestamp: formatMsgTime(m.createdAt),
        })),
      })),
    });
  } catch (err) {
    if (isDatabaseError(err)) {
      return jsonError("Database is not connected yet.", 503);
    }
    return jsonError("Unable to load conversations.", 500);
  }
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) return csrfErrorResponse();

  const rl = checkRateLimit(req, "threads:create", 20, 60 * 1000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  const auth = await requireAuth();
  if ("response" in auth) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = createThreadSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid request.", 400);
  }

  const { propertyId, initialMessage } = parsed.data;

  try {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });
    if (!property || property.verificationStatus !== "verified") {
      return jsonError("Property not found.", 404);
    }

    let thread = await prisma.chatThread.findFirst({
      where: {
        userId: auth.user.id,
        propertyId: property.id,
      },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });

    if (!thread) {
      thread = await prisma.chatThread.create({
        data: {
          userId: auth.user.id,
          propertyId: property.id,
          propertyTitle: property.title,
          neighborhood: `${property.neighborhood}, ${property.city}`,
          messages: {
            create: [
              {
                sender: "user",
                text:
                  initialMessage ||
                  `Hi, I would like to book an inspection for ${property.title} (${property.id}).`,
              },
              {
                sender: "agent",
                text: `Received! A Bela Homes advisor will confirm your viewing window for ${property.address} shortly.`,
              },
            ],
          },
        },
        include: { messages: { orderBy: { createdAt: "asc" } } },
      });
    } else if (initialMessage) {
      await prisma.chatMessage.create({
        data: {
          threadId: thread.id,
          sender: "user",
          text: initialMessage,
        },
      });
      thread = await prisma.chatThread.findUniqueOrThrow({
        where: { id: thread.id },
        include: { messages: { orderBy: { createdAt: "asc" } } },
      });
    }

    return NextResponse.json(
      {
        thread: {
          id: thread.id,
          propertyId: thread.propertyId,
          propertyTitle: thread.propertyTitle,
          neighborhood: thread.neighborhood,
          contactName: thread.contactName,
          contactRole: thread.contactRole,
          verified: thread.verified,
          messages: thread.messages.map((m) => ({
            id: m.id,
            sender: m.sender,
            text: m.text,
            timestamp: formatMsgTime(m.createdAt),
          })),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (isDatabaseError(err)) {
      return jsonError("Database is not connected yet.", 503);
    }
    return jsonError("Unable to open inspection thread.", 500);
  }
}

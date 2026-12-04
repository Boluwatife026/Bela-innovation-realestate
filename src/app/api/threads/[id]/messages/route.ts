import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { sendMessageSchema } from "@/lib/validation";
import {
  checkRateLimit,
  csrfErrorResponse,
  isDatabaseError,
  jsonError,
  rateLimitResponse,
  verifySameOrigin,
} from "@/lib/security";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(req: NextRequest, context: RouteContext) {
  if (!verifySameOrigin(req)) return csrfErrorResponse();

  const rl = checkRateLimit(req, "messages:send", 40, 60 * 1000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  const auth = await requireAuth();
  if ("response" in auth) return auth.response;

  const { id: threadId } = await context.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = sendMessageSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid message.", 400);
  }

  try {
    const thread = await prisma.chatThread.findUnique({
      where: { id: threadId },
      select: { id: true, userId: true },
    });
    if (!thread) {
      return jsonError("Conversation not found.", 404);
    }

    // Security: Prevent IDOR — only thread owner or staff may post in a thread
    if (auth.user.role !== "staff" && thread.userId !== auth.user.id) {
      return jsonError("Forbidden.", 403);
    }

    const msg = await prisma.chatMessage.create({
      data: {
        threadId: thread.id,
        sender: auth.user.role === "staff" ? "agent" : "user",
        text: parsed.data.text,
      },
    });

    await prisma.chatThread.update({
      where: { id: thread.id },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json(
      {
        message: {
          id: msg.id,
          sender: msg.sender,
          text: msg.text,
          timestamp: msg.createdAt.toLocaleTimeString("en-NG", {
            hour: "numeric",
            minute: "2-digit",
          }),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (isDatabaseError(err)) {
      return jsonError("Database is not connected yet.", 503);
    }
    return jsonError("Unable to send message.", 500);
  }
}

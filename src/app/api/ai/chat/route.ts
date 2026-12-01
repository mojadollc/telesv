import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { detectInjection, sanitizeUserInput } from "@/lib/ai/safety";
import { handlePublicModule } from "@/lib/ai/modules/public";
import { handleSalesModule } from "@/lib/ai/modules/sales";
import { handleClientModule } from "@/lib/ai/modules/client";
import { handleRecruitmentModule } from "@/lib/ai/modules/recruitment";
import { handleManagementModule } from "@/lib/ai/modules/management";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";
import type { AiModule, AiMessage } from "@/lib/ai/types";

const bodySchema = z.object({
  message: z.string().min(1).max(4000),
  module: z.enum(["PUBLIC", "SALES", "CLIENT", "RECRUITMENT", "MANAGEMENT"]),
  conversationId: z.string().optional(),
});

// Map module to required permission
const MODULE_PERMISSIONS: Record<AiModule, string | null> = {
  PUBLIC: null, // public — no auth required
  SALES: "leads:read",
  CLIENT: "clients:read",
  RECRUITMENT: "applications:read",
  MANAGEMENT: "analytics:read",
};

export async function POST(req: NextRequest) {
  const session = await getApiSession();
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";

  // Rate limit: 10 req/min per IP for authenticated, 5/min for public
  const rlLimit = session ? 10 : 5;
  if (!rateLimit(getRateLimitKey(ip, "ai-chat"), rlLimit, 60 * 1000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { message, module, conversationId } = parsed.data;

  // Permission check (PUBLIC module allows unauthenticated)
  const requiredPerm = MODULE_PERMISSIONS[module];
  if (requiredPerm && (!session || !can(session.role as any, requiredPerm as any))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // For authenticated modules, enforce org isolation
  const organizationId = session?.organizationId ?? "public";
  const userId = session?.userId ?? "anonymous";

  // Prompt injection detection
  const injection = detectInjection(message);
  const safeMessage = sanitizeUserInput(message);

  // Load AI settings
  let aiSettings = organizationId !== "public"
    ? await prisma.aiSetting.findUnique({ where: { organizationId } })
    : null;

  // Check module is enabled
  if (aiSettings) {
    const moduleKey = `module${module.charAt(0) + module.slice(1).toLowerCase()}` as keyof typeof aiSettings;
    if (!aiSettings.enabled || aiSettings[moduleKey] === false) {
      return NextResponse.json({ error: "AI module is disabled" }, { status: 403 });
    }
  }

  const providerName = aiSettings?.provider ?? "openai";
  const modelName = aiSettings?.model ?? "gpt-4o-mini";

  // Resolve or create conversation
  let convId = conversationId;
  if (!convId && organizationId !== "public") {
    const conv = await prisma.aiConversation.create({
      data: {
        organizationId,
        userId,
        module,
        title: safeMessage.slice(0, 60),
      },
    });
    convId = conv.id;
  }

  // Load conversation history — verify ownership to prevent IDOR
  let history: AiMessage[] = [];
  if (convId) {
    const conv = await prisma.aiConversation.findFirst({
      where: {
        id: convId,
        ...(organizationId !== "public" ? { organizationId, userId } : {}),
      },
      include: {
        messages: { orderBy: { createdAt: "asc" }, take: 20 },
      },
    });
    if (!conv) return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    history = conv.messages.map((m: { role: string; content: string }) => ({ role: m.role as AiMessage["role"], content: m.content }));
  }

  // Route to module handler
  const ctx = { userId, organizationId, role: session?.role ?? "PUBLIC", conversationId: convId ?? "" };

  let moduleResult: Awaited<ReturnType<typeof handlePublicModule>> | undefined;
  try {
    switch (module) {
      case "PUBLIC":
        moduleResult = await handlePublicModule(safeMessage, history, ctx, providerName, modelName);
        break;
      case "SALES":
        moduleResult = await handleSalesModule(safeMessage, history, ctx, providerName, modelName);
        break;
      case "CLIENT":
        moduleResult = await handleClientModule(safeMessage, history, ctx, providerName, modelName);
        break;
      case "RECRUITMENT":
        moduleResult = await handleRecruitmentModule(safeMessage, history, ctx, providerName, modelName);
        break;
      case "MANAGEMENT":
        moduleResult = await handleManagementModule(safeMessage, history, ctx, providerName, modelName);
        break;
      default:
        return NextResponse.json({ error: "Unknown module" }, { status: 400 });
    }
  } catch (err: any) {
    // Audit the failure
    if (organizationId !== "public") {
      await prisma.aiAuditLog.create({
        data: {
          organizationId,
          userId,
          conversationId: convId,
          module,
          action: "CHAT",
          dataAccessed: [],
          flagged: injection.flagged,
          flagReason: injection.flagged ? injection.reason : undefined,
          ip: req.headers.get("x-forwarded-for") ?? undefined,
        },
      });
    }
    const isProviderError = err.message?.includes("OpenAI error") || err.message?.includes("API");
    return NextResponse.json(
      { error: isProviderError ? "AI service unavailable" : "Failed to process request" },
      { status: 503 },
    );
  }

  if (!moduleResult) {
    return NextResponse.json({ error: "Module handler failed" }, { status: 500 });
  }

  // Persist messages
  if (convId) {
    await prisma.aiMessage.createMany({
      data: [
        { conversationId: convId, role: "user", content: safeMessage },
        {
          conversationId: convId,
          role: "assistant",
          content: moduleResult.content,
          pendingAction: moduleResult.pendingAction ? (moduleResult.pendingAction as unknown as import("@prisma/client").Prisma.InputJsonValue) : undefined,
        },
      ],
    });
  }

  // Audit log
  if (organizationId !== "public") {
    await prisma.aiAuditLog.create({
      data: {
        organizationId,
        userId,
        conversationId: convId,
        module,
        action: "CHAT",
        dataAccessed: moduleResult.dataAccessed,
        flagged: injection.flagged,
        flagReason: injection.flagged ? injection.reason : undefined,
        ip: req.headers.get("x-forwarded-for") ?? undefined,
      },
    });
  }

  return NextResponse.json({
    content: moduleResult.content,
    conversationId: convId,
    pendingAction: moduleResult.pendingAction ?? null,
    flagged: injection.flagged,
  });
}

import { prisma } from "@/lib/prisma";
import type { AiMessage, AiModuleContext, AiModuleResponse } from "../types";
import { getAiProvider } from "../provider-factory";

const SYSTEM_PROMPT = `You are Telecentrix AI, the Client Portal Assistant for TELECENTRIX clients.

Your role:
- Explain how to navigate the client portal
- Summarize authorized project updates for this client
- Help find authorized documents
- Explain service request and support ticket status
- Answer questions about active services

Rules:
- Only discuss data belonging to this client organization — never reference other clients
- Never reveal internal staff notes marked as internal/private
- Never reveal pricing or contract terms unless explicitly provided
- Do not make commitments about timelines or deliverables
- If a client wants to raise a support request, guide them to the support section`;

export async function handleClientModule(
  userMessage: string,
  history: AiMessage[],
  ctx: AiModuleContext,
  providerName: string,
  model: string,
): Promise<AiModuleResponse> {
  const dataAccessed: string[] = [];

  const [projects, services, supportRequests] = await Promise.all([
    prisma.project.findMany({
      where: { organizationId: ctx.organizationId },
      select: {
        refNumber: true,
        name: true,
        status: true,
        progress: true,
        targetDate: true,
        updates: {
          where: { visibleToClient: true },
          select: { title: true, body: true, createdAt: true },
          orderBy: { createdAt: "desc" },
          take: 3,
        },
      },
      take: 10,
    }),
    prisma.portalServiceAssignment.findMany({
      where: { organizationId: ctx.organizationId },
      select: { serviceName: true, status: true, startDate: true },
    }),
    prisma.supportRequest.findMany({
      where: { organizationId: ctx.organizationId },
      select: { refNumber: true, subject: true, status: true, priority: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  dataAccessed.push("projects", "services", "support");

  const context = [
    projects.length
      ? `\nActive projects:\n${projects.map((p: typeof projects[0]) => `- ${p.refNumber}: ${p.name} | ${p.status} | ${p.progress}% complete`).join("\n")}`
      : "",
    services.length
      ? `\nActive services:\n${services.map((s: typeof services[0]) => `- ${s.serviceName} (${s.status})`).join("\n")}`
      : "",
    supportRequests.length
      ? `\nRecent support tickets:\n${supportRequests.map((s: typeof supportRequests[0]) => `- ${s.refNumber}: ${s.subject} | ${s.status}`).join("\n")}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  const provider = getAiProvider(providerName, model);
  const messages: AiMessage[] = [
    { role: "system", content: SYSTEM_PROMPT + context },
    ...history.slice(-10),
    { role: "user", content: userMessage },
  ];

  const result = await provider.complete({ messages, maxTokens: 800 });

  return { content: result.content, dataAccessed };
}

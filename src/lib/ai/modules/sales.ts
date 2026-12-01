import { prisma } from "@/lib/prisma";
import type { AiMessage, AiModuleContext, AiModuleResponse } from "../types";
import { getAiProvider } from "../provider-factory";

const SYSTEM_PROMPT = `You are Telecentrix AI, the Sales Assistant for TELECENTRIX staff.

Your role:
- Summarize lead history and meeting notes
- Draft professional proposals and email responses
- Suggest follow-up actions based on lead status and activity
- Prepare client requirement summaries
- Help structure sales conversations

Rules:
- Only work with data explicitly provided in this conversation context
- Never invent deal values, contact details, or business metrics
- When drafting emails or proposals, clearly mark them as DRAFT requiring human review
- Do not make commitments on behalf of the company
- If asked to send an email, present the draft and request confirmation first
- Keep all lead and client data strictly confidential to this organization`;

export async function handleSalesModule(
  userMessage: string,
  history: AiMessage[],
  ctx: AiModuleContext,
  providerName: string,
  model: string,
): Promise<AiModuleResponse> {
  const dataAccessed: string[] = [];

  // Load recent leads for context
  const leads = await prisma.lead.findMany({
    where: { organizationId: ctx.organizationId },
    select: {
      refNumber: true,
      firstName: true,
      lastName: true,
      company: true,
      status: true,
      priority: true,
      requestedService: true,
      dealValue: true,
      followUpDate: true,
      assignedTo: { select: { name: true } },
      activities: {
        select: { type: true, title: true, createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 3,
      },
    },
    orderBy: { updatedAt: "desc" },
    take: 15,
  });
  dataAccessed.push("leads");

  const leadsContext = leads.length
    ? `\n\nRecent leads (${leads.length}):\n${leads
        .map(
          (l: typeof leads[0]) =>
            `- ${l.refNumber} | ${l.firstName} ${l.lastName} (${l.company ?? "N/A"}) | Status: ${l.status} | Priority: ${l.priority}${l.dealValue ? ` | Value: $${l.dealValue}` : ""}${l.followUpDate ? ` | Follow-up: ${l.followUpDate.toISOString().split("T")[0]}` : ""}`,
        )
        .join("\n")}`
    : "";

  const provider = getAiProvider(providerName, model);
  const messages: AiMessage[] = [
    { role: "system", content: SYSTEM_PROMPT + leadsContext },
    ...history.slice(-10),
    { role: "user", content: userMessage },
  ];

  const result = await provider.complete({ messages, maxTokens: 1200 });

  // Detect email draft intent
  const lowerMsg = userMessage.toLowerCase();
  const isDraftingEmail =
    lowerMsg.includes("send email") ||
    lowerMsg.includes("email to") ||
    lowerMsg.includes("write an email");

  return {
    content: result.content,
    dataAccessed,
    ...(isDraftingEmail && {
      pendingAction: {
        type: "SEND_EMAIL",
        label: "Send this email to the lead/client",
        payload: { draftedBy: "AI_ASSISTANT" },
      },
    }),
  };
}

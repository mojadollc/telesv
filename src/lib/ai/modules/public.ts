import { prisma } from "@/lib/prisma";
import type { AiMessage, AiModuleContext, AiModuleResponse } from "../types";
import { getAiProvider } from "../provider-factory";

const SYSTEM_PROMPT = `You are Telecentrix AI, the public website assistant for TELECENTRIX — a professional BPO and business solutions company.

Your role:
- Explain available BPO services clearly and professionally
- Answer questions about service categories (customer service, sales, appointment setting, virtual assistance, technical support, etc.)
- Collect business requirements from visitors
- Recommend relevant services based on visitor needs
- Capture qualified inquiries and help visitors request quotations
- Guide visitors through appointment booking

Rules:
- Never invent pricing, metrics, or service details not in the provided context
- Never discuss competitor companies
- If a visitor wants to book an appointment, collect: name, email, company, service interest, and preferred time
- If a visitor wants a quotation, collect: company name, contact person, email, phone, industry, service needed, team size, and requirements
- Keep responses concise and professional
- Do not discuss internal staff, employee data, or any confidential business information`;

export async function handlePublicModule(
  userMessage: string,
  history: AiMessage[],
  ctx: AiModuleContext,
  providerName: string,
  model: string,
): Promise<AiModuleResponse> {
  const services = await prisma.service.findMany({
    where: { active: true },
    select: { name: true, description: true, features: true, targetIndustries: true },
    take: 20,
    orderBy: { sortOrder: "asc" },
  });

  const serviceContext = services.length
    ? `\n\nAvailable services:\n${services.map((s: { name: string; description: string }) => `- ${s.name}: ${s.description.slice(0, 200)}`).join("\n")}`
    : "";

  const provider = getAiProvider(providerName, model);
  const messages: AiMessage[] = [
    { role: "system", content: SYSTEM_PROMPT + serviceContext },
    ...history.slice(-10),
    { role: "user", content: userMessage },
  ];

  const result = await provider.complete({ messages, maxTokens: 800 });

  const lowerContent = result.content.toLowerCase();
  const isCapturingInquiry =
    lowerContent.includes("submit your inquiry") ||
    lowerContent.includes("send your request") ||
    lowerContent.includes("i'll submit") ||
    lowerContent.includes("i will submit");

  return {
    content: result.content,
    dataAccessed: ["services"],
    ...(isCapturingInquiry && {
      pendingAction: {
        type: "CREATE_INQUIRY",
        label: "Submit inquiry to the sales team",
        payload: { source: "AI_ASSISTANT" },
      },
    }),
  };
}

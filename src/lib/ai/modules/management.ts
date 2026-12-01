import { prisma } from "@/lib/prisma";
import type { AiMessage, AiModuleContext, AiModuleResponse } from "../types";
import { getAiProvider } from "../provider-factory";

const SYSTEM_PROMPT = `You are Telecentrix AI, the Management Assistant for TELECENTRIX leadership and managers.

Your role:
- Summarize business reports and analytics data
- Explain sales pipeline trends
- Summarize campaign performance
- Help prepare management reports and executive summaries

Rules:
- Only use metrics and data explicitly provided in this context — never invent numbers
- Always cite the data source when referencing a metric
- Present data objectively — do not spin or exaggerate performance
- Flag when data is insufficient to draw a conclusion
- All reports are DRAFT and require management review before distribution`;

export async function handleManagementModule(
  userMessage: string,
  history: AiMessage[],
  ctx: AiModuleContext,
  providerName: string,
  model: string,
): Promise<AiModuleResponse> {
  const dataAccessed: string[] = [];
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [leadStats, campaignStats, appointmentStats, jobStats] = await Promise.all([
    prisma.lead.groupBy({
      by: ["status"],
      where: { organizationId: ctx.organizationId, createdAt: { gte: thirtyDaysAgo } },
      _count: true,
    }),
    prisma.campaign.findMany({
      where: { organizationId: ctx.organizationId },
      select: {
        name: true,
        status: true,
        type: true,
        _count: { select: { activities: true, agents: true } },
      },
      take: 10,
    }),
    prisma.appointment.groupBy({
      by: ["status"],
      where: { organizationId: ctx.organizationId, createdAt: { gte: thirtyDaysAgo } },
      _count: true,
    }),
    prisma.job.groupBy({
      by: ["status"],
      where: { organizationId: ctx.organizationId },
      _count: true,
    }),
  ]);

  dataAccessed.push("leads", "campaigns", "appointments", "jobs");

  type GroupByRow = { status: string; _count: number | { _all: number } };
  type CampaignRow = { name: string; type: string; status: string; _count: { activities: number; agents: number } };

  const fmtGroup = (rows: GroupByRow[]) =>
    rows.map((s: GroupByRow) => `- ${s.status}: ${typeof s._count === "number" ? s._count : s._count._all}`).join("\n") || "No data";

  const context = `

Business metrics (last 30 days):

Lead pipeline:
${fmtGroup(leadStats as unknown as GroupByRow[])}

Active campaigns:
${(campaignStats as CampaignRow[]).map((c: CampaignRow) => `- ${c.name} (${c.type}, ${c.status}): ${c._count.agents} agents, ${c._count.activities} activities`).join("\n") || "No data"}

Appointments:
${fmtGroup(appointmentStats as unknown as GroupByRow[])}

Jobs:
${fmtGroup(jobStats as unknown as GroupByRow[])}`;

  const provider = getAiProvider(providerName, model);
  const messages: AiMessage[] = [
    { role: "system", content: SYSTEM_PROMPT + context },
    ...history.slice(-10),
    { role: "user", content: userMessage },
  ];

  const result = await provider.complete({ messages, maxTokens: 1500 });

  return { content: result.content, dataAccessed };
}

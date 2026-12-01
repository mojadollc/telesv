import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";
import { buildLeadScope } from "@/modules/crm";

export async function GET(req: NextRequest) {
  try {
    const session = await requirePermission("leads:read");
    const scope = buildLeadScope(session.user.organizationId, session.user.id, session.user.role);
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekEnd = new Date(todayStart.getTime() + 7 * 24 * 60 * 60 * 1000);

    const [
      totalLeads,
      newLeads,
      qualified,
      pendingFollowUp,
      upcomingMeetings,
      openOpportunities,
      wonDeals,
      lostDeals,
      totalDealValue,
      wonDealValue,
    ] = await Promise.all([
      prisma.lead.count({ where: scope }),
      prisma.lead.count({ where: { ...scope, status: "NEW_INQUIRY" } }),
      prisma.lead.count({ where: { ...scope, status: "QUALIFIED" } }),
      prisma.lead.count({ where: { ...scope, followUpDate: { lte: weekEnd }, status: { notIn: ["WON", "LOST"] } } }),
      prisma.lead.count({ where: { ...scope, status: "APPOINTMENT_SCHEDULED", expectedClose: { gte: todayStart, lte: weekEnd } } }),
      prisma.lead.count({ where: { ...scope, status: { in: ["QUALIFIED", "APPOINTMENT_SCHEDULED", "MEETING_COMPLETED", "PROPOSAL_SENT", "NEGOTIATION"] } } }),
      prisma.lead.count({ where: { ...scope, status: "WON" } }),
      prisma.lead.count({ where: { ...scope, status: "LOST" } }),
      prisma.lead.aggregate({ where: { ...scope, status: { notIn: ["LOST"] } }, _sum: { dealValue: true } }),
      prisma.lead.aggregate({ where: { ...scope, status: "WON" }, _sum: { dealValue: true } }),
    ]);

    const conversionRate = totalLeads > 0 ? Math.round((wonDeals / totalLeads) * 100) : 0;

    return NextResponse.json({
      totalLeads,
      newLeads,
      qualified,
      pendingFollowUp,
      upcomingMeetings,
      openOpportunities,
      wonDeals,
      lostDeals,
      conversionRate,
      totalDealValue: totalDealValue._sum.dealValue ?? 0,
      wonDealValue: wonDealValue._sum.dealValue ?? 0,
    });
  } catch (err: any) {
    if (err?.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err?.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

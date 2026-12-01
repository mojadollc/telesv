import { NextRequest } from "next/server";
import { getApiSession } from "@/lib/session";
import { apiSuccess, apiUnauthorized, apiForbidden } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { can } from "@/lib/rbac";
import { subDays, startOfDay } from "date-fns";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return apiUnauthorized();
  if (!can(session.role, "analytics:read")) return apiForbidden();

  const days = parseInt(req.nextUrl.searchParams.get("days") ?? "30");
  const from = startOfDay(subDays(new Date(), days));
  const orgId = session.organizationId;

  const [
    totalClients,
    activePartners,
    activeServices,
    newInquiries,
    convertedLeads,
    totalAppointments,
    upcomingEvents,
    newApplications,
    activeCampaigns,
    leadsByStatus,
    appointmentsByStatus,
  ] = await Promise.all([
    prisma.client.count({ where: { organizationId: orgId } }),
    prisma.organization.count({ where: { portalType: "PARTNER", active: true } }),
    prisma.service.count({ where: { active: true } }),
    prisma.serviceInquiry.count({ where: { createdAt: { gte: from } } }),
    prisma.lead.count({ where: { organizationId: orgId, status: "WON", convertedAt: { gte: from } } }),
    prisma.appointment.count({ where: { organizationId: orgId, createdAt: { gte: from } } }),
    prisma.event.count({ where: { organizationId: orgId, startDate: { gte: new Date() }, status: { in: ["PUBLISHED", "ONGOING"] } } }),
    prisma.application.count({ where: { createdAt: { gte: from } } }),
    prisma.campaign.count({ where: { organizationId: orgId, status: "ACTIVE" } }),
    prisma.lead.groupBy({ by: ["status"], where: { organizationId: orgId }, _count: true }),
    prisma.appointment.groupBy({ by: ["status"], where: { organizationId: orgId, createdAt: { gte: from } }, _count: true }),
  ]);

  return apiSuccess({
    stats: { totalClients, activePartners, activeServices, newInquiries, convertedLeads, totalAppointments, upcomingEvents, newApplications, activeCampaigns },
    leadsByStatus: leadsByStatus.map((r) => ({ status: r.status, count: r._count })),
    appointmentsByStatus: appointmentsByStatus.map((r) => ({ status: r.status, count: r._count })),
  });
}

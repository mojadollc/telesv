import { notFound, redirect } from "next/navigation";
import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { buildLeadScope } from "@/modules/crm";
import { LeadDetailClient } from "@/components/modules/crm/lead-detail-client";

export default async function LeadDetailPage({ params }: { params: { id: string } }) {
  let session;
  try {
    session = await requirePermission("leads:read");
  } catch {
    redirect("/forbidden");
  }

  const scope = buildLeadScope(session.user.organizationId, session.user.id, session.user.role);

  const [lead, salesReps] = await Promise.all([
    prisma.lead.findFirst({
      where: { id: params.id, ...scope },
      include: {
        assignedTo: { select: { id: true, name: true, email: true, title: true } },
        activities: { orderBy: { createdAt: "desc" }, take: 50 },
        notes: { orderBy: { createdAt: "desc" } },
        reminders: { orderBy: { dueAt: "asc" } },
        proposals: { orderBy: { createdAt: "desc" } },
        quotations: { orderBy: { createdAt: "desc" } },
      },
    }),
    prisma.user.findMany({
      where: {
        organizationId: session.user.organizationId,
        role: { in: ["SUPER_ADMIN", "ADMIN", "BDM", "SALES_REP"] },
        active: true,
      },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  if (!lead) notFound();

  return (
    <LeadDetailClient
      lead={lead as any}
      salesReps={salesReps}
      session={{ userId: session.user.id, role: session.user.role, name: session.user.name }}
    />
  );
}

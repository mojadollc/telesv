import { redirect } from "next/navigation";
import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { buildLeadScope, LEAD_STATUS_LABELS, LEAD_STATUS_COLORS, PRIORITY_COLORS, LEAD_SOURCE_LABELS } from "@/modules/crm";
import { LeadStatus, LeadSource, Priority } from "@prisma/client";
import { formatCurrency, formatDate } from "@/lib/utils";
import { LeadsTableClient } from "@/components/modules/crm/leads-table-client";

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: { search?: string; status?: string; source?: string; priority?: string; page?: string; assignedToId?: string };
}) {
  let session;
  try {
    session = await requirePermission("leads:read");
  } catch {
    redirect("/forbidden");
  }

  const page = parseInt(searchParams.page ?? "1");
  const pageSize = 20;
  const search = searchParams.search ?? "";
  const status = searchParams.status ?? "";
  const source = searchParams.source ?? "";
  const priority = searchParams.priority ?? "";
  const assignedToId = searchParams.assignedToId ?? "";

  const scope = buildLeadScope(session.user.organizationId, session.user.id, session.user.role);

  const where = {
    ...scope,
    ...(status ? { status: status as LeadStatus } : {}),
    ...(source ? { source: source as LeadSource } : {}),
    ...(priority ? { priority: priority as Priority } : {}),
    ...(assignedToId ? { assignedToId } : {}),
    ...(search ? {
      OR: [
        { firstName: { contains: search, mode: "insensitive" as const } },
        { lastName: { contains: search, mode: "insensitive" as const } },
        { email: { contains: search, mode: "insensitive" as const } },
        { company: { contains: search, mode: "insensitive" as const } },
        { refNumber: { contains: search, mode: "insensitive" as const } },
      ],
    } : {}),
  };

  const [leads, total, salesReps] = await Promise.all([
    prisma.lead.findMany({
      where,
      include: {
        assignedTo: { select: { id: true, name: true } },
        _count: { select: { notes: true, reminders: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.lead.count({ where }),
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

  return (
    <LeadsTableClient
      leads={leads as any}
      total={total}
      page={page}
      pageSize={pageSize}
      salesReps={salesReps}
      session={{ userId: session.user.id, role: session.user.role, organizationId: session.user.organizationId }}
      filters={{ search, status, source, priority, assignedToId }}
    />
  );
}

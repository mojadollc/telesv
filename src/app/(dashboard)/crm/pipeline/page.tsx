import { redirect } from "next/navigation";
import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { buildLeadScope, ACTIVE_PIPELINE_STAGES } from "@/modules/crm";
import { KanbanBoard } from "@/components/modules/crm/kanban-board";

export default async function PipelinePage() {
  let session;
  try {
    session = await requirePermission("leads:read");
  } catch {
    redirect("/forbidden");
  }

  const scope = buildLeadScope(session.user.organizationId, session.user.id, session.user.role);

  const leads = await prisma.lead.findMany({
    where: { ...scope, status: { in: ACTIVE_PIPELINE_STAGES } },
    include: { assignedTo: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });

  const salesReps = await prisma.user.findMany({
    where: {
      organizationId: session.user.organizationId,
      role: { in: ["SUPER_ADMIN", "ADMIN", "BDM", "SALES_REP"] },
      active: true,
    },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <KanbanBoard
      leads={leads as any}
      salesReps={salesReps}
      currentUserId={session.user.id}
    />
  );
}

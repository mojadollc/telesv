import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { redirect, notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { AdminPortalOrgClient } from "@/components/modules/portal/admin-portal-org-client";

export default async function AdminPortalOrgPage({ params }: { params: { id: string } }) {
  let session;
  try { session = await requireAdmin(); } catch { redirect("/forbidden"); }

  const org = await prisma.organization.findFirst({
    where: { id: params.id, portalType: { not: null } },
  });
  if (!org) notFound();

  const [members, services, projects, supportRequests, documents, comms, staffList] = await Promise.all([
    prisma.organizationMember.findMany({
      where: { organizationId: org.id },
      include: { user: { select: { id: true, name: true, email: true, role: true, avatar: true, title: true, active: true } } },
      orderBy: { joinedAt: "asc" },
    }),
    prisma.portalServiceAssignment.findMany({ where: { organizationId: org.id }, orderBy: { createdAt: "desc" } }),
    prisma.project.findMany({
      where: { organizationId: org.id },
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { milestones: true, updates: true } } },
    }),
    prisma.supportRequest.findMany({
      where: { organizationId: org.id },
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { replies: true } } },
    }),
    prisma.portalDocument.findMany({ where: { organizationId: org.id }, orderBy: { createdAt: "desc" } }),
    prisma.communicationLog.findMany({ where: { organizationId: org.id }, orderBy: { createdAt: "desc" }, take: 30 }),
    prisma.user.findMany({
      where: { organizationId: session.user.organizationId, active: true },
      select: { id: true, name: true, title: true },
      orderBy: { name: "asc" },
    }),
  ]);

  // Enrich comm authors
  const authorIds = [...new Set(comms.map((c) => c.authorId))];
  const authors = await prisma.user.findMany({ where: { id: { in: authorIds } }, select: { id: true, name: true } });
  const authorMap = Object.fromEntries(authors.map((a) => [a.id, a.name]));
  const enrichedComms = comms.map((c) => ({ ...c, authorName: authorMap[c.authorId] ?? "Unknown" }));

  return (
    <div>
      <PageHeader
        title={org.name}
        subtitle={`${org.portalType} · ${org.slug}`}
        backHref="/dashboard/portal"
      />
      <AdminPortalOrgClient
        org={JSON.parse(JSON.stringify(org))}
        members={JSON.parse(JSON.stringify(members))}
        services={JSON.parse(JSON.stringify(services))}
        projects={JSON.parse(JSON.stringify(projects))}
        supportRequests={JSON.parse(JSON.stringify(supportRequests))}
        documents={JSON.parse(JSON.stringify(documents))}
        comms={JSON.parse(JSON.stringify(enrichedComms))}
        staffList={staffList}
      />
    </div>
  );
}

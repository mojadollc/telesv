import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { isPortalUser } from "@/modules/portal";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const orgId = isPortalUser(session.role) ? session.organizationId : (searchParams.get("orgId") ?? session.organizationId);

  const now = new Date();
  const weekEnd = new Date(now); weekEnd.setDate(weekEnd.getDate() + 7);

  const [
    activeServices,
    activeProjects,
    upcomingAppointments,
    openSupport,
    recentUpdates,
    recentDocs,
    totalProjects,
    completedProjects,
  ] = await Promise.all([
    prisma.portalServiceAssignment.count({ where: { organizationId: orgId, status: "ACTIVE" } }),
    prisma.project.count({ where: { organizationId: orgId, status: "ACTIVE" } }),
    prisma.appointment.count({
      where: {
        organizationId: session.organizationId, // appointments belong to Telecentrix org
        bookerEmail: { in: await prisma.user.findMany({ where: { organizationId: orgId }, select: { email: true } }).then((u) => u.map((x) => x.email)) },
        status: { in: ["PENDING", "CONFIRMED"] },
        startTime: { gte: now, lte: weekEnd },
      },
    }),
    prisma.supportRequest.count({ where: { organizationId: orgId, status: { in: ["OPEN", "IN_PROGRESS"] } } }),
    prisma.projectUpdate.count({
      where: {
        project: { organizationId: orgId },
        visibleToClient: true,
        createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
    }),
    prisma.portalDocument.count({ where: { organizationId: orgId } }),
    prisma.project.count({ where: { organizationId: orgId } }),
    prisma.project.count({ where: { organizationId: orgId, status: "COMPLETED" } }),
  ]);

  return NextResponse.json({
    activeServices,
    activeProjects,
    upcomingAppointments,
    openSupport,
    recentUpdates,
    recentDocs,
    totalProjects,
    completedProjects,
  });
}

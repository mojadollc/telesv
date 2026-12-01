import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { isPortalUser, isPortalAdmin } from "@/modules/portal";
import { PortalMembersClient } from "@/components/portal/portal-members-client";

export default async function PortalMembersPage() {
  const session = await getSession();
  if (!session || !isPortalUser(session.user.role)) redirect("/login");
  if (!isPortalAdmin(session.user.role)) redirect("/portal");

  const [members, invitations] = await Promise.all([
    prisma.organizationMember.findMany({
      where: { organizationId: session.user.organizationId },
      include: { user: { select: { id: true, name: true, email: true, role: true, avatar: true, title: true, active: true, lastLogin: true } } },
      orderBy: { joinedAt: "asc" },
    }),
    prisma.invitation.findMany({
      where: { organizationId: session.user.organizationId, acceptedAt: null, revokedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <PortalMembersClient
      orgId={session.user.organizationId}
      members={JSON.parse(JSON.stringify(members))}
      invitations={JSON.parse(JSON.stringify(invitations))}
      currentUserId={session.user.id}
    />
  );
}

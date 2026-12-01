import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { isPortalUser } from "@/modules/portal";
import { PortalProfileClient } from "@/components/portal/portal-profile-client";

export default async function PortalProfilePage() {
  const session = await getSession();
  if (!session || !isPortalUser(session.user.role)) redirect("/login");

  const org = await prisma.organization.findUnique({ where: { id: session.user.organizationId } });
  if (!org) redirect("/login");

  return <PortalProfileClient org={JSON.parse(JSON.stringify(org))} role={session.user.role} />;
}

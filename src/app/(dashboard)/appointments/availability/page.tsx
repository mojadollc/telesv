import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";
import { redirect } from "next/navigation";
import { AvailabilityManager } from "@/components/modules/appointments/availability-manager";

export default async function AvailabilityPage({ searchParams }: { searchParams: { gcal?: string } }) {
  let session;
  try {
    session = await requirePermission("appointments:update");
  } catch {
    redirect("/forbidden");
  }

  const [availability, blocks, gcalToken] = await Promise.all([
    prisma.staffAvailability.findFirst({
      where: { organizationId: session.user.organizationId, staffId: session.user.id },
    }),
    prisma.availabilityBlock.findMany({
      where: { organizationId: session.user.organizationId, staffId: session.user.id },
      orderBy: { date: "asc" },
    }),
    prisma.googleCalendarToken.findUnique({ where: { userId: session.user.id } }),
  ]);

  return (
    <AvailabilityManager
      availability={JSON.parse(JSON.stringify(availability))}
      blocks={JSON.parse(JSON.stringify(blocks))}
      gcalConnected={!!gcalToken}
      gcalSyncEnabled={gcalToken?.syncEnabled ?? false}
      gcalStatus={searchParams.gcal}
    />
  );
}

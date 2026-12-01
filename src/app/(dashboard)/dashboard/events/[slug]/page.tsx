import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { EventDetailClient } from "@/components/modules/events/event-detail-client";

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props) {
  const event = await prisma.event.findUnique({ where: { id: params.slug }, select: { title: true } });
  return { title: event?.title ?? "Event" };
}

export default async function EventDetailPage({ params }: Props) {
  const session = await requirePermission("events:read");

  const event = await prisma.event.findFirst({
    where: { id: params.slug, organizationId: session.user.organizationId },
    include: {
      speakers: { orderBy: { sortOrder: "asc" } },
      sponsors: { orderBy: { sortOrder: "asc" } },
      gallery: { orderBy: { sortOrder: "asc" } },
      registrations: {
        orderBy: { createdAt: "desc" },
        take: 100,
      },
      _count: { select: { registrations: true } },
    },
  });

  if (!event) notFound();

  return (
    <div>
      <PageHeader
        title={event.title}
        subtitle={`${event.refNumber} · ${event.category}`}
        backHref="/dashboard/events"
      />
      <EventDetailClient event={event as any} canCheckin={true} />
    </div>
  );
}

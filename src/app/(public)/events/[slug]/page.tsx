import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { EVENT_CATEGORY_LABELS } from "@/modules/events";
import { canRegister } from "@/modules/events";
import { Badge } from "@/components/ui/badge";
import { EventRegistrationForm } from "@/components/modules/events/event-registration-form";
import { Calendar, MapPin, Users, Globe, Clock, Mic, Award } from "lucide-react";

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const event = await prisma.event.findUnique({ where: { slug: params.slug }, select: { title: true, description: true } });
  return { title: event?.title ?? "Event", description: event?.description ?? undefined };
}

export default async function PublicEventPage({ params }: Props) {
  const event = await prisma.event.findUnique({
    where: { slug: params.slug, published: true },
    include: {
      speakers: { orderBy: { sortOrder: "asc" } },
      sponsors: { orderBy: { sortOrder: "asc" } },
      gallery: { orderBy: { sortOrder: "asc" } },
      _count: { select: { registrations: { where: { status: { not: "CANCELLED" } } } } },
    },
  });

  if (!event) notFound();

  const eligibility = canRegister({
    registrationOpen: event.registrationOpen,
    registrationDeadline: event.registrationDeadline,
    maxCapacity: event.maxCapacity,
    status: event.status,
    _count: event._count,
  });

  const isCompleted = event.status === "COMPLETED";

  return (
    <div>
      {/* Hero */}
      <div className="bg-brand-primary">
        {event.bannerImage && (
          <div className="h-64 md:h-80 overflow-hidden opacity-30">
            <img src={event.bannerImage} alt={event.title} className="w-full h-full object-cover" />
          </div>
        )}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <Badge variant="secondary" className="mb-3">{EVENT_CATEGORY_LABELS[event.category]}</Badge>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">{event.title}</h1>
          <div className="flex flex-wrap gap-4 text-white/70 text-sm">
            <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" />{formatDate(new Date(event.startDate))}</span>
            {event.venue && <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" />{event.venue}</span>}
            {event.onlineMeetingUrl && <span className="flex items-center gap-1.5"><Globe className="w-4 h-4" />Online Event</span>}
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              {event._count.registrations}{event.maxCapacity ? ` / ${event.maxCapacity}` : ""} registered
            </span>
            {event.registrationDeadline && (
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                Deadline: {formatDate(new Date(event.registrationDeadline))}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">
            {event.description && (
              <div>
                <h2 className="text-xl font-bold text-brand-primary mb-3">About This Event</h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{event.description}</p>
              </div>
            )}

            {/* Speakers */}
            {event.speakers.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-brand-primary mb-4 flex items-center gap-2">
                  <Mic className="w-5 h-5" /> Speakers
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {event.speakers.map((s) => (
                    <div key={s.id} className="flex items-start gap-3 p-4 rounded-xl border border-border bg-brand-bg">
                      {s.avatar ? (
                        <img src={s.avatar} alt={s.name} className="w-12 h-12 rounded-full object-cover shrink-0" />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-brand-secondary/10 flex items-center justify-center shrink-0">
                          <Mic className="w-5 h-5 text-brand-secondary" />
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-brand-primary">{s.name}</p>
                        {s.title && <p className="text-sm text-muted-foreground">{s.title}</p>}
                        {s.company && <p className="text-sm text-muted-foreground">{s.company}</p>}
                        {s.bio && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{s.bio}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sponsors */}
            {event.sponsors.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-brand-primary mb-4 flex items-center gap-2">
                  <Award className="w-5 h-5" /> Sponsors
                </h2>
                <div className="flex flex-wrap gap-4">
                  {event.sponsors.map((s) => (
                    <div key={s.id} className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-white">
                      {s.logo && <img src={s.logo} alt={s.name} className="h-8 object-contain" />}
                      <span className="font-medium text-brand-primary text-sm">{s.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Gallery */}
            {isCompleted && event.gallery.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-brand-primary mb-4">Event Gallery</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {event.gallery.map((item) => (
                    <div key={item.id} className="aspect-video rounded-xl overflow-hidden border border-border">
                      {item.type === "IMAGE" ? (
                        <img src={item.url} alt={item.caption ?? ""} className="w-full h-full object-cover" />
                      ) : (
                        <video src={item.url} controls className="w-full h-full object-cover" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar: Registration */}
          <div>
            <div className="sticky top-6">
              <div className="bg-white rounded-2xl border border-border p-6 shadow-sm">
                <div className="mb-4">
                  <p className="text-2xl font-bold text-brand-primary">
                    {event.price === 0 ? "Free" : `$${event.price}`}
                  </p>
                  {event.organizerName && (
                    <p className="text-sm text-muted-foreground mt-1">Organised by {event.organizerName}</p>
                  )}
                </div>

                {isCompleted ? (
                  <div className="text-center py-4">
                    <p className="text-muted-foreground text-sm">This event has ended.</p>
                    <p className="text-xs text-muted-foreground mt-1">{event._count.registrations} people attended.</p>
                  </div>
                ) : eligibility.allowed ? (
                  <EventRegistrationForm eventId={event.id} eventTitle={event.title} />
                ) : (
                  <div className="text-center py-4 bg-brand-bg rounded-xl">
                    <p className="text-sm font-medium text-brand-primary">Registration Closed</p>
                    <p className="text-xs text-muted-foreground mt-1">{eligibility.reason}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

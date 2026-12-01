import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { EVENT_CATEGORY_LABELS, EVENT_STATUS_COLORS, EVENT_STATUS_LABELS } from "@/modules/events";
import { EventCategory, EventStatus } from "@prisma/client";
import { Calendar, MapPin, Users, Clock, Globe, Zap } from "lucide-react";

export const metadata: Metadata = {
  title: "Events",
  description: "Discover upcoming and ongoing TELECENTRIX events — conferences, workshops, networking sessions, and more.",
};

async function getEvents() {
  const now = new Date();
  const [upcoming, ongoing, completed] = await Promise.all([
    prisma.event.findMany({
      where: { published: true, status: "PUBLISHED", startDate: { gt: now }, visibility: "PUBLIC" },
      orderBy: { startDate: "asc" },
      take: 12,
      include: {
        _count: { select: { registrations: { where: { status: { not: "CANCELLED" } } } } },
        speakers: { take: 3, orderBy: { sortOrder: "asc" } },
      },
    }),
    prisma.event.findMany({
      where: { published: true, status: { in: ["PUBLISHED", "ONGOING"] }, startDate: { lte: now }, endDate: { gte: now }, visibility: "PUBLIC" },
      orderBy: { startDate: "asc" },
      include: {
        _count: { select: { registrations: { where: { status: { not: "CANCELLED" } } } } },
        speakers: { take: 3, orderBy: { sortOrder: "asc" } },
      },
    }),
    prisma.event.findMany({
      where: { published: true, status: "COMPLETED", visibility: "PUBLIC" },
      orderBy: { startDate: "desc" },
      take: 9,
      include: {
        _count: { select: { registrations: true } },
        gallery: { take: 1, orderBy: { sortOrder: "asc" } },
      },
    }),
  ]);
  return { upcoming, ongoing, completed };
}

function EventCard({ event, state }: { event: any; state: "upcoming" | "ongoing" | "completed" }) {
  const isCompleted = state === "completed";
  return (
    <div className={`bg-white rounded-xl border border-border overflow-hidden hover:shadow-md transition-shadow ${isCompleted ? "opacity-80" : ""}`}>
      {event.bannerImage && (
        <div className={`h-44 overflow-hidden ${isCompleted ? "" : ""}`}>
          <img src={event.bannerImage} alt={event.title} className={`w-full h-full object-cover ${isCompleted ? "grayscale" : ""}`} />
        </div>
      )}
      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <Badge variant="outline" className="text-[10px] mb-1.5">{EVENT_CATEGORY_LABELS[event.category as EventCategory]}</Badge>
            {state === "ongoing" && (
              <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-green-100 text-green-700">
                <Zap className="w-2.5 h-2.5" /> Live Now
              </span>
            )}
            <h3 className="font-bold text-brand-primary line-clamp-2">{event.title}</h3>
          </div>
          {event.price === 0 ? (
            <span className="text-xs font-semibold text-green-600 shrink-0">Free</span>
          ) : (
            <span className="text-sm font-bold text-brand-primary shrink-0">${event.price}</span>
          )}
        </div>
        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mb-3">
          <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{formatDate(new Date(event.startDate))}</span>
          {event.venue && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{event.venue}</span>}
          {event.onlineMeetingUrl && <span className="flex items-center gap-1"><Globe className="w-3.5 h-3.5" />Online</span>}
          <span className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            {event._count.registrations}{event.maxCapacity ? ` / ${event.maxCapacity}` : ""} registered
          </span>
        </div>
        {event.speakers?.length > 0 && (
          <div className="flex items-center gap-1.5 mb-3">
            {event.speakers.map((s: any) => (
              <div key={s.id} className="flex items-center gap-1 text-xs text-muted-foreground">
                {s.avatar ? <img src={s.avatar} alt={s.name} className="w-5 h-5 rounded-full object-cover" /> : null}
                <span>{s.name}</span>
              </div>
            ))}
          </div>
        )}
        {!isCompleted ? (
          <Link href={`/events/${event.slug}`}>
            <Button size="sm" className="w-full">{state === "ongoing" ? "Join Now" : "Register Now"}</Button>
          </Link>
        ) : (
          <Link href={`/events/${event.slug}`}>
            <Button size="sm" variant="outline" className="w-full">View Archive</Button>
          </Link>
        )}
      </div>
    </div>
  );
}

export default async function EventsPage() {
  const { upcoming, ongoing, completed } = await getEvents();

  return (
    <div>
      <section className="bg-brand-primary py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-brand-accent text-sm font-semibold uppercase tracking-widest mb-3">Events</p>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Connect & Collaborate</h1>
          <p className="text-white/70 text-lg max-w-2xl">
            Join TELECENTRIX events — from industry conferences to networking sessions and training workshops.
          </p>
        </div>
      </section>

      {/* Ongoing */}
      {ongoing.length > 0 && (
        <section className="py-12 bg-green-50 border-b border-green-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-center gap-2 mb-6">
              <Zap className="w-5 h-5 text-green-600" />
              <h2 className="text-2xl font-bold text-brand-primary">Happening Now</h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {ongoing.map((e) => <EventCard key={e.id} event={e} state="ongoing" />)}
            </div>
          </div>
        </section>
      )}

      {/* Upcoming */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-brand-primary mb-8">Upcoming Events</h2>
          {upcoming.length === 0 ? (
            <div className="text-center py-16 bg-brand-bg rounded-xl border border-border">
              <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No upcoming events at this time. Check back soon!</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcoming.map((e) => <EventCard key={e.id} event={e} state="upcoming" />)}
            </div>
          )}
        </div>
      </section>

      {/* Completed */}
      {completed.length > 0 && (
        <section className="py-16 bg-brand-bg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-center gap-2 mb-8">
              <Clock className="w-5 h-5 text-muted-foreground" />
              <h2 className="text-2xl font-bold text-brand-primary">Past Events</h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {completed.map((e) => <EventCard key={e.id} event={e} state="completed" />)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

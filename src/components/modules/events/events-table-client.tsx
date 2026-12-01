"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import {
  EVENT_STATUS_LABELS, EVENT_STATUS_COLORS,
  EVENT_CATEGORY_LABELS, EVENT_VISIBILITY_LABELS,
} from "@/modules/events";
import { EventStatus, EventCategory } from "@prisma/client";
import { Calendar, MapPin, Users, Search, Eye, ExternalLink } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Event {
  id: string;
  refNumber: string;
  title: string;
  category: EventCategory;
  status: EventStatus;
  startDate: string;
  endDate: string;
  venue: string | null;
  maxCapacity: number | null;
  published: boolean;
  visibility: string;
  _count: { registrations: number };
}

export function EventsTableClient({ events }: { events: Event[] }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const filtered = events.filter((e) => {
    const matchSearch = !search ||
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.refNumber.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "ALL" || e.status === statusFilter;
    const matchCategory = categoryFilter === "ALL" || e.category === categoryFilter;
    return matchSearch && matchStatus && matchCategory;
  });

  return (
    <div className="card">
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            {Object.entries(EVENT_STATUS_LABELS).map(([v, l]) => (
              <SelectItem key={v} value={v}>{l}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Categories</SelectItem>
            {Object.entries(EVENT_CATEGORY_LABELS).map(([v, l]) => (
              <SelectItem key={v} value={v}>{l}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Calendar} title="No events found" description="Create your first event to get started." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Event</th>
                <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden md:table-cell">Date</th>
                <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Venue</th>
                <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Registrations</th>
                <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                <th className="py-3 px-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((event) => (
                <tr key={event.id} className="hover:bg-brand-bg/50 transition-colors">
                  <td className="py-3 px-3">
                    <div>
                      <p className="font-medium text-brand-primary">{event.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-muted-foreground font-mono">{event.refNumber}</span>
                        <Badge variant="outline" className="text-[10px] py-0">{EVENT_CATEGORY_LABELS[event.category]}</Badge>
                        {!event.published && <Badge variant="secondary" className="text-[10px] py-0">Draft</Badge>}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 hidden md:table-cell text-muted-foreground text-xs">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDate(new Date(event.startDate))}
                    </div>
                  </td>
                  <td className="py-3 px-3 hidden lg:table-cell text-muted-foreground text-xs">
                    {event.venue ? (
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" />
                        {event.venue}
                      </div>
                    ) : <span className="text-muted-foreground/50">—</span>}
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Users className="w-3.5 h-3.5" />
                      {event._count.registrations}
                      {event.maxCapacity ? ` / ${event.maxCapacity}` : ""}
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${EVENT_STATUS_COLORS[event.status]}`}>
                      {EVENT_STATUS_LABELS[event.status]}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-1">
                      <Link href={`/dashboard/events/${event.id}`}>
                        <Button variant="ghost" size="icon" className="h-7 w-7">
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                      <a href={`/events/${event.id}`} target="_blank" rel="noopener noreferrer">
                        <Button variant="ghost" size="icon" className="h-7 w-7">
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Button>
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

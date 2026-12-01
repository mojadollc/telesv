"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  EVENT_STATUS_LABELS, EVENT_STATUS_COLORS,
  EVENT_CATEGORY_LABELS, REGISTRATION_STATUS_LABELS, REGISTRATION_STATUS_COLORS,
} from "@/modules/events";
import { formatDate } from "@/lib/utils";
import {
  Calendar, MapPin, Users, Globe, QrCode, Search,
  CheckCircle, XCircle, Image, Mic, Award, Settings,
} from "lucide-react";
import { EventCheckinPanel } from "./event-checkin-panel";
import { EventEditPanel } from "./event-edit-panel";
import { EventGalleryPanel } from "./event-gallery-panel";
import { EventSpeakersPanel } from "./event-speakers-panel";
import { EventSponsorsPanel } from "./event-sponsors-panel";

export function EventDetailClient({ event, canCheckin }: { event: any; canCheckin: boolean }) {
  const router = useRouter();
  const [regSearch, setRegSearch] = useState("");
  const [regStatusFilter, setRegStatusFilter] = useState("ALL");
  const [publishing, setPublishing] = useState(false);

  const filteredRegs = (event.registrations ?? []).filter((r: any) => {
    const matchSearch = !regSearch ||
      r.name.toLowerCase().includes(regSearch.toLowerCase()) ||
      r.email.toLowerCase().includes(regSearch.toLowerCase());
    const matchStatus = regStatusFilter === "ALL" || r.status === regStatusFilter;
    return matchSearch && matchStatus;
  });

  async function togglePublish() {
    setPublishing(true);
    await fetch(`/api/events/${event.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !event.published, status: !event.published ? "PUBLISHED" : "DRAFT" }),
    });
    router.refresh();
    setPublishing(false);
  }

  const attended = event.registrations?.filter((r: any) => r.checkedIn).length ?? 0;
  const total = event._count?.registrations ?? 0;

  return (
    <div className="space-y-4">
      {/* Status bar */}
      <div className="card flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${EVENT_STATUS_COLORS[event.status as keyof typeof EVENT_STATUS_COLORS]}`}>
            {EVENT_STATUS_LABELS[event.status as keyof typeof EVENT_STATUS_LABELS]}
          </span>
          <Badge variant="outline">{EVENT_CATEGORY_LABELS[event.category as keyof typeof EVENT_CATEGORY_LABELS]}</Badge>
          <span className="text-sm text-muted-foreground flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            {formatDate(new Date(event.startDate))}
          </span>
          {event.venue && (
            <span className="text-sm text-muted-foreground flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> {event.venue}
            </span>
          )}
          <span className="text-sm text-muted-foreground flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            {total}{event.maxCapacity ? ` / ${event.maxCapacity}` : ""} registered
          </span>
        </div>
        <div className="flex items-center gap-2">
          {event.published && (
            <a href={`/events/${event.slug}`} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="sm"><Globe className="w-3.5 h-3.5" /> View Public</Button>
            </a>
          )}
          <Button size="sm" variant={event.published ? "outline" : "default"} onClick={togglePublish} disabled={publishing}>
            {publishing ? "..." : event.published ? "Unpublish" : "Publish"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="registrations">
        <TabsList className="mb-4">
          <TabsTrigger value="registrations"><Users className="w-3.5 h-3.5" /> Registrations ({total})</TabsTrigger>
          <TabsTrigger value="checkin"><QrCode className="w-3.5 h-3.5" /> Check-in ({attended})</TabsTrigger>
          <TabsTrigger value="speakers"><Mic className="w-3.5 h-3.5" /> Speakers</TabsTrigger>
          <TabsTrigger value="sponsors"><Award className="w-3.5 h-3.5" /> Sponsors</TabsTrigger>
          <TabsTrigger value="gallery"><Image className="w-3.5 h-3.5" /> Gallery</TabsTrigger>
          <TabsTrigger value="settings"><Settings className="w-3.5 h-3.5" /> Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="registrations">
          <div className="card">
            <div className="flex gap-3 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search attendees..." value={regSearch} onChange={(e) => setRegSearch(e.target.value)} className="pl-9" />
              </div>
              <select
                className="border border-border rounded-md px-3 py-2 text-sm bg-white"
                value={regStatusFilter}
                onChange={(e) => setRegStatusFilter(e.target.value)}
              >
                <option value="ALL">All Statuses</option>
                {Object.entries(REGISTRATION_STATUS_LABELS).map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </div>
            {filteredRegs.length === 0 ? (
              <p className="text-center text-muted-foreground py-10 text-sm">No registrations found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase">Name</th>
                      <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase hidden md:table-cell">Company</th>
                      <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase">Ticket</th>
                      <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase">Status</th>
                      <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase">Check-in</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredRegs.map((r: any) => (
                      <tr key={r.id} className="hover:bg-brand-bg/50">
                        <td className="py-2.5 px-3">
                          <p className="font-medium text-brand-primary">{r.name}</p>
                          <p className="text-xs text-muted-foreground">{r.email}</p>
                        </td>
                        <td className="py-2.5 px-3 hidden md:table-cell text-muted-foreground text-xs">{r.company ?? "—"}</td>
                        <td className="py-2.5 px-3 font-mono text-xs text-muted-foreground">{r.ticketCode.slice(0, 8)}…</td>
                        <td className="py-2.5 px-3">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${REGISTRATION_STATUS_COLORS[r.status as keyof typeof REGISTRATION_STATUS_COLORS]}`}>
                            {REGISTRATION_STATUS_LABELS[r.status as keyof typeof REGISTRATION_STATUS_LABELS]}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          {r.checkedIn
                            ? <CheckCircle className="w-4 h-4 text-green-500" />
                            : <XCircle className="w-4 h-4 text-muted-foreground/40" />}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="checkin">
          <EventCheckinPanel eventId={event.id} />
        </TabsContent>

        <TabsContent value="speakers">
          <EventSpeakersPanel eventId={event.id} speakers={event.speakers ?? []} />
        </TabsContent>

        <TabsContent value="sponsors">
          <EventSponsorsPanel eventId={event.id} sponsors={event.sponsors ?? []} />
        </TabsContent>

        <TabsContent value="gallery">
          <EventGalleryPanel eventId={event.id} items={event.gallery ?? []} />
        </TabsContent>

        <TabsContent value="settings">
          <EventEditPanel event={event} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

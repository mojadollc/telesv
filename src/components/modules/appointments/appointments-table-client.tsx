"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BOOKING_TYPE_LABELS, BOOKING_STATUS_LABELS, BOOKING_STATUS_COLORS } from "@/modules/bookings";
import { BookingType, BookingStatus, UserRole } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { cn } from "@/lib/utils";
import { Calendar, Search, ExternalLink } from "lucide-react";
import Link from "next/link";

interface Appointment {
  id: string;
  refNumber: string;
  bookingType: BookingType;
  bookerName: string;
  bookerEmail: string;
  bookerCompany: string | null;
  startTime: string;
  durationMinutes: number;
  status: BookingStatus;
  staff: { id: string; name: string; avatar: string | null } | null;
}

interface Props {
  appointments: Appointment[];
  role: UserRole;
}

const STATUS_OPTIONS: BookingStatus[] = ["PENDING", "CONFIRMED", "RESCHEDULED", "COMPLETED", "CANCELLED", "NO_SHOW"];

export function AppointmentsTableClient({ appointments, role }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = appointments.filter((a) => {
    const matchSearch =
      !search ||
      a.bookerName.toLowerCase().includes(search.toLowerCase()) ||
      a.bookerEmail.toLowerCase().includes(search.toLowerCase()) ||
      a.refNumber.toLowerCase().includes(search.toLowerCase()) ||
      (a.bookerCompany ?? "").toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || a.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
      <div className="p-4 border-b border-border flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search by name, email, reference…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {STATUS_OPTIONS.map((s) => (
              <SelectItem key={s} value={s}>{BOOKING_STATUS_LABELS[s]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Calendar} title="No appointments found" description="Adjust your filters or wait for new bookings." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-brand-bg">
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Reference</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Booker</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Type</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Date & Time</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Staff</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((apt) => (
                <tr key={apt.id} className="hover:bg-brand-bg/50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-brand-primary">{apt.refNumber}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-brand-primary">{apt.bookerName}</p>
                    <p className="text-xs text-muted-foreground">{apt.bookerEmail}</p>
                    {apt.bookerCompany && <p className="text-xs text-muted-foreground">{apt.bookerCompany}</p>}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground max-w-[160px]">
                    {BOOKING_TYPE_LABELS[apt.bookingType]}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <p className="font-medium">{new Date(apt.startTime).toLocaleDateString("en-AU", { dateStyle: "medium" })}</p>
                    <p className="text-xs text-muted-foreground">{new Date(apt.startTime).toLocaleTimeString("en-AU", { timeStyle: "short" })} · {apt.durationMinutes}min</p>
                  </td>
                  <td className="px-4 py-3 text-sm">{apt.staff?.name ?? <span className="text-muted-foreground">Unassigned</span>}</td>
                  <td className="px-4 py-3">
                    <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold", BOOKING_STATUS_COLORS[apt.status])}>
                      {BOOKING_STATUS_LABELS[apt.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/dashboard/appointments/${apt.id}`}>
                      <Button variant="ghost" size="icon" className="w-7 h-7">
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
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

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BOOKING_TYPE_LABELS, BOOKING_STATUS_LABELS, BOOKING_STATUS_COLORS } from "@/modules/bookings";
import { BookingType, BookingStatus, UserRole } from "@prisma/client";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { can } from "@/lib/rbac";
import { cn } from "@/lib/utils";
import { Calendar, Clock, User, Mail, Phone, Building2, ExternalLink, RefreshCw, XCircle, Save } from "lucide-react";

interface Appointment {
  id: string;
  refNumber: string;
  bookingType: BookingType;
  bookerName: string;
  bookerEmail: string;
  bookerPhone: string | null;
  bookerCompany: string | null;
  bookerTimezone: string;
  bookerNotes: string | null;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  status: BookingStatus;
  internalNotes: string | null;
  location: string | null;
  meetingUrl: string | null;
  rescheduledCount: number;
  cancelReason: string | null;
  staff: { id: string; name: string; title: string | null; email: string } | null;
  client: { id: string; companyName: string } | null;
}

interface Props {
  appointment: Appointment;
  staffList: { id: string; name: string; title: string | null }[];
  role: UserRole;
}

const STATUS_OPTIONS: BookingStatus[] = ["PENDING", "CONFIRMED", "RESCHEDULED", "COMPLETED", "CANCELLED", "NO_SHOW"];

export function AppointmentDetailClient({ appointment: initial, staffList, role }: Props) {
  const router = useRouter();
  const [appointment, setAppointment] = useState(initial);
  const [status, setStatus] = useState<BookingStatus>(initial.status);
  const [staffId, setStaffId] = useState(initial.staff?.id ?? "");
  const [internalNotes, setInternalNotes] = useState(initial.internalNotes ?? "");
  const [meetingUrl, setMeetingUrl] = useState(initial.meetingUrl ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [rescheduleView, setRescheduleView] = useState(false);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [cancelView, setCancelView] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const canUpdate = can(role, "appointments:update");
  const canDelete = can(role, "appointments:delete");

  async function save() {
    setSaving(true); setError(""); setSaved(false);
    const res = await fetch(`/api/appointments/${appointment.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, staffId: staffId || undefined, internalNotes, meetingUrl }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error ?? "Save failed."); setSaving(false); return; }
    setAppointment({ ...appointment, ...data.appointment });
    setSaved(true);
    setSaving(false);
  }

  async function reschedule() {
    if (!newDate || !newTime) { setError("Select a new date and time."); return; }
    setActionLoading(true); setError("");
    const res = await fetch(`/api/appointments/${appointment.id}/reschedule`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ startTime: `${newDate}T${newTime}:00` }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error ?? "Reschedule failed."); setActionLoading(false); return; }
    setAppointment({ ...appointment, startTime: data.appointment.startTime, endTime: data.appointment.endTime, status: "RESCHEDULED" });
    setStatus("RESCHEDULED");
    setRescheduleView(false);
    setActionLoading(false);
  }

  async function cancel() {
    setActionLoading(true); setError("");
    const res = await fetch(`/api/appointments/${appointment.id}/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: cancelReason, cancelledBy: "staff" }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error ?? "Cancel failed."); setActionLoading(false); return; }
    setAppointment({ ...appointment, status: "CANCELLED", cancelReason });
    setStatus("CANCELLED");
    setCancelView(false);
    setActionLoading(false);
  }

  async function deleteApt() {
    if (!confirm("Delete this appointment permanently?")) return;
    await fetch(`/api/appointments/${appointment.id}`, { method: "DELETE" });
    router.push("/dashboard/appointments");
  }

  return (
    <div>
      <PageHeader
        title={appointment.refNumber}
        subtitle={BOOKING_TYPE_LABELS[appointment.bookingType]}
        backHref="/dashboard/appointments"
        actions={
          <>
            <a href={`/book/${appointment.refNumber}`} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="sm"><ExternalLink className="w-3.5 h-3.5 mr-1.5" />Public View</Button>
            </a>
            {canDelete && (
              <Button variant="destructive" size="sm" onClick={deleteApt}>Delete</Button>
            )}
          </>
        }
      />

      {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">{error}</div>}
      {saved && <div className="mb-4 bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg px-4 py-3">Changes saved.</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Booker info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-border shadow-sm p-6">
            <h2 className="font-semibold text-brand-primary mb-4">Booking Details</h2>
            <div className="space-y-3">
              <InfoRow icon={<Calendar className="w-4 h-4" />} label="Date & Time" value={new Date(appointment.startTime).toLocaleString("en-AU", { dateStyle: "full", timeStyle: "short" })} />
              <InfoRow icon={<Clock className="w-4 h-4" />} label="Duration" value={`${appointment.durationMinutes} minutes`} />
              <InfoRow icon={<User className="w-4 h-4" />} label="Booker" value={appointment.bookerName} />
              <InfoRow icon={<Mail className="w-4 h-4" />} label="Email" value={appointment.bookerEmail} />
              {appointment.bookerPhone && <InfoRow icon={<Phone className="w-4 h-4" />} label="Phone" value={appointment.bookerPhone} />}
              {appointment.bookerCompany && <InfoRow icon={<Building2 className="w-4 h-4" />} label="Company" value={appointment.bookerCompany} />}
              <InfoRow icon={<Clock className="w-4 h-4" />} label="Timezone" value={appointment.bookerTimezone} />
              {appointment.bookerNotes && (
                <div className="pt-2 border-t border-border">
                  <p className="text-xs text-muted-foreground mb-1">Booker Notes</p>
                  <p className="text-sm">{appointment.bookerNotes}</p>
                </div>
              )}
              {appointment.rescheduledCount > 0 && (
                <InfoRow icon={<RefreshCw className="w-4 h-4" />} label="Rescheduled" value={`${appointment.rescheduledCount}×`} />
              )}
              {appointment.cancelReason && (
                <InfoRow icon={<XCircle className="w-4 h-4" />} label="Cancel Reason" value={appointment.cancelReason} />
              )}
            </div>
          </div>

          {/* Reschedule panel */}
          {rescheduleView && (
            <div className="bg-white rounded-2xl border border-border shadow-sm p-6">
              <h2 className="font-semibold text-brand-primary mb-4">Reschedule</h2>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <Label>New Date</Label>
                  <Input type="date" className="mt-1" value={newDate} min={new Date().toISOString().split("T")[0]} onChange={(e) => setNewDate(e.target.value)} />
                </div>
                <div>
                  <Label>New Time</Label>
                  <Input type="time" className="mt-1" value={newTime} onChange={(e) => setNewTime(e.target.value)} />
                </div>
              </div>
              <div className="flex gap-3">
                <Button onClick={reschedule} disabled={actionLoading}>{actionLoading ? "Saving…" : "Confirm"}</Button>
                <Button variant="ghost" onClick={() => setRescheduleView(false)}>Cancel</Button>
              </div>
            </div>
          )}

          {/* Cancel panel */}
          {cancelView && (
            <div className="bg-white rounded-2xl border border-border shadow-sm p-6">
              <h2 className="font-semibold text-brand-primary mb-4">Cancel Appointment</h2>
              <div className="mb-4">
                <Label>Reason (optional)</Label>
                <Textarea className="mt-1" rows={3} value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} />
              </div>
              <div className="flex gap-3">
                <Button variant="destructive" onClick={cancel} disabled={actionLoading}>{actionLoading ? "Cancelling…" : "Confirm Cancel"}</Button>
                <Button variant="ghost" onClick={() => setCancelView(false)}>Back</Button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Management panel */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-brand-primary">Manage</h2>
              <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold", BOOKING_STATUS_COLORS[appointment.status])}>
                {BOOKING_STATUS_LABELS[appointment.status]}
              </span>
            </div>

            {canUpdate && (
              <div className="space-y-4">
                <div>
                  <Label>Status</Label>
                  <Select value={status} onValueChange={(v) => setStatus(v as BookingStatus)}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((s) => (
                        <SelectItem key={s} value={s}>{BOOKING_STATUS_LABELS[s]}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Assign Staff</Label>
                  <Select value={staffId || "unassigned"} onValueChange={(v) => setStaffId(v === "unassigned" ? "" : v)}>
                    <SelectTrigger className="mt-1"><SelectValue placeholder="Unassigned" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unassigned">Unassigned</SelectItem>
                      {staffList.map((s) => (
                        <SelectItem key={s.id} value={s.id}>{s.name}{s.title ? ` – ${s.title}` : ""}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Meeting URL</Label>
                  <Input className="mt-1" value={meetingUrl} onChange={(e) => setMeetingUrl(e.target.value)} placeholder="https://meet.google.com/…" />
                </div>

                <div>
                  <Label>Internal Notes</Label>
                  <Textarea className="mt-1" rows={4} value={internalNotes} onChange={(e) => setInternalNotes(e.target.value)} placeholder="Notes visible only to staff…" />
                </div>

                <Button className="w-full" onClick={save} disabled={saving}>
                  <Save className="w-4 h-4 mr-1.5" />{saving ? "Saving…" : "Save Changes"}
                </Button>

                {!["CANCELLED", "COMPLETED"].includes(appointment.status) && (
                  <div className="flex gap-2 pt-1">
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => { setRescheduleView(true); setCancelView(false); }}>
                      <RefreshCw className="w-3.5 h-3.5 mr-1" />Reschedule
                    </Button>
                    <Button variant="destructive" size="sm" className="flex-1" onClick={() => { setCancelView(true); setRescheduleView(false); }}>
                      <XCircle className="w-3.5 h-3.5 mr-1" />Cancel
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 py-1.5 border-b border-border last:border-0">
      <span className="text-muted-foreground mt-0.5 shrink-0">{icon}</span>
      <div className="flex-1 flex justify-between gap-4 text-sm">
        <span className="text-muted-foreground shrink-0">{label}</span>
        <span className="font-medium text-brand-primary text-right">{value}</span>
      </div>
    </div>
  );
}

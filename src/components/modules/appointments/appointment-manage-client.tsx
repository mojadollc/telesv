"use client";

import { useState } from "react";
import { BOOKING_TYPE_LABELS, BOOKING_STATUS_LABELS, BOOKING_STATUS_COLORS } from "@/modules/bookings";
import { BookingType, BookingStatus } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Calendar, Clock, User, Building2, Mail, Phone, RefreshCw, XCircle } from "lucide-react";

interface SafeAppointment {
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
  location: string | null;
  meetingUrl: string | null;
  rescheduledCount: number;
  cancelReason: string | null;
  staff: { name: string; title: string | null } | null;
}

export function AppointmentManageClient({ appointment: initial }: { appointment: SafeAppointment }) {
  const [appointment, setAppointment] = useState(initial);
  const [view, setView] = useState<"detail" | "reschedule" | "cancel">("detail");
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const canManage = !["CANCELLED", "COMPLETED", "NO_SHOW"].includes(appointment.status);

  async function reschedule() {
    if (!newDate || !newTime) { setError("Please select a new date and time."); return; }
    setLoading(true); setError("");
    const res = await fetch(`/api/appointments/${appointment.id}/reschedule`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ startTime: `${newDate}T${newTime}:00`, bookerEmail: appointment.bookerEmail }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error ?? "Failed to reschedule."); setLoading(false); return; }
    setAppointment({ ...appointment, startTime: data.appointment.startTime, endTime: data.appointment.endTime, status: "RESCHEDULED" });
    setSuccess("Your appointment has been rescheduled.");
    setView("detail");
    setLoading(false);
  }

  async function cancel() {
    setLoading(true); setError("");
    const res = await fetch(`/api/appointments/${appointment.id}/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: cancelReason, cancelledBy: "booker", bookerEmail: appointment.bookerEmail }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error ?? "Failed to cancel."); setLoading(false); return; }
    setAppointment({ ...appointment, status: "CANCELLED", cancelReason });
    setSuccess("Your appointment has been cancelled.");
    setView("detail");
    setLoading(false);
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
      <div className="bg-brand-primary px-6 py-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-white/60 text-xs font-medium uppercase tracking-wide">Appointment</p>
            <h1 className="text-white text-xl font-bold mt-0.5">{appointment.refNumber}</h1>
          </div>
          <span className={cn("px-3 py-1 rounded-full text-xs font-semibold", BOOKING_STATUS_COLORS[appointment.status])}>
            {BOOKING_STATUS_LABELS[appointment.status]}
          </span>
        </div>
      </div>

      <div className="p-6 space-y-4">
        {success && <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg px-4 py-3">{success}</div>}
        {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">{error}</div>}

        {view === "detail" && (
          <>
            <InfoRow icon={<Calendar className="w-4 h-4" />} label="Type" value={BOOKING_TYPE_LABELS[appointment.bookingType]} />
            <InfoRow icon={<Clock className="w-4 h-4" />} label="Date & Time" value={new Date(appointment.startTime).toLocaleString("en-AU", { dateStyle: "full", timeStyle: "short" })} />
            <InfoRow icon={<Clock className="w-4 h-4" />} label="Duration" value={`${appointment.durationMinutes} minutes`} />
            {appointment.staff && <InfoRow icon={<User className="w-4 h-4" />} label="With" value={`${appointment.staff.name}${appointment.staff.title ? ` – ${appointment.staff.title}` : ""}`} />}
            <InfoRow icon={<User className="w-4 h-4" />} label="Name" value={appointment.bookerName} />
            <InfoRow icon={<Mail className="w-4 h-4" />} label="Email" value={appointment.bookerEmail} />
            {appointment.bookerPhone && <InfoRow icon={<Phone className="w-4 h-4" />} label="Phone" value={appointment.bookerPhone} />}
            {appointment.bookerCompany && <InfoRow icon={<Building2 className="w-4 h-4" />} label="Company" value={appointment.bookerCompany} />}
            {appointment.meetingUrl && (
              <InfoRow icon={<Calendar className="w-4 h-4" />} label="Meeting Link" value={
                <a href={appointment.meetingUrl} target="_blank" rel="noopener noreferrer" className="text-brand-secondary underline">{appointment.meetingUrl}</a>
              } />
            )}
            {appointment.cancelReason && <InfoRow icon={<XCircle className="w-4 h-4" />} label="Cancel Reason" value={appointment.cancelReason} />}

            {canManage && (
              <div className="flex gap-3 pt-2">
                <Button variant="outline" size="sm" onClick={() => setView("reschedule")}>
                  <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Reschedule
                </Button>
                <Button variant="destructive" size="sm" onClick={() => setView("cancel")}>
                  <XCircle className="w-3.5 h-3.5 mr-1.5" /> Cancel
                </Button>
              </div>
            )}
          </>
        )}

        {view === "reschedule" && (
          <div className="space-y-4">
            <h2 className="font-semibold text-brand-primary">Reschedule Appointment</h2>
            <div className="grid grid-cols-2 gap-4">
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
              <Button onClick={reschedule} disabled={loading}>{loading ? "Saving…" : "Confirm Reschedule"}</Button>
              <Button variant="ghost" onClick={() => { setView("detail"); setError(""); }}>Cancel</Button>
            </div>
          </div>
        )}

        {view === "cancel" && (
          <div className="space-y-4">
            <h2 className="font-semibold text-brand-primary">Cancel Appointment</h2>
            <p className="text-sm text-muted-foreground">Are you sure you want to cancel <strong>{appointment.refNumber}</strong>?</p>
            <div>
              <Label>Reason (optional)</Label>
              <Textarea className="mt-1" rows={3} value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} placeholder="Let us know why you're cancelling…" />
            </div>
            <div className="flex gap-3">
              <Button variant="destructive" onClick={cancel} disabled={loading}>{loading ? "Cancelling…" : "Yes, Cancel"}</Button>
              <Button variant="ghost" onClick={() => { setView("detail"); setError(""); }}>Keep Appointment</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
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

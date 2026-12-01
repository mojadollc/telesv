"use client";

import { useState } from "react";
import { BOOKING_TYPE_LABELS, BOOKING_TYPE_DESCRIPTIONS, TIMEZONES, SLOT_DURATIONS } from "@/modules/bookings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle, ChevronLeft, ChevronRight, Calendar, Clock, User, Building2 } from "lucide-react";
import { BookingType } from "@prisma/client";

type Step = "type" | "datetime" | "contact" | "confirm" | "done";

const STEPS: Step[] = ["type", "datetime", "contact", "confirm", "done"];

const STEP_LABELS: Record<Step, string> = {
  type: "Booking Type",
  datetime: "Date & Time",
  contact: "Your Details",
  confirm: "Confirm",
  done: "Confirmed",
};

interface StaffMember { id: string; name: string; title: string | null; }
interface Slot { start: string; end: string; }

export function BookingWizard() {
  const [step, setStep] = useState<Step>("type");
  const [bookingType, setBookingType] = useState<BookingType>("GENERAL_CONSULTATION");
  const [staffId, setStaffId] = useState<string>("");
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [staffLoaded, setStaffLoaded] = useState(false);
  const [duration, setDuration] = useState(30);
  const [timezone, setTimezone] = useState("UTC");
  const [selectedDate, setSelectedDate] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ refNumber: string; startTime: string } | null>(null);
  const [error, setError] = useState("");

  const stepIndex = STEPS.indexOf(step);

  async function loadStaff() {
    if (staffLoaded) return;
    const res = await fetch("/api/appointments/staff");
    const data = await res.json();
    setStaffList(data.staff ?? []);
    setStaffLoaded(true);
  }

  async function loadSlots(date: string) {
    if (!date) return;
    setSlotsLoading(true);
    setSlots([]);
    setSelectedSlot(null);
    const params = new URLSearchParams({ date, duration: String(duration) });
    if (staffId) params.set("staffId", staffId);
    const res = await fetch(`/api/appointments/slots?${params}`);
    const data = await res.json();
    setSlots(data.slots ?? []);
    setSlotsLoading(false);
  }

  function goNext() {
    if (step === "type") { loadStaff(); setStep("datetime"); }
    else if (step === "datetime") setStep("contact");
    else if (step === "contact") setStep("confirm");
  }

  function goBack() {
    const idx = STEPS.indexOf(step);
    if (idx > 0) setStep(STEPS[idx - 1]);
  }

  async function submit() {
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingType,
          staffId: staffId || undefined,
          bookerName: form.name,
          bookerEmail: form.email,
          bookerPhone: form.phone || undefined,
          bookerCompany: form.company || undefined,
          bookerTimezone: timezone,
          startTime: selectedSlot!.start,
          durationMinutes: duration,
          bookerNotes: form.notes || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Booking failed."); setSubmitting(false); return; }
      setResult({ refNumber: data.appointment.refNumber, startTime: data.appointment.startTime });
      setStep("done");
    } catch {
      setError("Network error. Please try again.");
    }
    setSubmitting(false);
  }

  const canNext =
    (step === "type") ||
    (step === "datetime" && !!selectedSlot) ||
    (step === "contact" && !!form.name && !!form.email);

  if (step === "done" && result) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-border p-8 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-xl font-bold text-brand-primary mb-2">Booking Confirmed!</h2>
        <p className="text-muted-foreground mb-4">
          A confirmation has been sent to <strong>{form.email}</strong>.
        </p>
        <div className="bg-brand-bg rounded-xl p-4 mb-6 text-left space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Reference</span>
            <span className="font-bold text-brand-primary">{result.refNumber}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Date & Time</span>
            <span className="font-medium">{new Date(result.startTime).toLocaleString("en-AU", { dateStyle: "medium", timeStyle: "short" })}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Type</span>
            <span className="font-medium">{BOOKING_TYPE_LABELS[bookingType]}</span>
          </div>
        </div>
        <a href={`/book/${result.refNumber}`} className="text-brand-secondary text-sm underline">
          Manage your appointment →
        </a>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
      {/* Progress */}
      <div className="flex border-b border-border">
        {(["type", "datetime", "contact", "confirm"] as Step[]).map((s, i) => (
          <div
            key={s}
            className={`flex-1 py-3 text-center text-xs font-medium border-r last:border-r-0 border-border transition-colors ${
              i < stepIndex ? "bg-brand-primary text-white" :
              i === stepIndex ? "bg-brand-secondary text-white" :
              "text-muted-foreground"
            }`}
          >
            {STEP_LABELS[s]}
          </div>
        ))}
      </div>

      <div className="p-6">
        {/* Step 1: Booking Type */}
        {step === "type" && (
          <div className="space-y-3">
            <h2 className="font-semibold text-brand-primary mb-4">What type of appointment?</h2>
            {(Object.keys(BOOKING_TYPE_LABELS) as BookingType[]).map((type) => (
              <button
                key={type}
                onClick={() => setBookingType(type)}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                  bookingType === type
                    ? "border-brand-secondary bg-blue-50"
                    : "border-border hover:border-brand-accent"
                }`}
              >
                <p className="font-medium text-sm text-brand-primary">{BOOKING_TYPE_LABELS[type]}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{BOOKING_TYPE_DESCRIPTIONS[type]}</p>
              </button>
            ))}
          </div>
        )}

        {/* Step 2: Date & Time */}
        {step === "datetime" && (
          <div className="space-y-5">
            <h2 className="font-semibold text-brand-primary">Select date & time</h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Duration</Label>
                <Select value={String(duration)} onValueChange={(v) => { setDuration(Number(v)); setSlots([]); setSelectedSlot(null); }}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {SLOT_DURATIONS.map((d) => (
                      <SelectItem key={d.value} value={String(d.value)}>{d.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Your Timezone</Label>
                <Select value={timezone} onValueChange={setTimezone}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {TIMEZONES.map((tz) => (
                      <SelectItem key={tz.value} value={tz.value}>{tz.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {staffList.length > 0 && (
              <div>
                <Label>Preferred Staff (optional)</Label>
                <Select value={staffId} onValueChange={(v) => { setStaffId(v === "any" ? "" : v); setSlots([]); setSelectedSlot(null); }}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="No preference" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">No preference</SelectItem>
                    {staffList.map((s) => (
                      <SelectItem key={s.id} value={s.id}>{s.name}{s.title ? ` – ${s.title}` : ""}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div>
              <Label>Select Date</Label>
              <Input
                type="date"
                className="mt-1"
                value={selectedDate}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) => { setSelectedDate(e.target.value); loadSlots(e.target.value); }}
              />
            </div>

            {selectedDate && (
              <div>
                <Label className="mb-2 block">Available Times</Label>
                {slotsLoading && <p className="text-sm text-muted-foreground">Loading slots…</p>}
                {!slotsLoading && slots.length === 0 && (
                  <p className="text-sm text-muted-foreground">No available slots on this date.</p>
                )}
                <div className="grid grid-cols-3 gap-2">
                  {slots.map((slot) => {
                    const time = new Date(slot.start).toLocaleTimeString("en-AU", { hour: "2-digit", minute: "2-digit", hour12: true });
                    const active = selectedSlot?.start === slot.start;
                    return (
                      <button
                        key={slot.start}
                        onClick={() => setSelectedSlot(slot)}
                        className={`py-2 px-3 rounded-lg border text-sm font-medium transition-all ${
                          active ? "bg-brand-secondary text-white border-brand-secondary" : "border-border hover:border-brand-accent"
                        }`}
                      >
                        {time}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Contact Info */}
        {step === "contact" && (
          <div className="space-y-4">
            <h2 className="font-semibold text-brand-primary">Your details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Full Name *</Label>
                <Input className="mt-1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jane Smith" />
              </div>
              <div>
                <Label>Email *</Label>
                <Input className="mt-1" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="jane@company.com" />
              </div>
              <div>
                <Label>Phone</Label>
                <Input className="mt-1" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+61 400 000 000" />
              </div>
              <div>
                <Label>Company</Label>
                <Input className="mt-1" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Acme Corp" />
              </div>
            </div>
            <div>
              <Label>Notes (optional)</Label>
              <Textarea className="mt-1" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Anything you'd like us to know before the meeting…" />
            </div>
          </div>
        )}

        {/* Step 4: Confirm */}
        {step === "confirm" && (
          <div className="space-y-4">
            <h2 className="font-semibold text-brand-primary">Confirm your booking</h2>
            <div className="bg-brand-bg rounded-xl p-5 space-y-3">
              <Row icon={<Calendar className="w-4 h-4" />} label="Type" value={BOOKING_TYPE_LABELS[bookingType]} />
              <Row icon={<Clock className="w-4 h-4" />} label="Date & Time" value={
                selectedSlot
                  ? `${new Date(selectedSlot.start).toLocaleDateString("en-AU", { dateStyle: "full" })} at ${new Date(selectedSlot.start).toLocaleTimeString("en-AU", { timeStyle: "short" })}`
                  : ""
              } />
              <Row icon={<Clock className="w-4 h-4" />} label="Duration" value={`${duration} minutes`} />
              <Row icon={<User className="w-4 h-4" />} label="Name" value={form.name} />
              <Row icon={<User className="w-4 h-4" />} label="Email" value={form.email} />
              {form.company && <Row icon={<Building2 className="w-4 h-4" />} label="Company" value={form.company} />}
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
          </div>
        )}
      </div>

      {/* Navigation */}
      {step !== "done" && (
        <div className="px-6 pb-6 flex justify-between">
          <Button variant="ghost" onClick={goBack} disabled={step === "type"}>
            <ChevronLeft className="w-4 h-4 mr-1" /> Back
          </Button>
          {step === "confirm" ? (
            <Button onClick={submit} disabled={submitting}>
              {submitting ? "Booking…" : "Confirm Booking"}
            </Button>
          ) : (
            <Button onClick={goNext} disabled={!canNext}>
              Next <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-muted-foreground mt-0.5">{icon}</span>
      <div className="flex-1 flex justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium text-brand-primary text-right max-w-[60%]">{value}</span>
      </div>
    </div>
  );
}

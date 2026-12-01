"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EVENT_CATEGORY_LABELS, EVENT_VISIBILITY_LABELS } from "@/modules/events";

function toDatetimeLocal(d: string | Date | null) {
  if (!d) return "";
  const dt = new Date(d);
  return dt.toISOString().slice(0, 16);
}

export function EventEditPanel({ event }: { event: any }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    title: event.title ?? "",
    description: event.description ?? "",
    bannerImage: event.bannerImage ?? "",
    category: event.category ?? "CONFERENCE",
    startDate: toDatetimeLocal(event.startDate),
    endDate: toDatetimeLocal(event.endDate),
    timezone: event.timezone ?? "UTC",
    venue: event.venue ?? "",
    onlineMeetingUrl: event.onlineMeetingUrl ?? "",
    organizerName: event.organizerName ?? "",
    organizerEmail: event.organizerEmail ?? "",
    maxCapacity: event.maxCapacity ?? "",
    registrationDeadline: toDatetimeLocal(event.registrationDeadline),
    registrationOpen: event.registrationOpen ?? true,
    visibility: event.visibility ?? "PUBLIC",
    price: event.price ?? 0,
    certificatesEnabled: event.certificatesEnabled ?? false,
  });

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);
    try {
      const res = await fetch(`/api/events/${event.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          startDate: new Date(form.startDate).toISOString(),
          endDate: new Date(form.endDate).toISOString(),
          registrationDeadline: form.registrationDeadline ? new Date(form.registrationDeadline).toISOString() : null,
          maxCapacity: form.maxCapacity ? Number(form.maxCapacity) : null,
          price: Number(form.price),
          allowedOrgIds: event.allowedOrgIds ?? [],
        }),
      });
      if (!res.ok) throw new Error("Failed to save");
      setSuccess(true);
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card max-w-2xl">
      <h3 className="font-semibold text-brand-primary mb-5">Event Settings</h3>
      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <Label>Title *</Label>
          <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        </div>
        <div>
          <Label>Description</Label>
          <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} />
        </div>
        <div>
          <Label>Banner Image URL</Label>
          <Input value={form.bannerImage} onChange={(e) => setForm({ ...form, bannerImage: e.target.value })} placeholder="https://..." />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Category</Label>
            <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(EVENT_CATEGORY_LABELS).map(([v, l]) => (
                  <SelectItem key={v} value={v}>{l}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Visibility</Label>
            <Select value={form.visibility} onValueChange={(v) => setForm({ ...form, visibility: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(EVENT_VISIBILITY_LABELS).map(([v, l]) => (
                  <SelectItem key={v} value={v}>{l}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Start Date & Time</Label>
            <Input type="datetime-local" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
          </div>
          <div>
            <Label>End Date & Time</Label>
            <Input type="datetime-local" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Venue</Label>
            <Input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} />
          </div>
          <div>
            <Label>Online Meeting URL</Label>
            <Input value={form.onlineMeetingUrl} onChange={(e) => setForm({ ...form, onlineMeetingUrl: e.target.value })} placeholder="https://..." />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Organizer Name</Label>
            <Input value={form.organizerName} onChange={(e) => setForm({ ...form, organizerName: e.target.value })} />
          </div>
          <div>
            <Label>Organizer Email</Label>
            <Input type="email" value={form.organizerEmail} onChange={(e) => setForm({ ...form, organizerEmail: e.target.value })} />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label>Max Capacity</Label>
            <Input type="number" value={form.maxCapacity} onChange={(e) => setForm({ ...form, maxCapacity: e.target.value })} placeholder="Unlimited" />
          </div>
          <div>
            <Label>Price ($)</Label>
            <Input type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
          </div>
          <div>
            <Label>Registration Deadline</Label>
            <Input type="datetime-local" value={form.registrationDeadline} onChange={(e) => setForm({ ...form, registrationDeadline: e.target.value })} />
          </div>
        </div>
        <div className="flex gap-6">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.registrationOpen} onChange={(e) => setForm({ ...form, registrationOpen: e.target.checked })} className="rounded" />
            Registration Open
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.certificatesEnabled} onChange={(e) => setForm({ ...form, certificatesEnabled: e.target.checked })} className="rounded" />
            Enable Certificates
          </label>
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        {success && <p className="text-sm text-green-600">Saved successfully.</p>}
        <div className="flex justify-end pt-2">
          <Button type="submit" disabled={loading}>{loading ? "Saving..." : "Save Changes"}</Button>
        </div>
      </form>
    </div>
  );
}

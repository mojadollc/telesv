"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DAYS_OF_WEEK, SLOT_DURATIONS, TIMEZONES } from "@/modules/bookings";
import { Calendar, Clock, Plus, Trash2, CheckCircle, AlertCircle, Link2 } from "lucide-react";

interface AvailabilityConfig {
  workingDays: number[];
  startTime: string;
  endTime: string;
  breakStart: string | null;
  breakEnd: string | null;
  slotDuration: number;
  bufferMinutes: number;
  maxPerDay: number;
  timezone: string;
}

interface Block {
  id: string;
  date: string;
  reason: string | null;
  allDay: boolean;
}

interface Props {
  availability: AvailabilityConfig | null;
  blocks: Block[];
  gcalConnected: boolean;
  gcalSyncEnabled: boolean;
  gcalStatus?: string;
}

const DEFAULT_AVAIL: AvailabilityConfig = {
  workingDays: [1, 2, 3, 4, 5],
  startTime: "09:00",
  endTime: "17:00",
  breakStart: "12:00",
  breakEnd: "13:00",
  slotDuration: 30,
  bufferMinutes: 15,
  maxPerDay: 8,
  timezone: "UTC",
};

export function AvailabilityManager({ availability: initial, blocks: initialBlocks, gcalConnected, gcalSyncEnabled, gcalStatus }: Props) {
  const [config, setConfig] = useState<AvailabilityConfig>(initial ?? DEFAULT_AVAIL);
  const [blocks, setBlocks] = useState<Block[]>(initialBlocks);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [newBlock, setNewBlock] = useState({ date: "", reason: "", allDay: true });
  const [addingBlock, setAddingBlock] = useState(false);
  const [gcalSync, setGcalSync] = useState(gcalSyncEnabled);
  const [gcalLoading, setGcalLoading] = useState(false);

  function toggleDay(day: number) {
    setConfig((c) => ({
      ...c,
      workingDays: c.workingDays.includes(day)
        ? c.workingDays.filter((d) => d !== day)
        : [...c.workingDays, day].sort(),
    }));
  }

  async function save() {
    setSaving(true); setError(""); setSaved(false);
    const res = await fetch("/api/appointments/availability", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    if (!res.ok) { setError("Failed to save."); setSaving(false); return; }
    setSaved(true);
    setSaving(false);
  }

  async function addBlock() {
    if (!newBlock.date) return;
    const res = await fetch("/api/appointments/availability", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newBlock),
    });
    const data = await res.json();
    if (!res.ok) { setError("Failed to add block."); return; }
    setBlocks((b) => [...b, { id: data.block.id, date: data.block.date, reason: data.block.reason, allDay: data.block.allDay }]);
    setNewBlock({ date: "", reason: "", allDay: true });
    setAddingBlock(false);
  }

  async function removeBlock(id: string) {
    await fetch(`/api/appointments/availability?blockId=${id}`, { method: "DELETE" });
    setBlocks((b) => b.filter((bl) => bl.id !== id));
  }

  async function connectGcal() {
    setGcalLoading(true);
    const res = await fetch("/api/appointments/google?action=connect");
    const data = await res.json();
    if (data.authUrl) window.location.href = data.authUrl;
    else { setError("Google Calendar not configured on this server."); setGcalLoading(false); }
  }

  async function disconnectGcal() {
    setGcalLoading(true);
    await fetch("/api/appointments/google?action=disconnect");
    window.location.reload();
  }

  async function toggleGcalSync(enabled: boolean) {
    setGcalSync(enabled);
    await fetch("/api/appointments/google", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ syncEnabled: enabled }),
    });
  }

  return (
    <div>
      <PageHeader title="Availability" subtitle="Configure your working hours, blocked dates and calendar sync." backHref="/dashboard/appointments" />

      {gcalStatus === "connected" && (
        <div className="mb-4 bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg px-4 py-3 flex items-center gap-2">
          <CheckCircle className="w-4 h-4" /> Google Calendar connected successfully.
        </div>
      )}
      {gcalStatus === "error" && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> Google Calendar connection failed. Please try again.
        </div>
      )}
      {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">{error}</div>}
      {saved && <div className="mb-4 bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg px-4 py-3">Availability saved.</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Working hours */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-border shadow-sm p-6">
            <h2 className="font-semibold text-brand-primary mb-5 flex items-center gap-2">
              <Clock className="w-4 h-4" /> Working Hours
            </h2>

            <div className="mb-5">
              <Label className="mb-2 block">Working Days</Label>
              <div className="flex flex-wrap gap-2">
                {DAYS_OF_WEEK.map((d) => (
                  <button
                    key={d.value}
                    onClick={() => toggleDay(d.value)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${
                      config.workingDays.includes(d.value)
                        ? "bg-brand-secondary text-white border-brand-secondary"
                        : "border-border text-muted-foreground hover:border-brand-accent"
                    }`}
                  >
                    {d.label.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <Label>Start Time</Label>
                <Input type="time" className="mt-1" value={config.startTime} onChange={(e) => setConfig({ ...config, startTime: e.target.value })} />
              </div>
              <div>
                <Label>End Time</Label>
                <Input type="time" className="mt-1" value={config.endTime} onChange={(e) => setConfig({ ...config, endTime: e.target.value })} />
              </div>
              <div>
                <Label>Break Start</Label>
                <Input type="time" className="mt-1" value={config.breakStart ?? ""} onChange={(e) => setConfig({ ...config, breakStart: e.target.value || null })} />
              </div>
              <div>
                <Label>Break End</Label>
                <Input type="time" className="mt-1" value={config.breakEnd ?? ""} onChange={(e) => setConfig({ ...config, breakEnd: e.target.value || null })} />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <Label>Slot Duration</Label>
                <Select value={String(config.slotDuration)} onValueChange={(v) => setConfig({ ...config, slotDuration: Number(v) })}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {SLOT_DURATIONS.map((d) => <SelectItem key={d.value} value={String(d.value)}>{d.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Buffer (min)</Label>
                <Input type="number" className="mt-1" min={0} max={60} value={config.bufferMinutes} onChange={(e) => setConfig({ ...config, bufferMinutes: Number(e.target.value) })} />
              </div>
              <div>
                <Label>Max / Day</Label>
                <Input type="number" className="mt-1" min={1} max={20} value={config.maxPerDay} onChange={(e) => setConfig({ ...config, maxPerDay: Number(e.target.value) })} />
              </div>
            </div>

            <div className="mb-5">
              <Label>Timezone</Label>
              <Select value={config.timezone} onValueChange={(v) => setConfig({ ...config, timezone: v })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TIMEZONES.map((tz) => <SelectItem key={tz.value} value={tz.value}>{tz.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Save Availability"}</Button>
          </div>

          {/* Blocked Dates */}
          <div className="bg-white rounded-2xl border border-border shadow-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold text-brand-primary flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Blocked Dates & Holidays
              </h2>
              <Button size="sm" variant="outline" onClick={() => setAddingBlock(true)}>
                <Plus className="w-3.5 h-3.5 mr-1" />Add Block
              </Button>
            </div>

            {addingBlock && (
              <div className="bg-brand-bg rounded-xl p-4 mb-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Date</Label>
                    <Input type="date" className="mt-1" value={newBlock.date} onChange={(e) => setNewBlock({ ...newBlock, date: e.target.value })} />
                  </div>
                  <div>
                    <Label>Reason</Label>
                    <Input className="mt-1" value={newBlock.reason} onChange={(e) => setNewBlock({ ...newBlock, reason: e.target.value })} placeholder="Holiday, leave…" />
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button size="sm" onClick={addBlock}>Add</Button>
                  <Button size="sm" variant="ghost" onClick={() => setAddingBlock(false)}>Cancel</Button>
                </div>
              </div>
            )}

            {blocks.length === 0 ? (
              <p className="text-sm text-muted-foreground">No blocked dates.</p>
            ) : (
              <div className="space-y-2">
                {blocks.map((b) => (
                  <div key={b.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div>
                      <p className="text-sm font-medium">{new Date(b.date).toLocaleDateString("en-AU", { dateStyle: "medium" })}</p>
                      {b.reason && <p className="text-xs text-muted-foreground">{b.reason}</p>}
                    </div>
                    <Button variant="ghost" size="icon" className="w-7 h-7 text-red-500 hover:text-red-600" onClick={() => removeBlock(b.id)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Google Calendar */}
        <div>
          <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
            <h2 className="font-semibold text-brand-primary mb-4 flex items-center gap-2">
              <Link2 className="w-4 h-4" /> Google Calendar
            </h2>
            <p className="text-xs text-muted-foreground mb-4">
              Optionally sync confirmed appointments to your Google Calendar. Your calendar details are never shared with visitors.
            </p>

            {gcalConnected ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-green-700">Connected</p>
                    <p className="text-xs text-muted-foreground">Google Calendar is linked.</p>
                  </div>
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Sync new appointments</Label>
                  <Switch checked={gcalSync} onCheckedChange={toggleGcalSync} />
                </div>
                <Button variant="outline" size="sm" className="w-full" onClick={disconnectGcal} disabled={gcalLoading}>
                  Disconnect
                </Button>
              </div>
            ) : (
              <Button className="w-full" onClick={connectGcal} disabled={gcalLoading}>
                {gcalLoading ? "Redirecting…" : "Connect Google Calendar"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

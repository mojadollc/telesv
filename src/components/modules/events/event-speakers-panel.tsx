"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/shared/empty-state";
import { Mic, Plus, Trash2 } from "lucide-react";

export function EventSpeakersPanel({ eventId, speakers }: { eventId: string; speakers: any[] }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", title: "", company: "", bio: "", avatar: "" });

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch(`/api/events/${eventId}/speakers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ name: "", title: "", company: "", bio: "", avatar: "" });
    setAdding(false);
    setLoading(false);
    router.refresh();
  }

  async function handleDelete(speakerId: string) {
    await fetch(`/api/events/${eventId}/speakers?speakerId=${speakerId}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-semibold text-brand-primary">Speakers</h3>
        <Button size="sm" onClick={() => setAdding(true)}><Plus className="w-3.5 h-3.5" /> Add Speaker</Button>
      </div>

      {adding && (
        <form onSubmit={handleAdd} className="bg-brand-bg rounded-xl p-4 mb-5 space-y-3 border border-border">
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
            <div><Label>Title</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Company</Label><Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /></div>
            <div><Label>Avatar URL</Label><Input value={form.avatar} onChange={(e) => setForm({ ...form, avatar: e.target.value })} placeholder="https://..." /></div>
          </div>
          <div><Label>Bio</Label><Textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={2} /></div>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" size="sm" onClick={() => setAdding(false)}>Cancel</Button>
            <Button type="submit" size="sm" disabled={loading}>{loading ? "Adding..." : "Add Speaker"}</Button>
          </div>
        </form>
      )}

      {speakers.length === 0 && !adding ? (
        <EmptyState icon={Mic} title="No speakers yet" description="Add speakers to showcase at your event." />
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {speakers.map((s) => (
            <div key={s.id} className="flex items-start gap-3 p-3 rounded-xl border border-border bg-brand-bg/50">
              {s.avatar ? (
                <img src={s.avatar} alt={s.name} className="w-10 h-10 rounded-full object-cover shrink-0" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-brand-secondary/10 flex items-center justify-center shrink-0">
                  <Mic className="w-4 h-4 text-brand-secondary" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-brand-primary text-sm">{s.name}</p>
                {s.title && <p className="text-xs text-muted-foreground">{s.title}</p>}
                {s.company && <p className="text-xs text-muted-foreground">{s.company}</p>}
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-red-400 hover:text-red-600" onClick={() => handleDelete(s.id)}>
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

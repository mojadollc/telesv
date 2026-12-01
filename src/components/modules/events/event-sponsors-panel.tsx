"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { SPONSOR_TIERS, SPONSOR_TIER_COLORS } from "@/modules/events";
import { Award, Plus, Trash2 } from "lucide-react";

export function EventSponsorsPanel({ eventId, sponsors }: { eventId: string; sponsors: any[] }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", logo: "", website: "", tier: "GENERAL" });

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch(`/api/events/${eventId}/sponsors`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ name: "", logo: "", website: "", tier: "GENERAL" });
    setAdding(false);
    setLoading(false);
    router.refresh();
  }

  async function handleDelete(sponsorId: string) {
    await fetch(`/api/events/${eventId}/sponsors?sponsorId=${sponsorId}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-semibold text-brand-primary">Sponsors</h3>
        <Button size="sm" onClick={() => setAdding(true)}><Plus className="w-3.5 h-3.5" /> Add Sponsor</Button>
      </div>

      {adding && (
        <form onSubmit={handleAdd} className="bg-brand-bg rounded-xl p-4 mb-5 space-y-3 border border-border">
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
            <div>
              <Label>Tier</Label>
              <Select value={form.tier} onValueChange={(v) => setForm({ ...form, tier: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SPONSOR_TIERS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Logo URL</Label><Input value={form.logo} onChange={(e) => setForm({ ...form, logo: e.target.value })} placeholder="https://..." /></div>
            <div><Label>Website</Label><Input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://..." /></div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" size="sm" onClick={() => setAdding(false)}>Cancel</Button>
            <Button type="submit" size="sm" disabled={loading}>{loading ? "Adding..." : "Add Sponsor"}</Button>
          </div>
        </form>
      )}

      {sponsors.length === 0 && !adding ? (
        <EmptyState icon={Award} title="No sponsors yet" description="Add sponsors to display on your event page." />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sponsors.map((s) => (
            <div key={s.id} className="flex items-center gap-3 p-3 rounded-xl border border-border bg-brand-bg/50">
              {s.logo ? (
                <img src={s.logo} alt={s.name} className="w-10 h-10 object-contain shrink-0" />
              ) : (
                <div className="w-10 h-10 rounded-lg bg-brand-secondary/10 flex items-center justify-center shrink-0">
                  <Award className="w-4 h-4 text-brand-secondary" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-brand-primary text-sm truncate">{s.name}</p>
                <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium ${SPONSOR_TIER_COLORS[s.tier]}`}>
                  {s.tier}
                </span>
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

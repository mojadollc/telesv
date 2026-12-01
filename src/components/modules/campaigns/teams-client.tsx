"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Users, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { EmptyState } from "@/components/shared/empty-state";

interface Props { teams: any[]; agents: any[]; campaigns: any[] }

export function TeamsClient({ teams, agents, campaigns }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const body: any = Object.fromEntries(fd.entries());
    if (body.capacity) body.capacity = Number(body.capacity);
    try {
      const res = await fetch("/api/ops/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error();
      toast({ title: "Team created" });
      setShowForm(false);
      router.refresh();
    } catch {
      toast({ title: "Error", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  async function addMember(teamId: string, agentId: string) {
    await fetch(`/api/ops/teams/${teamId}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ agentId, role: "AGENT" }),
    });
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setShowForm(true)} className="gap-2"><Plus className="w-4 h-4" /> New Team</Button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">New Operations Team</h3>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><label className="block text-xs font-medium text-gray-600 mb-1">Team Name *</label>
              <input name="name" required className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none" /></div>
            <div><label className="block text-xs font-medium text-gray-600 mb-1">Code *</label>
              <input name="code" required placeholder="e.g. TEAM-A" className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none" /></div>
            <div><label className="block text-xs font-medium text-gray-600 mb-1">Capacity</label>
              <input name="capacity" type="number" defaultValue={10} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none" /></div>
            <div><label className="block text-xs font-medium text-gray-600 mb-1">Campaign</label>
              <select name="campaignId" className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none">
                <option value="">No campaign</option>
                {campaigns.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select></div>
            <div className="md:col-span-3 flex gap-3">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit" disabled={loading}>{loading ? "Creating..." : "Create Team"}</Button>
            </div>
          </form>
        </div>
      )}

      {teams.length === 0 ? (
        <EmptyState icon={Users} title="No teams yet" description="Create your first operations team." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {teams.map((team: any) => {
            const memberIds = new Set(team.members.map((m: any) => m.agentId));
            const available = agents.filter((a: any) => !memberIds.has(a.id));
            return (
              <div key={team.id} className="bg-white rounded-xl border border-gray-100 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-900">{team.name}</p>
                    <p className="text-xs font-mono text-gray-400">{team.code} · {team.campaign?.name ?? "No campaign"}</p>
                  </div>
                  <span className="text-xs text-gray-500">{team.members.length}/{team.capacity}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {team.members.map((m: any) => (
                    <span key={m.id} className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                      {m.agent.firstName} {m.agent.lastName}
                    </span>
                  ))}
                </div>
                {available.length > 0 && team.members.length < team.capacity && (
                  <div className="flex gap-2 items-center pt-1 border-t border-gray-50">
                    <select id={`add-${team.id}`} className="flex-1 px-2 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none">
                      <option value="">Add member...</option>
                      {available.map((a: any) => <option key={a.id} value={a.id}>{a.firstName} {a.lastName}</option>)}
                    </select>
                    <Button size="sm" variant="outline" onClick={() => {
                      const sel = document.getElementById(`add-${team.id}`) as HTMLSelectElement;
                      if (sel.value) addMember(team.id, sel.value);
                    }}>Add</Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

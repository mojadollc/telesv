"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { Users, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { AGENT_STATUS_LABELS, AGENT_STATUS_COLORS } from "@/modules/operations";
import { AgentStatus } from "@prisma/client";

interface Props { agents: any[] }

export function AgentsListClient({ agents }: Props) {
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const filtered = agents.filter((a) => {
    const q = `${a.firstName} ${a.lastName} ${a.refNumber} ${a.email}`.toLowerCase();
    return !search || q.includes(search.toLowerCase());
  });

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/ops/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(fd.entries())),
      });
      if (!res.ok) throw new Error();
      toast({ title: "Agent created" });
      setShowForm(false);
      router.refresh();
    } catch {
      toast({ title: "Error", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <input type="text" placeholder="Search agents..." value={search} onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none bg-white" />
        <Button onClick={() => setShowForm(true)} className="gap-2"><Plus className="w-4 h-4" /> New Agent</Button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">New Agent Profile</h3>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><label className="block text-xs font-medium text-gray-600 mb-1">First Name *</label>
              <input name="firstName" required className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none" /></div>
            <div><label className="block text-xs font-medium text-gray-600 mb-1">Last Name *</label>
              <input name="lastName" required className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none" /></div>
            <div><label className="block text-xs font-medium text-gray-600 mb-1">Email *</label>
              <input name="email" type="email" required className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none" /></div>
            <div><label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
              <input name="phone" className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none" /></div>
            <div><label className="block text-xs font-medium text-gray-600 mb-1">Training Status</label>
              <select name="trainingStatus" className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none">
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="CERTIFIED">Certified</option>
              </select></div>
            <div className="md:col-span-3 flex gap-3">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit" disabled={loading}>{loading ? "Creating..." : "Create Agent"}</Button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-100 p-4">
        {filtered.length === 0 ? (
          <EmptyState icon={Users} title="No agents found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {["Agent", "Status", "Training", "Campaigns", "Team"].map((h) => (
                    <th key={h} className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50">
                    <td className="py-3 px-3">
                      <p className="font-medium text-gray-900">{a.firstName} {a.lastName}</p>
                      <p className="text-xs text-gray-400 font-mono">{a.refNumber}</p>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${AGENT_STATUS_COLORS[a.status as AgentStatus]}`}>
                        {AGENT_STATUS_LABELS[a.status as AgentStatus]}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-xs text-gray-600">{a.trainingStatus}</td>
                    <td className="py-3 px-3 text-xs text-gray-600">
                      {a.campaignAgents.filter((ca: any) => ca.active).map((ca: any) => ca.campaign.name).join(", ") || "—"}
                    </td>
                    <td className="py-3 px-3 text-xs text-gray-600">
                      {a.teamMemberships.filter((m: any) => m.active).map((m: any) => m.team.name).join(", ") || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

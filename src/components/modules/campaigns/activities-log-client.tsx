"use client";

import { useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { Activity } from "lucide-react";

interface Props { activities: any[]; campaigns: any[]; agents: any[] }

export function ActivitiesLogClient({ activities, campaigns, agents }: Props) {
  const [campaignFilter, setCampaignFilter] = useState("");
  const [agentFilter, setAgentFilter] = useState("");

  const filtered = activities.filter((a) => {
    if (campaignFilter && a.campaignId !== campaignFilter) return false;
    if (agentFilter && a.agentId !== agentFilter) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <select value={campaignFilter} onChange={(e) => setCampaignFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none bg-white">
          <option value="">All Campaigns</option>
          {campaigns.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={agentFilter} onChange={(e) => setAgentFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none bg-white">
          <option value="">All Agents</option>
          {agents.map((a: any) => <option key={a.id} value={a.id}>{a.firstName} {a.lastName} ({a.refNumber})</option>)}
        </select>
        <span className="px-3 py-2 text-sm text-gray-500">{filtered.length} records</span>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-4">
        {filtered.length === 0 ? (
          <EmptyState icon={Activity} title="No activities found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {["Date/Time", "Agent", "Campaign", "Activity", "Outcome", "Duration"].map((h) => (
                    <th key={h} className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50">
                    <td className="py-2.5 px-3 text-xs text-gray-500 whitespace-nowrap">
                      {new Date(a.recordedAt).toLocaleString("en-AU", { dateStyle: "short", timeStyle: "short" })}
                    </td>
                    <td className="py-2.5 px-3">
                      <p className="text-sm font-medium text-gray-800">{a.agent.firstName} {a.agent.lastName}</p>
                      <p className="text-xs text-gray-400 font-mono">{a.agent.refNumber}</p>
                    </td>
                    <td className="py-2.5 px-3 text-xs text-gray-600">{a.campaign.name}</td>
                    <td className="py-2.5 px-3">
                      <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium">{a.activityType.name}</span>
                    </td>
                    <td className="py-2.5 px-3 text-xs text-gray-600">{a.outcome ?? "—"}</td>
                    <td className="py-2.5 px-3 text-xs text-gray-600">{a.durationMins ? `${a.durationMins}m` : "—"}</td>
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

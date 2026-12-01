"use client";

import { useState } from "react";
import Link from "next/link";
import { StatCard } from "@/components/shared/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Headphones, Users, AlertTriangle, Activity, ChevronRight } from "lucide-react";
import { CAMPAIGN_STATUS_LABELS, CAMPAIGN_STATUS_COLORS, CAMPAIGN_TYPE_LABELS } from "@/modules/operations";
import { CampaignStatus } from "@prisma/client";

interface Props {
  campaigns: any[];
  statusMap: Record<string, number>;
}

export function CampaignsDashboardClient({ campaigns, statusMap }: Props) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const total = Object.values(statusMap).reduce((a, b) => a + b, 0);
  const active = statusMap["ACTIVE"] ?? 0;

  const filtered = campaigns.filter((c) => {
    if (search && !c.name.toLowerCase().includes(search.toLowerCase()) && !c.refNumber.includes(search)) return false;
    if (statusFilter && c.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Campaigns" value={total} icon={Headphones} color="blue" />
        <StatCard title="Active" value={active} icon={Activity} color="green" />
        <StatCard title="Setup / Paused" value={(statusMap["SETUP"] ?? 0) + (statusMap["PAUSED"] ?? 0)} icon={Users} color="amber" />
        <StatCard title="Completed" value={statusMap["COMPLETED"] ?? 0} icon={Headphones} color="purple" />
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { href: "/dashboard/campaigns/agents", label: "Agents" },
          { href: "/dashboard/campaigns/teams", label: "Teams" },
          { href: "/dashboard/campaigns/activities", label: "Activity Log" },
          { href: "/dashboard/campaigns/escalations", label: "Escalations" },
          { href: "/dashboard/campaigns/reports", label: "Reports" },
        ].map((l) => (
          <Link key={l.href} href={l.href} className="flex items-center justify-between p-3 bg-white rounded-xl border border-gray-100 hover:border-brand-secondary hover:shadow-sm transition-all text-sm font-medium text-gray-700">
            {l.label} <ChevronRight className="w-4 h-4 text-gray-400" />
          </Link>
        ))}
      </div>

      {/* Campaign list */}
      <div className="bg-white rounded-xl border border-gray-100 p-4">
        <div className="flex flex-wrap gap-3 mb-4">
          <input
            type="text"
            placeholder="Search campaigns..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 min-w-48 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-secondary/30"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none"
          >
            <option value="">All Statuses</option>
            {Object.entries(CAMPAIGN_STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={Headphones} title="No campaigns found" description="Create your first campaign to get started." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {["Campaign", "Type", "Client", "Agents", "Activities", "Escalations", "Status"].map((h) => (
                    <th key={h} className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-3">
                      <Link href={`/dashboard/campaigns/${c.id}`} className="hover:text-brand-secondary">
                        <p className="font-medium text-gray-900">{c.name}</p>
                        <p className="text-xs text-gray-400 font-mono">{c.refNumber}</p>
                      </Link>
                    </td>
                    <td className="py-3 px-3 text-gray-600 text-xs">{CAMPAIGN_TYPE_LABELS[c.type as keyof typeof CAMPAIGN_TYPE_LABELS]}</td>
                    <td className="py-3 px-3 text-gray-600 text-xs">{c.clientName ?? "—"}</td>
                    <td className="py-3 px-3 text-gray-600">{c._count.agents}</td>
                    <td className="py-3 px-3 text-gray-600">{c._count.activities}</td>
                    <td className="py-3 px-3">
                      {c._count.escalations > 0 ? (
                        <span className="flex items-center gap-1 text-red-600 text-xs font-medium">
                          <AlertTriangle className="w-3 h-3" />{c._count.escalations}
                        </span>
                      ) : <span className="text-gray-400">—</span>}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${CAMPAIGN_STATUS_COLORS[c.status as CampaignStatus]}`}>
                        {CAMPAIGN_STATUS_LABELS[c.status as CampaignStatus]}
                      </span>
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

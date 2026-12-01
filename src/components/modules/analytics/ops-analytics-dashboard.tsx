"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { StatCard } from "@/components/shared/stat-card";
import { SimpleBarChart, SimplePieChart } from "./charts";
import { AnalyticsFilterBar } from "./analytics-filter-bar";
import { Activity, Star, AlertTriangle } from "lucide-react";

interface OpsData {
  summary: { totalActivities: number; avgQaScore: number | null; qaReviews: number };
  activityByType: { typeId: string; name: string; count: number }[];
  activityByAgent: { agentId: string; name: string; count: number }[];
  activityByCampaign: { campaignId: string; name: string; count: number }[];
  escalationStats: { status: string; count: number }[];
}

interface OpsAnalyticsDashboardProps {
  campaigns: { id: string; name: string }[];
}

export function OpsAnalyticsDashboard({ campaigns }: OpsAnalyticsDashboardProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const days = searchParams.get("days") ?? "30";
  const campaignId = searchParams.get("campaignId") ?? "";
  const [data, setData] = useState<OpsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ days, ...(campaignId ? { campaignId } : {}) });
    fetch(`/api/analytics/operations?${params}`)
      .then((r) => r.json())
      .then((r) => { setData(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [days, campaignId]);

  const setCampaign = (val: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (val) params.set("campaignId", val); else params.delete("campaignId");
    router.push(`${pathname}?${params.toString()}`);
  };

  const campaignFilter = (
    <select
      value={campaignId}
      onChange={(e) => setCampaign(e.target.value)}
      className="h-9 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-secondary"
    >
      <option value="">All Campaigns</option>
      {campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
    </select>
  );

  return (
    <div className="space-y-6">
      <AnalyticsFilterBar exportType="activities" extraFilters={campaignFilter} />

      {loading ? (
        <div className="grid grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="stat-card animate-pulse h-24 bg-gray-100 rounded-xl" />)}
        </div>
      ) : data && (
        <>
          <div className="grid grid-cols-3 gap-4">
            <StatCard title="Total Activities" value={data.summary.totalActivities} icon={Activity} color="blue" />
            <StatCard title="Avg QA Score" value={data.summary.avgQaScore != null ? `${data.summary.avgQaScore}/100` : "—"} icon={Star} color="amber" />
            <StatCard title="QA Reviews" value={data.summary.qaReviews} icon={AlertTriangle} color="purple" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-brand-primary mb-4">Activity by Type</h3>
              <SimpleBarChart data={data.activityByType.map((r) => ({ name: r.name, value: r.count }))} />
            </div>
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-brand-primary mb-4">Escalation Status</h3>
              <SimplePieChart data={data.escalationStats.map((r) => ({ name: r.status, value: r.count }))} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-brand-primary mb-4">Top Agents by Activity</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="pb-2 font-medium">Agent</th>
                      <th className="pb-2 font-medium text-right">Activities</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.activityByAgent.slice(0, 10).map((r) => (
                      <tr key={r.agentId} className="border-b last:border-0 hover:bg-brand-bg/50">
                        <td className="py-2.5 font-medium">{r.name}</td>
                        <td className="py-2.5 text-right">{r.count}</td>
                      </tr>
                    ))}
                    {!data.activityByAgent.length && (
                      <tr><td colSpan={2} className="py-4 text-center text-muted-foreground">No data</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-brand-primary mb-4">Activity by Campaign</h3>
              <SimpleBarChart data={data.activityByCampaign.map((r) => ({ name: r.name, value: r.count }))} color="#55A9E8" />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

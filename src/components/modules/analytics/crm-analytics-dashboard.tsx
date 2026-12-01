"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { StatCard } from "@/components/shared/stat-card";
import { SimpleBarChart, SimplePieChart } from "./charts";
import { AnalyticsFilterBar } from "./analytics-filter-bar";
import { TrendingUp, TrendingDown, Activity, Link } from "lucide-react";

interface CrmData {
  bySource: { source: string; count: number }[];
  byStatus: { status: string; count: number }[];
  repPerformance: { repId: string | null; repName: string; leads: number; dealValue: number }[];
  summary: { followUpActivity: number; wonDeals: number; lostDeals: number };
}

export function CrmAnalyticsDashboard() {
  const searchParams = useSearchParams();
  const days = searchParams.get("days") ?? "30";
  const [data, setData] = useState<CrmData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/analytics/crm?days=${days}`)
      .then((r) => r.json())
      .then((r) => { setData(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [days]);

  return (
    <div className="space-y-6">
      <AnalyticsFilterBar exportType="leads" />

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="stat-card animate-pulse h-24 bg-gray-100 rounded-xl" />)}
        </div>
      ) : data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <StatCard title="Won Deals" value={data.summary.wonDeals} icon={TrendingUp} color="green" />
            <StatCard title="Lost Deals" value={data.summary.lostDeals} icon={TrendingDown} color="amber" />
            <StatCard title="Follow-up Activities" value={data.summary.followUpActivity} icon={Activity} color="blue" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-brand-primary mb-4">Lead Sources</h3>
              <SimplePieChart data={data.bySource.map((r) => ({ name: r.source, value: r.count }))} />
            </div>
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-brand-primary mb-4">Pipeline by Status</h3>
              <SimpleBarChart data={data.byStatus.map((r) => ({ name: r.status.replace(/_/g, " "), value: r.count }))} />
            </div>
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-semibold text-brand-primary mb-4">Rep Performance</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 font-medium">Representative</th>
                    <th className="pb-2 font-medium text-right">Leads</th>
                    <th className="pb-2 font-medium text-right">Deal Value</th>
                  </tr>
                </thead>
                <tbody>
                  {data.repPerformance.map((r) => (
                    <tr key={r.repId ?? r.repName} className="border-b last:border-0 hover:bg-brand-bg/50">
                      <td className="py-2.5 font-medium">{r.repName}</td>
                      <td className="py-2.5 text-right">{r.leads}</td>
                      <td className="py-2.5 text-right">${r.dealValue.toLocaleString()}</td>
                    </tr>
                  ))}
                  {!data.repPerformance.length && (
                    <tr><td colSpan={3} className="py-4 text-center text-muted-foreground">No data</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

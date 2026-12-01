"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { StatCard } from "@/components/shared/stat-card";
import { SimpleBarChart, SimplePieChart } from "./charts";
import { AnalyticsFilterBar } from "./analytics-filter-bar";
import { FileText, Star, Video, Send, UserCheck } from "lucide-react";

interface RecruitmentData {
  summary: { total: number; shortlisted: number; interviews: number; offerSent: number; hired: number };
  byStatus: { status: string; count: number }[];
  byJob: { jobId: string; title: string; count: number }[];
  jobStats: { id: string; title: string; refNumber: string; status: string; applications: number }[];
}

export function RecruitmentAnalyticsDashboard() {
  const searchParams = useSearchParams();
  const days = searchParams.get("days") ?? "30";
  const [data, setData] = useState<RecruitmentData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/analytics/recruitment?days=${days}`)
      .then((r) => r.json())
      .then((r) => { setData(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [days]);

  return (
    <div className="space-y-6">
      <AnalyticsFilterBar exportType="applications" />

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className="stat-card animate-pulse h-24 bg-gray-100 rounded-xl" />)}
        </div>
      ) : data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <StatCard title="Applications" value={data.summary.total} icon={FileText} color="blue" />
            <StatCard title="Shortlisted" value={data.summary.shortlisted} icon={Star} color="amber" />
            <StatCard title="Interviews" value={data.summary.interviews} icon={Video} color="purple" />
            <StatCard title="Offers Sent" value={data.summary.offerSent} icon={Send} color="teal" />
            <StatCard title="Hired" value={data.summary.hired} icon={UserCheck} color="green" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-brand-primary mb-4">Application Pipeline</h3>
              <SimpleBarChart data={data.byStatus.map((r) => ({ name: r.status.replace(/_/g, " "), value: r.count }))} />
            </div>
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-brand-primary mb-4">Applications by Job</h3>
              <SimplePieChart data={data.byJob.map((r) => ({ name: r.title, value: r.count }))} />
            </div>
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-semibold text-brand-primary mb-4">Job Listings</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 font-medium">Ref</th>
                    <th className="pb-2 font-medium">Title</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 font-medium text-right">Applications</th>
                  </tr>
                </thead>
                <tbody>
                  {data.jobStats.map((j) => (
                    <tr key={j.id} className="border-b last:border-0 hover:bg-brand-bg/50">
                      <td className="py-2.5 text-muted-foreground font-mono text-xs">{j.refNumber}</td>
                      <td className="py-2.5 font-medium">{j.title}</td>
                      <td className="py-2.5"><span className="badge">{j.status}</span></td>
                      <td className="py-2.5 text-right font-medium">{j.applications}</td>
                    </tr>
                  ))}
                  {!data.jobStats.length && (
                    <tr><td colSpan={4} className="py-4 text-center text-muted-foreground">No data</td></tr>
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

"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { StatCard } from "@/components/shared/stat-card";
import { SimpleBarChart, SimplePieChart } from "./charts";
import { AnalyticsFilterBar } from "./analytics-filter-bar";
import { CalendarDays, Users, UserCheck } from "lucide-react";
import { format } from "date-fns";

interface EventsData {
  summary: { totalRegistrations: number; attended: number; checkedIn: number };
  byStatus: { status: string; count: number }[];
  byCategory: { category: string; count: number }[];
  regByStatus: { status: string; count: number }[];
  eventBreakdown: { id: string; title: string; startDate: string; status: string; capacity: number | null; registrations: number }[];
}

export function EventsAnalyticsDashboard() {
  const searchParams = useSearchParams();
  const days = searchParams.get("days") ?? "90";
  const [data, setData] = useState<EventsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/analytics/events?days=${days}`)
      .then((r) => r.json())
      .then((r) => { setData(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [days]);

  return (
    <div className="space-y-6">
      <AnalyticsFilterBar />

      {loading ? (
        <div className="grid grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="stat-card animate-pulse h-24 bg-gray-100 rounded-xl" />)}
        </div>
      ) : data && (
        <>
          <div className="grid grid-cols-3 gap-4">
            <StatCard title="Total Registrations" value={data.summary.totalRegistrations} icon={Users} color="blue" />
            <StatCard title="Attended" value={data.summary.attended} icon={UserCheck} color="green" />
            <StatCard title="Checked In" value={data.summary.checkedIn} icon={CalendarDays} color="teal" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-brand-primary mb-4">Events by Category</h3>
              <SimplePieChart data={data.byCategory.map((r) => ({ name: r.category, value: r.count }))} />
            </div>
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-brand-primary mb-4">Registration Status</h3>
              <SimpleBarChart data={data.regByStatus.map((r) => ({ name: r.status, value: r.count }))} />
            </div>
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-semibold text-brand-primary mb-4">Event Breakdown</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 font-medium">Event</th>
                    <th className="pb-2 font-medium">Date</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 font-medium text-right">Capacity</th>
                    <th className="pb-2 font-medium text-right">Registrations</th>
                  </tr>
                </thead>
                <tbody>
                  {data.eventBreakdown.map((e) => (
                    <tr key={e.id} className="border-b last:border-0 hover:bg-brand-bg/50">
                      <td className="py-2.5 font-medium">{e.title}</td>
                      <td className="py-2.5 text-muted-foreground">{format(new Date(e.startDate), "dd MMM yyyy")}</td>
                      <td className="py-2.5"><span className="badge">{e.status}</span></td>
                      <td className="py-2.5 text-right">{e.capacity ?? "—"}</td>
                      <td className="py-2.5 text-right font-medium">{e.registrations}</td>
                    </tr>
                  ))}
                  {!data.eventBreakdown.length && (
                    <tr><td colSpan={5} className="py-4 text-center text-muted-foreground">No data</td></tr>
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

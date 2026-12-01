"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { StatCard } from "@/components/shared/stat-card";
import { SimpleBarChart, SimplePieChart } from "./charts";
import { AnalyticsFilterBar } from "./analytics-filter-bar";
import { CalendarCheck, CheckCircle, XCircle, AlertCircle, Calendar } from "lucide-react";

interface BookingsData {
  summary: { total: number; confirmed: number; completed: number; cancelled: number; noShow: number };
  byStatus: { status: string; count: number }[];
  byType: { type: string; count: number }[];
  byStaff: { staffId: string | null; name: string; count: number }[];
}

export function BookingsAnalyticsDashboard() {
  const searchParams = useSearchParams();
  const days = searchParams.get("days") ?? "30";
  const [data, setData] = useState<BookingsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/analytics/bookings?days=${days}`)
      .then((r) => r.json())
      .then((r) => { setData(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [days]);

  return (
    <div className="space-y-6">
      <AnalyticsFilterBar exportType="appointments" />

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className="stat-card animate-pulse h-24 bg-gray-100 rounded-xl" />)}
        </div>
      ) : data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <StatCard title="Total" value={data.summary.total} icon={Calendar} color="blue" />
            <StatCard title="Confirmed" value={data.summary.confirmed} icon={CalendarCheck} color="teal" />
            <StatCard title="Completed" value={data.summary.completed} icon={CheckCircle} color="green" />
            <StatCard title="Cancelled" value={data.summary.cancelled} icon={XCircle} color="amber" />
            <StatCard title="No-Shows" value={data.summary.noShow} icon={AlertCircle} color="pink" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-brand-primary mb-4">By Booking Type</h3>
              <SimpleBarChart data={data.byType.map((r) => ({ name: r.type.replace(/_/g, " "), value: r.count }))} />
            </div>
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-brand-primary mb-4">Status Breakdown</h3>
              <SimplePieChart data={data.byStatus.map((r) => ({ name: r.status, value: r.count }))} />
            </div>
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-semibold text-brand-primary mb-4">Staff Bookings</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 font-medium">Staff Member</th>
                    <th className="pb-2 font-medium text-right">Appointments</th>
                  </tr>
                </thead>
                <tbody>
                  {data.byStaff.map((r) => (
                    <tr key={r.staffId ?? r.name} className="border-b last:border-0 hover:bg-brand-bg/50">
                      <td className="py-2.5 font-medium">{r.name}</td>
                      <td className="py-2.5 text-right">{r.count}</td>
                    </tr>
                  ))}
                  {!data.byStaff.length && (
                    <tr><td colSpan={2} className="py-4 text-center text-muted-foreground">No data</td></tr>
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

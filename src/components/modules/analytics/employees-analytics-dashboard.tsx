"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { StatCard } from "@/components/shared/stat-card";
import { SimpleBarChart, SimplePieChart } from "./charts";
import { AnalyticsFilterBar } from "./analytics-filter-bar";
import { Users, UserCheck, UserPlus } from "lucide-react";

interface EmployeesData {
  summary: { totalActive: number; onLeave: number; newHires: number };
  byStatus: { status: string; count: number }[];
  byDepartment: { deptId: string | null; name: string; count: number }[];
  byEmploymentType: { type: string; count: number }[];
  leaveStats: { status: string; count: number }[];
  trainingStats: { status: string; count: number }[];
}

export function EmployeesAnalyticsDashboard() {
  const searchParams = useSearchParams();
  const days = searchParams.get("days") ?? "30";
  const [data, setData] = useState<EmployeesData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/analytics/employees?days=${days}`)
      .then((r) => r.json())
      .then((r) => { setData(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [days]);

  return (
    <div className="space-y-6">
      <AnalyticsFilterBar exportType="employees" />

      {loading ? (
        <div className="grid grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="stat-card animate-pulse h-24 bg-gray-100 rounded-xl" />)}
        </div>
      ) : data && (
        <>
          <div className="grid grid-cols-3 gap-4">
            <StatCard title="Active Employees" value={data.summary.totalActive} icon={Users} color="blue" />
            <StatCard title="On Leave" value={data.summary.onLeave} icon={UserCheck} color="amber" />
            <StatCard title="New Hires" value={data.summary.newHires} icon={UserPlus} color="green" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-brand-primary mb-4">Headcount by Department</h3>
              <SimpleBarChart data={data.byDepartment.map((r) => ({ name: r.name, value: r.count }))} />
            </div>
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-brand-primary mb-4">Employment Type</h3>
              <SimplePieChart data={data.byEmploymentType.map((r) => ({ name: r.type, value: r.count }))} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-brand-primary mb-4">Leave Requests</h3>
              <SimpleBarChart data={data.leaveStats.map((r) => ({ name: r.status, value: r.count }))} color="#f59e0b" />
            </div>
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-brand-primary mb-4">Training Status</h3>
              <SimplePieChart data={data.trainingStats.map((r) => ({ name: r.status, value: r.count }))} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

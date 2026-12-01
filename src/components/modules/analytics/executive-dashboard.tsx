"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { StatCard } from "@/components/shared/stat-card";
import { SimpleBarChart, SimplePieChart } from "./charts";
import { AnalyticsFilterBar } from "./analytics-filter-bar";
import {
  Users, Handshake, Briefcase, MessageSquare, TrendingUp,
  CalendarCheck, CalendarDays, UserCheck, Megaphone,
} from "lucide-react";

interface ExecData {
  stats: {
    totalClients: number; activePartners: number; activeServices: number;
    newInquiries: number; convertedLeads: number; totalAppointments: number;
    upcomingEvents: number; newApplications: number; activeCampaigns: number;
  };
  leadsByStatus: { status: string; count: number }[];
  appointmentsByStatus: { status: string; count: number }[];
}

export function ExecutiveDashboard() {
  const searchParams = useSearchParams();
  const days = searchParams.get("days") ?? "30";
  const [data, setData] = useState<ExecData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/analytics/executive?days=${days}`)
      .then((r) => r.json())
      .then((r) => { setData(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [days]);

  const s = data?.stats;

  return (
    <div className="space-y-6">
      <AnalyticsFilterBar />

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="stat-card animate-pulse h-24 bg-gray-100 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <StatCard title="Total Clients" value={s?.totalClients ?? 0} icon={Users} color="blue" />
          <StatCard title="Active Partners" value={s?.activePartners ?? 0} icon={Handshake} color="purple" />
          <StatCard title="Active Services" value={s?.activeServices ?? 0} icon={Briefcase} color="teal" />
          <StatCard title="New Inquiries" value={s?.newInquiries ?? 0} icon={MessageSquare} color="amber" />
          <StatCard title="Converted Leads" value={s?.convertedLeads ?? 0} icon={TrendingUp} color="green" />
          <StatCard title="Appointments" value={s?.totalAppointments ?? 0} icon={CalendarCheck} color="blue" />
          <StatCard title="Upcoming Events" value={s?.upcomingEvents ?? 0} icon={CalendarDays} color="pink" />
          <StatCard title="New Applications" value={s?.newApplications ?? 0} icon={UserCheck} color="purple" />
          <StatCard title="Active Campaigns" value={s?.activeCampaigns ?? 0} icon={Megaphone} color="amber" />
        </div>
      )}

      {data && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-brand-primary mb-4">Lead Pipeline</h3>
            <SimpleBarChart
              data={data.leadsByStatus.map((r) => ({ name: r.status.replace(/_/g, " "), value: r.count }))}
            />
          </div>
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-brand-primary mb-4">Appointment Status</h3>
            <SimplePieChart
              data={data.appointmentsByStatus.map((r) => ({ name: r.status.replace(/_/g, " "), value: r.count }))}
            />
          </div>
        </div>
      )}
    </div>
  );
}

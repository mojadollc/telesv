import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { StatCard } from "@/components/shared/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import {
  Users, Building2, Calendar, Headphones,
  Sun, Star, TrendingUp, Activity,
} from "lucide-react";

async function getDashboardStats(organizationId: string) {
  const [clients, appointments, campaigns, solarLeads, jobs, employees] = await Promise.all([
    prisma.client.count({ where: { organizationId } }),
    prisma.appointment.count({ where: { organizationId, status: "CONFIRMED" } }),
    prisma.campaign.count({ where: { organizationId, status: "ACTIVE" } }),
    prisma.solarLead.count({ where: { organizationId } }),
    prisma.job.count({ where: { organizationId, published: true } }),
    prisma.employee.count({ where: { status: "ACTIVE" } }),
  ]);
  return { clients, appointments, campaigns, solarLeads, jobs, employees };
}

async function getRecentActivity(organizationId: string) {
  return prisma.activityLog.findMany({
    where: { user: { organizationId } },
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 8,
  });
}

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const { organizationId, name } = session.user;
  const firstName = name.split(" ")[0];

  const [stats, activity] = await Promise.all([
    getDashboardStats(organizationId),
    getRecentActivity(organizationId),
  ]);

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Welcome back, {firstName} 👋</h1>
        <p className="page-subtitle">Here's what's happening across your platform today.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active Clients" value={stats.clients} icon={Building2} trend="+12%" trendUp color="blue" />
        <StatCard title="Scheduled Meetings" value={stats.appointments} icon={Calendar} color="purple" />
        <StatCard title="Active Campaigns" value={stats.campaigns} icon={Headphones} color="green" />
        <StatCard title="Solar Leads" value={stats.solarLeads} icon={Sun} trend="+8%" trendUp color="amber" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Open Positions" value={stats.jobs} icon={Star} color="pink" />
        <StatCard title="Active Employees" value={stats.employees} icon={Users} color="teal" />
        <StatCard title="Platform Uptime" value="99.9%" icon={Activity} color="green" />
        <StatCard title="Growth Rate" value="+24%" icon={TrendingUp} trendUp color="blue" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {activity.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No recent activity yet.</p>
          ) : (
            <ul className="space-y-3">
              {activity.map((log) => (
                <li key={log.id} className="flex items-start gap-3 text-sm">
                  <div className="w-2 h-2 rounded-full bg-brand-accent mt-1.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="font-medium text-foreground">{log.user?.name}</span>
                    <span className="text-muted-foreground"> {log.action.replace(/_/g, " ").toLowerCase()}</span>
                    {log.entity && (
                      <Badge variant="outline" className="ml-2 text-[10px]">{log.entity}</Badge>
                    )}
                  </div>
                  <span className="text-muted-foreground text-xs shrink-0">{formatDate(log.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

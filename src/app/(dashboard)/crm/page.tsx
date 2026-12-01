import { redirect } from "next/navigation";
import Link from "next/link";
import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { buildLeadScope, LEAD_STATUS_LABELS, LEAD_STATUS_COLORS, PRIORITY_COLORS } from "@/modules/crm";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  Users, TrendingUp, Target, Calendar, CheckCircle2,
  AlertCircle, Trophy, XCircle, Plus, ArrowRight,
} from "lucide-react";

export default async function CRMPage() {
  let session;
  try {
    session = await requirePermission("leads:read");
  } catch {
    redirect("/forbidden");
  }

  const scope = buildLeadScope(session.user.organizationId, session.user.id, session.user.role);
  const now = new Date();
  const weekEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [
    totalLeads, newLeads, qualified, openOpportunities,
    wonDeals, lostDeals, pendingFollowUp,
    recentLeads, followUpLeads, wonValue,
  ] = await Promise.all([
    prisma.lead.count({ where: scope }),
    prisma.lead.count({ where: { ...scope, status: "NEW_INQUIRY" } }),
    prisma.lead.count({ where: { ...scope, status: "QUALIFIED" } }),
    prisma.lead.count({ where: { ...scope, status: { in: ["QUALIFIED","APPOINTMENT_SCHEDULED","MEETING_COMPLETED","PROPOSAL_SENT","NEGOTIATION"] } } }),
    prisma.lead.count({ where: { ...scope, status: "WON" } }),
    prisma.lead.count({ where: { ...scope, status: "LOST" } }),
    prisma.lead.count({ where: { ...scope, followUpDate: { lte: weekEnd }, status: { notIn: ["WON","LOST"] } } }),
    prisma.lead.findMany({
      where: scope,
      include: { assignedTo: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.lead.findMany({
      where: { ...scope, followUpDate: { lte: weekEnd, gte: now }, status: { notIn: ["WON","LOST"] } },
      orderBy: { followUpDate: "asc" },
      take: 5,
    }),
    prisma.lead.aggregate({ where: { ...scope, status: "WON" }, _sum: { dealValue: true } }),
  ]);

  const conversionRate = totalLeads > 0 ? Math.round((wonDeals / totalLeads) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">CRM & Sales Pipeline</h1>
          <p className="page-subtitle">Manage leads, pipeline and client relationships.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/crm/pipeline">
            <Button variant="outline" size="sm"><Target className="w-4 h-4 mr-1.5" />Pipeline</Button>
          </Link>
          <Link href="/dashboard/crm/leads">
            <Button size="sm"><Plus className="w-4 h-4 mr-1.5" />New Lead</Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Leads" value={totalLeads} icon={Users} color="blue" />
        <StatCard title="New Inquiries" value={newLeads} icon={AlertCircle} color="purple" />
        <StatCard title="Open Opportunities" value={openOpportunities} icon={TrendingUp} color="amber" />
        <StatCard title="Won Deals" value={wonDeals} icon={Trophy} color="green"
          trend={`${conversionRate}% conversion`} trendUp={conversionRate > 0} />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Qualified Leads" value={qualified} icon={CheckCircle2} color="teal" />
        <StatCard title="Pending Follow-ups" value={pendingFollowUp} icon={Calendar} color="amber" />
        <StatCard title="Lost Deals" value={lostDeals} icon={XCircle} color="pink" />
        <StatCard title="Won Revenue" value={formatCurrency(wonValue._sum.dealValue ?? 0)} icon={Trophy} color="green" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Leads */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-border">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="font-semibold text-brand-primary">Recent Leads</h2>
            <Link href="/dashboard/crm/leads" className="text-sm text-brand-secondary hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {recentLeads.length === 0 ? (
              <p className="text-center py-10 text-sm text-muted-foreground">No leads yet.</p>
            ) : recentLeads.map((lead) => (
              <Link key={lead.id} href={`/dashboard/crm/leads/${lead.id}`}
                className="flex items-center gap-4 px-5 py-3.5 hover:bg-brand-bg/50 transition-colors">
                <div className="w-9 h-9 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary font-semibold text-sm shrink-0">
                  {lead.firstName[0]}{lead.lastName[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-brand-primary truncate">{lead.firstName} {lead.lastName}</p>
                  <p className="text-xs text-muted-foreground truncate">{lead.company ?? lead.email}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${LEAD_STATUS_COLORS[lead.status]}`}>
                    {LEAD_STATUS_LABELS[lead.status]}
                  </span>
                  <span className="text-xs text-muted-foreground hidden sm:block">{formatDate(lead.createdAt)}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Follow-ups */}
        <div className="bg-white rounded-xl border border-border">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="font-semibold text-brand-primary">Upcoming Follow-ups</h2>
            <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">{pendingFollowUp}</span>
          </div>
          <div className="divide-y divide-border">
            {followUpLeads.length === 0 ? (
              <p className="text-center py-10 text-sm text-muted-foreground">No follow-ups due.</p>
            ) : followUpLeads.map((lead) => (
              <Link key={lead.id} href={`/dashboard/crm/leads/${lead.id}`}
                className="flex items-center gap-3 px-5 py-3.5 hover:bg-brand-bg/50 transition-colors">
                <Calendar className="w-4 h-4 text-amber-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-brand-primary truncate">{lead.firstName} {lead.lastName}</p>
                  <p className="text-xs text-muted-foreground">{lead.followUpDate ? formatDate(lead.followUpDate) : "—"}</p>
                </div>
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${PRIORITY_COLORS[lead.priority]}`}>
                  {lead.priority}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { useToast } from "@/hooks/use-toast";
import { LEAD_STATUS_LABELS, LEAD_STATUS_COLORS, PRIORITY_COLORS, LEAD_SOURCE_LABELS, PIPELINE_STAGES } from "@/modules/crm";
import { formatCurrency, formatDate } from "@/lib/utils";
import { LeadFormModal } from "./lead-form-modal";
import { Plus, Search, Filter, Users, ExternalLink } from "lucide-react";

interface Props {
  leads: any[];
  total: number;
  page: number;
  pageSize: number;
  salesReps: { id: string; name: string }[];
  session: { userId: string; role: string; organizationId: string };
  filters: { search: string; status: string; source: string; priority: string; assignedToId: string };
}

export function LeadsTableClient({ leads, total, page, pageSize, salesReps, session, filters }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editLead, setEditLead] = useState<any>(null);

  function buildUrl(params: Record<string, string>) {
    const p = new URLSearchParams({
      ...(filters.search && { search: filters.search }),
      ...(filters.status && { status: filters.status }),
      ...(filters.source && { source: filters.source }),
      ...(filters.priority && { priority: filters.priority }),
      ...(filters.assignedToId && { assignedToId: filters.assignedToId }),
      page: String(page),
      ...params,
    });
    return `/dashboard/crm/leads?${p.toString()}`;
  }

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    router.push(buildUrl({ search: fd.get("search") as string, page: "1" }));
  }

  function handleFilter(key: string, value: string) {
    router.push(buildUrl({ [key]: value, page: "1" }));
  }

  function onLeadSaved() {
    setShowForm(false);
    setEditLead(null);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Leads</h1>
          <p className="page-subtitle">{total} lead{total !== 1 ? "s" : ""} total</p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/crm/pipeline">
            <Button variant="outline" size="sm">Kanban View</Button>
          </Link>
          <Button size="sm" onClick={() => setShowForm(true)}>
            <Plus className="w-4 h-4 mr-1.5" />New Lead
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-border p-4 flex flex-wrap gap-3">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1 min-w-48">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input name="search" defaultValue={filters.search} placeholder="Search leads..." className="pl-9" />
          </div>
          <Button type="submit" size="sm" variant="outline">Search</Button>
        </form>

        <select value={filters.status} onChange={(e) => handleFilter("status", e.target.value)}
          className="h-10 rounded-lg border border-input bg-white px-3 text-sm">
          <option value="">All Statuses</option>
          {PIPELINE_STAGES.map((s) => <option key={s} value={s}>{LEAD_STATUS_LABELS[s]}</option>)}
        </select>

        <select value={filters.priority} onChange={(e) => handleFilter("priority", e.target.value)}
          className="h-10 rounded-lg border border-input bg-white px-3 text-sm">
          <option value="">All Priorities</option>
          {["LOW","MEDIUM","HIGH","URGENT"].map((p) => <option key={p} value={p}>{p}</option>)}
        </select>

        <select value={filters.source} onChange={(e) => handleFilter("source", e.target.value)}
          className="h-10 rounded-lg border border-input bg-white px-3 text-sm">
          <option value="">All Sources</option>
          {Object.entries(LEAD_SOURCE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>

        {(filters.search || filters.status || filters.source || filters.priority) && (
          <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard/crm/leads")}>
            Clear filters
          </Button>
        )}
      </div>

      {/* Table */}
      {leads.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No leads found"
          description="Create your first lead or adjust your filters."
          action={{ label: "New Lead", onClick: () => setShowForm(true) }}
        />
      ) : (
        <div className="bg-white rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-brand-bg border-b border-border">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Lead</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Company</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Priority</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Source</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden xl:table-cell">Assigned</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden xl:table-cell">Deal Value</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Follow-up</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-brand-bg/40 transition-colors">
                    <td className="px-4 py-3">
                      <Link href={`/dashboard/crm/leads/${lead.id}`} className="group">
                        <p className="font-medium text-brand-primary group-hover:text-brand-secondary transition-colors">
                          {lead.firstName} {lead.lastName}
                        </p>
                        <p className="text-xs text-muted-foreground">{lead.refNumber} · {lead.email}</p>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{lead.company ?? "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${LEAD_STATUS_COLORS[lead.status as keyof typeof LEAD_STATUS_COLORS]}`}>
                        {LEAD_STATUS_LABELS[lead.status as keyof typeof LEAD_STATUS_LABELS]}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${PRIORITY_COLORS[lead.priority as keyof typeof PRIORITY_COLORS]}`}>
                        {lead.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground hidden lg:table-cell">
                      {LEAD_SOURCE_LABELS[lead.source as keyof typeof LEAD_SOURCE_LABELS]}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground hidden xl:table-cell">
                      {lead.assignedTo?.name ?? "Unassigned"}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground hidden xl:table-cell">
                      {lead.dealValue ? formatCurrency(lead.dealValue) : "—"}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground hidden lg:table-cell">
                      {lead.followUpDate ? formatDate(lead.followUpDate) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/dashboard/crm/leads/${lead.id}`}>
                        <Button variant="ghost" size="icon">
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination total={total} page={page} pageSize={pageSize}
        onPageChange={(p) => router.push(buildUrl({ page: String(p) }))} />

      {(showForm || editLead) && (
        <LeadFormModal
          lead={editLead}
          salesReps={salesReps}
          currentUserId={session.userId}
          onClose={() => { setShowForm(false); setEditLead(null); }}
          onSaved={onLeadSaved}
        />
      )}
    </div>
  );
}

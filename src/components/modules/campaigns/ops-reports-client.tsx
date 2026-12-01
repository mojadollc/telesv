"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { BarChart3, Download } from "lucide-react";
import { METRIC_KEYS } from "@/modules/operations";

interface Props { campaigns: any[]; agents: any[] }

export function OpsReportsClient({ campaigns, agents }: Props) {
  const [filters, setFilters] = useState({ campaignId: "", agentId: "", dateFrom: "", dateTo: "", period: "DAILY" });
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function runReport() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
      const res = await fetch(`/api/ops/reports?${params}`);
      if (!res.ok) throw new Error();
      setReport(await res.json());
    } catch {
      setReport(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Report Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Campaign</label>
            <select value={filters.campaignId} onChange={(e) => setFilters({ ...filters, campaignId: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none">
              <option value="">All Campaigns</option>
              {campaigns.map((c: any) => <option key={c.id} value={c.id}>{c.name} ({c.refNumber})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Agent</label>
            <select value={filters.agentId} onChange={(e) => setFilters({ ...filters, agentId: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none">
              <option value="">All Agents</option>
              {agents.map((a: any) => <option key={a.id} value={a.id}>{a.firstName} {a.lastName} ({a.refNumber})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Period</label>
            <select value={filters.period} onChange={(e) => setFilters({ ...filters, period: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none">
              <option value="DAILY">Daily</option>
              <option value="WEEKLY">Weekly</option>
              <option value="MONTHLY">Monthly</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Date From</label>
            <input type="date" value={filters.dateFrom} onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Date To</label>
            <input type="date" value={filters.dateTo} onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none" />
          </div>
          <div className="flex items-end">
            <Button onClick={runReport} disabled={loading} className="w-full gap-2">
              <BarChart3 className="w-4 h-4" /> {loading ? "Generating..." : "Generate Report"}
            </Button>
          </div>
        </div>
      </div>

      {/* Results */}
      {report && (
        <div className="space-y-4">
          {/* Summary cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Total Activities", value: report.totalActivities },
              { label: "QA Reviews", value: report.qaReviewCount },
              { label: "Avg QA Score", value: report.qaAvgScore ? `${Math.round(report.qaAvgScore)}%` : "—" },
              { label: "Open Escalations", value: report.openEscalations },
            ].map((s) => (
              <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4">
                <p className="text-xs text-gray-400 uppercase tracking-wide">{s.label}</p>
                <p className="text-2xl font-bold text-brand-primary mt-1">{s.value}</p>
              </div>
            ))}
          </div>

          {/* Activity breakdown */}
          {report.byActivityType.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Activity Breakdown</h3>
              <div className="space-y-2">
                {report.byActivityType.map((r: any) => {
                  const pct = report.totalActivities > 0 ? Math.round((r._count / report.totalActivities) * 100) : 0;
                  return (
                    <div key={r.activityTypeId} className="flex items-center gap-3">
                      <span className="text-sm text-gray-700 w-48 shrink-0">{r.activityType?.name ?? r.activityTypeId}</span>
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-brand-secondary rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-sm font-semibold text-gray-700 w-12 text-right">{r._count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Top agents */}
          {report.byAgent.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Agent Activity</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left py-2 px-3 text-xs font-semibold text-gray-500">Agent</th>
                      <th className="text-left py-2 px-3 text-xs font-semibold text-gray-500">Ref</th>
                      <th className="text-right py-2 px-3 text-xs font-semibold text-gray-500">Activities</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {report.byAgent.map((r: any) => (
                      <tr key={r.agentId} className="hover:bg-gray-50">
                        <td className="py-2.5 px-3 font-medium text-gray-800">
                          {r.agent ? `${r.agent.firstName} ${r.agent.lastName}` : r.agentId}
                        </td>
                        <td className="py-2.5 px-3 text-xs text-gray-400 font-mono">{r.agent?.refNumber ?? "—"}</td>
                        <td className="py-2.5 px-3 text-right font-semibold text-brand-secondary">{r._count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Outcomes */}
          {report.byOutcome.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Call Outcomes</h3>
              <div className="flex flex-wrap gap-3">
                {report.byOutcome.map((r: any) => (
                  <div key={r.outcome} className="px-4 py-3 bg-gray-50 rounded-xl text-center">
                    <p className="text-xs text-gray-400">{r.outcome ?? "No outcome"}</p>
                    <p className="text-xl font-bold text-gray-800 mt-0.5">{r._count}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

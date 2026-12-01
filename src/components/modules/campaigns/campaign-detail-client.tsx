"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { CAMPAIGN_STATUS_LABELS, CAMPAIGN_STATUS_COLORS, CAMPAIGN_TYPE_LABELS, ESCALATION_STATUS_LABELS, ESCALATION_STATUS_COLORS, METRIC_KEYS } from "@/modules/operations";
import { CampaignStatus, EscalationStatus } from "@prisma/client";
import { FileText, Users, Target, AlertTriangle, Plus, CheckCircle2 } from "lucide-react";

interface Props {
  campaign: any;
  activityTypes: any[];
  allAgents: any[];
}

export function CampaignDetailClient({ campaign, activityTypes, allAgents }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  async function changeStatus(status: string) {
    setSaving(true);
    try {
      await fetch(`/api/campaigns/${campaign.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      toast({ title: "Status updated" });
      router.refresh();
    } catch {
      toast({ title: "Error", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  async function assignAgent(agentId: string, role: string) {
    await fetch(`/api/campaigns/${campaign.id}/agents`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ agentId, role }),
    });
    router.refresh();
  }

  async function setTarget(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await fetch(`/api/campaigns/${campaign.id}/targets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        metricKey: fd.get("metricKey"),
        targetValue: Number(fd.get("targetValue")),
        period: fd.get("period"),
      }),
    });
    toast({ title: "Target saved" });
    router.refresh();
  }

  async function resolveEscalation(id: string) {
    await fetch(`/api/ops/escalations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "RESOLVED" }),
    });
    router.refresh();
  }

  const assignedAgentIds = new Set(campaign.agents.map((a: any) => a.agentId));
  const unassignedAgents = allAgents.filter((a: any) => !assignedAgentIds.has(a.id));

  return (
    <div className="space-y-4">
      {/* Status bar */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 flex flex-wrap items-center gap-4">
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${CAMPAIGN_STATUS_COLORS[campaign.status as CampaignStatus]}`}>
          {CAMPAIGN_STATUS_LABELS[campaign.status as CampaignStatus]}
        </span>
        <span className="text-sm text-gray-500">{CAMPAIGN_TYPE_LABELS[campaign.type as keyof typeof CAMPAIGN_TYPE_LABELS]} · {campaign.clientName ?? "No client"}</span>
        <div className="ml-auto flex gap-2 flex-wrap">
          {campaign.status === "SETUP" && (
            <Button size="sm" onClick={() => changeStatus("ACTIVE")} disabled={saving}>Activate</Button>
          )}
          {campaign.status === "ACTIVE" && (
            <Button size="sm" variant="outline" onClick={() => changeStatus("PAUSED")} disabled={saving}>Pause</Button>
          )}
          {campaign.status === "PAUSED" && (
            <Button size="sm" onClick={() => changeStatus("ACTIVE")} disabled={saving}>Resume</Button>
          )}
          {(campaign.status === "ACTIVE" || campaign.status === "PAUSED") && (
            <Button size="sm" variant="outline" className="text-gray-600" onClick={() => changeStatus("COMPLETED")} disabled={saving}>Complete</Button>
          )}
        </div>
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="bg-white border border-gray-100 rounded-xl p-1 flex-wrap h-auto gap-1">
          {["overview", "agents", "teams", "targets", "documents", "escalations"].map((tab) => (
            <TabsTrigger key={tab} value={tab} className="capitalize text-xs">{tab}</TabsTrigger>
          ))}
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview">
          <div className="bg-white rounded-xl border border-gray-100 p-6 grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-3 pb-2 border-b border-gray-100">Campaign Details</h3>
              <dl className="space-y-2">
                <Field label="Ref" value={campaign.refNumber} mono />
                <Field label="Type" value={CAMPAIGN_TYPE_LABELS[campaign.type as keyof typeof CAMPAIGN_TYPE_LABELS]} />
                <Field label="Client" value={campaign.clientName} />
                <Field label="Service" value={campaign.serviceName} />
                <Field label="Start" value={campaign.startDate ? new Date(campaign.startDate).toLocaleDateString("en-AU") : null} />
                <Field label="End" value={campaign.endDate ? new Date(campaign.endDate).toLocaleDateString("en-AU") : null} />
              </dl>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-3 pb-2 border-b border-gray-100">Performance Summary</h3>
              <dl className="space-y-2">
                <Field label="Total Activities" value={String(campaign._count.activities)} />
                <Field label="QA Reviews" value={String(campaign._count.qaReviews)} />
                <Field label="Agents Assigned" value={String(campaign.agents.length)} />
                <Field label="Teams" value={String(campaign.teams.length)} />
              </dl>
              {campaign.complianceNote && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
                  <p className="text-xs font-semibold text-blue-700 mb-1">Compliance Notice</p>
                  <p className="text-xs text-blue-600">{campaign.complianceNote}</p>
                </div>
              )}
            </div>
            {campaign.description && (
              <div className="md:col-span-2">
                <h3 className="text-sm font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-sm text-gray-600">{campaign.description}</p>
              </div>
            )}
            {campaign.objectives && (
              <div className="md:col-span-2">
                <h3 className="text-sm font-semibold text-gray-900 mb-2">Objectives</h3>
                <p className="text-sm text-gray-600">{campaign.objectives}</p>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Agents */}
        <TabsContent value="agents">
          <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
            {unassignedAgents.length > 0 && (
              <div className="flex gap-3 items-end">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Add Agent</label>
                  <select id="agentSelect" className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none">
                    <option value="">Select agent...</option>
                    {unassignedAgents.map((a: any) => (
                      <option key={a.id} value={a.id}>{a.firstName} {a.lastName} ({a.refNumber})</option>
                    ))}
                  </select>
                </div>
                <Button size="sm" onClick={() => {
                  const sel = document.getElementById("agentSelect") as HTMLSelectElement;
                  if (sel.value) assignAgent(sel.value, "AGENT");
                }}>
                  <Plus className="w-4 h-4 mr-1" /> Assign
                </Button>
              </div>
            )}
            {campaign.agents.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">No agents assigned yet.</p>
            ) : (
              <div className="space-y-2">
                {campaign.agents.map((ca: any) => (
                  <div key={ca.id} className="flex items-center gap-3 p-3 border border-gray-100 rounded-lg">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800">{ca.agent.firstName} {ca.agent.lastName}</p>
                      <p className="text-xs text-gray-400 font-mono">{ca.agent.refNumber} · {ca.role}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium bg-gray-100 text-gray-600`}>
                      {ca.agent.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Teams */}
        <TabsContent value="teams">
          <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
            {campaign.teams.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">No teams assigned to this campaign.</p>
            ) : (
              campaign.teams.map((team: any) => (
                <div key={team.id} className="border border-gray-100 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-semibold text-gray-900">{team.name}</p>
                      <p className="text-xs font-mono text-gray-400">{team.code} · {team.members.length}/{team.capacity} members</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {team.members.map((m: any) => (
                      <span key={m.id} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                        {m.agent.firstName} {m.agent.lastName}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </TabsContent>

        {/* Targets */}
        <TabsContent value="targets">
          <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-6">
            <form onSubmit={setTarget} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Metric</label>
                <select name="metricKey" required className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none">
                  {METRIC_KEYS.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Target Value</label>
                <input name="targetValue" type="number" min="0" required className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Period</label>
                <select name="period" className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none">
                  {["DAILY", "WEEKLY", "MONTHLY", "CAMPAIGN"].map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <Button type="submit" size="sm">Set Target</Button>
            </form>

            {campaign.targets.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">No targets set yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {campaign.targets.map((t: any) => (
                  <div key={t.id} className="p-4 border border-gray-100 rounded-xl">
                    <p className="text-xs text-gray-400 uppercase tracking-wide">{t.period}</p>
                    <p className="font-semibold text-gray-900 mt-1">{METRIC_KEYS.find((m) => m.key === t.metricKey)?.label ?? t.metricKey}</p>
                    <p className="text-2xl font-bold text-brand-secondary mt-1">{t.targetValue}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Documents */}
        <TabsContent value="documents">
          <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-3">
            {campaign.documents.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">No documents uploaded.</p>
            ) : (
              campaign.documents.map((doc: any) => (
                <div key={doc.id} className="flex items-center gap-3 p-3 border border-gray-100 rounded-lg">
                  <FileText className="w-4 h-4 text-gray-400 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{doc.name}</p>
                    <p className="text-xs text-gray-400">{doc.category}</p>
                  </div>
                  <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-xs text-brand-secondary hover:underline">View</a>
                </div>
              ))
            )}
          </div>
        </TabsContent>

        {/* Escalations */}
        <TabsContent value="escalations">
          <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-3">
            {campaign.escalations.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">No escalations.</p>
            ) : (
              campaign.escalations.map((esc: any) => (
                <div key={esc.id} className="p-4 border border-gray-100 rounded-xl">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ESCALATION_STATUS_COLORS[esc.status as EscalationStatus]}`}>
                          {ESCALATION_STATUS_LABELS[esc.status as EscalationStatus]}
                        </span>
                        <span className="text-xs text-gray-400">{esc.priority}</span>
                      </div>
                      <p className="text-sm font-medium text-gray-900">{esc.subject}</p>
                      <p className="text-xs text-gray-500 mt-0.5">Raised by {esc.raisedBy.firstName} {esc.raisedBy.lastName} · {new Date(esc.createdAt).toLocaleDateString("en-AU")}</p>
                    </div>
                    {(esc.status === "OPEN" || esc.status === "IN_PROGRESS") && (
                      <Button size="sm" variant="outline" onClick={() => resolveEscalation(esc.id)}>
                        <CheckCircle2 className="w-3 h-3 mr-1" /> Resolve
                      </Button>
                    )}
                  </div>
                  {esc.description && <p className="text-sm text-gray-600 mt-2">{esc.description}</p>}
                </div>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Field({ label, value, mono }: { label: string; value?: string | null; mono?: boolean }) {
  return (
    <div className="flex gap-2">
      <dt className="text-xs text-gray-400 w-28 shrink-0 pt-0.5">{label}</dt>
      <dd className={`text-sm text-gray-800 ${mono ? "font-mono" : ""}`}>{value ?? "—"}</dd>
    </div>
  );
}

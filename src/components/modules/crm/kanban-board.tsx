"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { LeadFormModal } from "./lead-form-modal";
import {
  ACTIVE_PIPELINE_STAGES, LEAD_STATUS_LABELS, LEAD_STATUS_COLORS,
  PRIORITY_COLORS, PRIORITY_LABELS,
} from "@/modules/crm";
import { formatCurrency } from "@/lib/utils";
import { Plus, ChevronDown, ExternalLink } from "lucide-react";

interface Props {
  leads: any[];
  salesReps: { id: string; name: string }[];
  currentUserId: string;
}

export function KanbanBoard({ leads: initialLeads, salesReps, currentUserId }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [leads, setLeads] = useState(initialLeads);
  const [showForm, setShowForm] = useState(false);
  const [movingId, setMovingId] = useState<string | null>(null);

  async function moveCard(leadId: string, newStatus: string) {
    setMovingId(leadId);
    try {
      const res = await fetch(`/api/crm/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error("Failed");
      setLeads((prev) => prev.map((l) => l.id === leadId ? { ...l, status: newStatus } : l));
    } catch {
      toast({ title: "Error", description: "Failed to update status", variant: "destructive" });
    } finally {
      setMovingId(null);
    }
  }

  const stageLeads = (status: string) => leads.filter((l) => l.status === status);
  const stageValue = (status: string) => leads.filter((l) => l.status === status).reduce((s, l) => s + (l.dealValue ?? 0), 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Sales Pipeline</h1>
          <p className="page-subtitle">{leads.length} active leads</p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/crm/leads"><Button variant="outline" size="sm">Table View</Button></Link>
          <Button size="sm" onClick={() => setShowForm(true)}><Plus className="w-4 h-4 mr-1.5" />New Lead</Button>
        </div>
      </div>

      {/* Board */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {ACTIVE_PIPELINE_STAGES.map((stage) => {
          const stageCards = stageLeads(stage);
          const value = stageValue(stage);
          return (
            <div key={stage} className="flex-shrink-0 w-64">
              {/* Column header */}
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${LEAD_STATUS_COLORS[stage as keyof typeof LEAD_STATUS_COLORS]}`}>
                    {LEAD_STATUS_LABELS[stage as keyof typeof LEAD_STATUS_LABELS]}
                  </span>
                  <span className="ml-2 text-xs text-muted-foreground">{stageCards.length}</span>
                </div>
                {value > 0 && <span className="text-xs text-muted-foreground">{formatCurrency(value)}</span>}
              </div>

              {/* Cards */}
              <div className="space-y-2 min-h-16">
                {stageCards.map((lead) => (
                  <div key={lead.id} className="bg-white rounded-xl border border-border p-3 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="min-w-0">
                        <p className="font-medium text-sm text-brand-primary truncate">{lead.firstName} {lead.lastName}</p>
                        <p className="text-xs text-muted-foreground truncate">{lead.company ?? lead.email}</p>
                      </div>
                      <span className={`text-xs px-1.5 py-0.5 rounded-full shrink-0 ${PRIORITY_COLORS[lead.priority as keyof typeof PRIORITY_COLORS]}`}>
                        {lead.priority[0]}
                      </span>
                    </div>

                    {lead.requestedService && (
                      <p className="text-xs text-muted-foreground mb-2 truncate">{lead.requestedService}</p>
                    )}

                    {lead.dealValue && (
                      <p className="text-xs font-semibold text-brand-secondary mb-2">{formatCurrency(lead.dealValue)}</p>
                    )}

                    <div className="flex items-center justify-between gap-1 mt-2 pt-2 border-t border-border">
                      {/* Move status */}
                      <select
                        value={lead.status}
                        onChange={(e) => moveCard(lead.id, e.target.value)}
                        disabled={movingId === lead.id}
                        className="text-xs border-0 bg-transparent text-muted-foreground cursor-pointer focus:outline-none flex-1 min-w-0"
                      >
                        {ACTIVE_PIPELINE_STAGES.map((s) => (
                          <option key={s} value={s}>{LEAD_STATUS_LABELS[s as keyof typeof LEAD_STATUS_LABELS]}</option>
                        ))}
                        <option value="WON">Won</option>
                        <option value="LOST">Lost</option>
                      </select>
                      <Link href={`/dashboard/crm/leads/${lead.id}`}>
                        <button className="text-muted-foreground hover:text-brand-secondary transition-colors">
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </Link>
                    </div>
                  </div>
                ))}

                {stageCards.length === 0 && (
                  <div className="border-2 border-dashed border-border rounded-xl h-16 flex items-center justify-center">
                    <p className="text-xs text-muted-foreground">No leads</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showForm && (
        <LeadFormModal
          salesReps={salesReps}
          currentUserId={currentUserId}
          onClose={() => setShowForm(false)}
          onSaved={() => { setShowForm(false); router.refresh(); }}
        />
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ESCALATION_STATUS_LABELS, ESCALATION_STATUS_COLORS } from "@/modules/operations";
import { EscalationStatus } from "@prisma/client";

interface Props { escalations: any[] }

export function EscalationsClient({ escalations }: Props) {
  const [statusFilter, setStatusFilter] = useState("");
  const router = useRouter();
  const { toast } = useToast();

  const filtered = escalations.filter((e) => !statusFilter || e.status === statusFilter);

  async function resolve(id: string) {
    await fetch(`/api/ops/escalations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "RESOLVED" }),
    });
    toast({ title: "Escalation resolved" });
    router.refresh();
  }

  const open = escalations.filter((e) => e.status === "OPEN" || e.status === "IN_PROGRESS").length;

  return (
    <div className="space-y-4">
      {open > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-500 shrink-0" />
          <p className="text-sm font-medium text-red-800">{open} open escalation{open !== 1 ? "s" : ""} require attention</p>
        </div>
      )}

      <div className="flex gap-3">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none bg-white">
          <option value="">All Statuses</option>
          {Object.entries(ESCALATION_STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={AlertTriangle} title="No escalations" description="No escalations match the current filter." />
      ) : (
        <div className="space-y-3">
          {filtered.map((esc) => (
            <div key={esc.id} className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ESCALATION_STATUS_COLORS[esc.status as EscalationStatus]}`}>
                      {ESCALATION_STATUS_LABELS[esc.status as EscalationStatus]}
                    </span>
                    <span className="text-xs font-medium text-gray-500">{esc.priority}</span>
                    <span className="text-xs text-gray-400">· {esc.campaign.name}</span>
                  </div>
                  <p className="font-semibold text-gray-900">{esc.subject}</p>
                  <p className="text-sm text-gray-600 mt-1">{esc.description}</p>
                  <p className="text-xs text-gray-400 mt-2">
                    Raised by {esc.raisedBy.firstName} {esc.raisedBy.lastName} · {new Date(esc.createdAt).toLocaleString("en-AU", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </div>
                {(esc.status === "OPEN" || esc.status === "IN_PROGRESS") && (
                  <Button size="sm" variant="outline" onClick={() => resolve(esc.id)}>
                    <CheckCircle2 className="w-3 h-3 mr-1" /> Resolve
                  </Button>
                )}
              </div>
              {esc.resolution && (
                <div className="mt-3 p-3 bg-green-50 rounded-lg border border-green-100">
                  <p className="text-xs font-medium text-green-700">Resolution</p>
                  <p className="text-sm text-green-800 mt-0.5">{esc.resolution}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

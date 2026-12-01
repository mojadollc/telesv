"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { LEAD_SOURCE_LABELS, PIPELINE_STAGES, LEAD_STATUS_LABELS } from "@/modules/crm";
import { AlertTriangle, Loader2, X } from "lucide-react";

interface Props {
  lead?: any;
  salesReps: { id: string; name: string }[];
  currentUserId: string;
  onClose: () => void;
  onSaved: () => void;
}

const SERVICES = [
  "Inbound Support", "Outbound Support", "Live Chat Support", "Email Support",
  "Technical Support", "Outbound Sales", "Lead Generation", "Appointment Scheduling",
  "Administrative Support", "Data Entry", "Data Processing", "Order Processing",
  "Social Media Management", "Online Lead Generation", "Content Assistance", "Other",
];

export function LeadFormModal({ lead, salesReps, currentUserId, onClose, onSaved }: Props) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [duplicate, setDuplicate] = useState<{ refNumber: string; status: string } | null>(null);

  const [form, setForm] = useState({
    firstName: lead?.firstName ?? "",
    lastName: lead?.lastName ?? "",
    email: lead?.email ?? "",
    phone: lead?.phone ?? "",
    company: lead?.company ?? "",
    jobTitle: lead?.jobTitle ?? "",
    source: lead?.source ?? "MANUAL",
    status: lead?.status ?? "NEW_INQUIRY",
    priority: lead?.priority ?? "MEDIUM",
    requestedService: lead?.requestedService ?? "",
    assignedToId: lead?.assignedToId ?? currentUserId,
    dealValue: lead?.dealValue ? String(lead.dealValue) : "",
    expectedClose: lead?.expectedClose ? new Date(lead.expectedClose).toISOString().split("T")[0] : "",
    followUpDate: lead?.followUpDate ? new Date(lead.followUpDate).toISOString().split("T")[0] : "",
    lostReason: lead?.lostReason ?? "",
  });

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const isEdit = !!lead;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setDuplicate(null);
    try {
      const payload = {
        ...form,
        dealValue: form.dealValue ? parseFloat(form.dealValue) : undefined,
        expectedClose: form.expectedClose || undefined,
        followUpDate: form.followUpDate || undefined,
        lostReason: form.lostReason || undefined,
      };

      const res = await fetch(isEdit ? `/api/crm/leads/${lead.id}` : "/api/crm/leads", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");

      if (data.duplicate) {
        setDuplicate(data.duplicate);
      }

      toast({ title: isEdit ? "Lead updated" : "Lead created", variant: "success" });
      onSaved();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-lg font-bold text-brand-primary">{isEdit ? "Edit Lead" : "New Lead"}</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
        </div>

        {duplicate && (
          <div className="mx-6 mt-4 flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm">
            <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
            <p className="text-amber-800">
              Possible duplicate detected: <strong>{duplicate.refNumber}</strong> ({duplicate.status.replace(/_/g, " ")}).
              Lead was still created.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Contact */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Contact Information</p>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="firstName">First Name *</Label>
                <Input id="firstName" value={form.firstName} onChange={(e) => set("firstName", e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lastName">Last Name *</Label>
                <Input id="lastName" value={form.lastName} onChange={(e) => set("lastName", e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email *</Label>
                <Input id="email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="company">Company</Label>
                <Input id="company" value={form.company} onChange={(e) => set("company", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="jobTitle">Job Title</Label>
                <Input id="jobTitle" value={form.jobTitle} onChange={(e) => set("jobTitle", e.target.value)} />
              </div>
            </div>
          </div>

          {/* Lead Details */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Lead Details</p>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Source</Label>
                <select value={form.source} onChange={(e) => set("source", e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary">
                  {Object.entries(LEAD_SOURCE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Status</Label>
                <select value={form.status} onChange={(e) => set("status", e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary">
                  {PIPELINE_STAGES.map((s) => <option key={s} value={s}>{LEAD_STATUS_LABELS[s]}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Priority</Label>
                <select value={form.priority} onChange={(e) => set("priority", e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary">
                  {["LOW","MEDIUM","HIGH","URGENT"].map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Requested Service</Label>
                <select value={form.requestedService} onChange={(e) => set("requestedService", e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary">
                  <option value="">Select service</option>
                  {SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Assigned To</Label>
                <select value={form.assignedToId} onChange={(e) => set("assignedToId", e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary">
                  {salesReps.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dealValue">Estimated Deal Value</Label>
                <Input id="dealValue" type="number" min="0" step="0.01" value={form.dealValue}
                  onChange={(e) => set("dealValue", e.target.value)} placeholder="0.00" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="expectedClose">Expected Close Date</Label>
                <Input id="expectedClose" type="date" value={form.expectedClose} onChange={(e) => set("expectedClose", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="followUpDate">Follow-up Date</Label>
                <Input id="followUpDate" type="date" value={form.followUpDate} onChange={(e) => set("followUpDate", e.target.value)} />
              </div>
            </div>
          </div>

          {form.status === "LOST" && (
            <div className="space-y-1.5">
              <Label htmlFor="lostReason">Lost Reason</Label>
              <Textarea id="lostReason" value={form.lostReason} onChange={(e) => set("lostReason", e.target.value)}
                placeholder="Why was this lead lost?" rows={2} />
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading}>
              {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</> : isEdit ? "Update Lead" : "Create Lead"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

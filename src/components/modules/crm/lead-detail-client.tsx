"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  LEAD_STATUS_LABELS, LEAD_STATUS_COLORS, PRIORITY_COLORS,
  LEAD_SOURCE_LABELS, PIPELINE_STAGES, LEAD_STATUS_LABELS as SL,
} from "@/modules/crm";
import { formatCurrency, formatDate } from "@/lib/utils";
import { LeadFormModal } from "./lead-form-modal";
import {
  ArrowLeft, Edit2, UserCheck, RefreshCw, CheckCircle2,
  Clock, MessageSquare, Bell, FileText, DollarSign,
  Activity, Loader2, Plus, Check,
} from "lucide-react";

const ACTIVITY_ICONS: Record<string, any> = {
  CREATED: CheckCircle2, STATUS_CHANGED: RefreshCw, ASSIGNED: UserCheck,
  NOTE_ADDED: MessageSquare, FOLLOW_UP_SET: Bell, PROPOSAL_SENT: FileText,
  QUOTATION_SENT: DollarSign, CONVERTED: CheckCircle2, LOST: CheckCircle2,
  CALL_LOGGED: Activity, MEETING_SCHEDULED: Clock, MEETING_COMPLETED: CheckCircle2,
  EMAIL_SENT: MessageSquare, UPDATED: Edit2,
};

interface Props {
  lead: any;
  salesReps: { id: string; name: string }[];
  session: { userId: string; role: string; name: string };
}

export function LeadDetailClient({ lead: initialLead, salesReps, session }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [lead, setLead] = useState(initialLead);
  const [tab, setTab] = useState<"overview" | "activity" | "notes" | "reminders" | "proposals" | "quotations">("overview");
  const [showEdit, setShowEdit] = useState(false);
  const [loading, setLoading] = useState(false);

  // Note form
  const [noteText, setNoteText] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  // Reminder form
  const [reminderTitle, setReminderTitle] = useState("");
  const [reminderDue, setReminderDue] = useState("");
  const [savingReminder, setSavingReminder] = useState(false);

  async function refreshLead() {
    const res = await fetch(`/api/crm/leads/${lead.id}`);
    if (res.ok) setLead(await res.json());
  }

  async function updateStatus(status: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/crm/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, ...(status === "LOST" ? {} : {}) }),
      });
      if (!res.ok) throw new Error("Failed");
      await refreshLead();
      toast({ title: "Status updated", variant: "success" });
    } catch {
      toast({ title: "Error", description: "Failed to update status", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  async function assignTo(assignedToId: string) {
    try {
      await fetch(`/api/crm/leads/${lead.id}/assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignedToId }),
      });
      await refreshLead();
      toast({ title: "Lead reassigned", variant: "success" });
    } catch {
      toast({ title: "Error", description: "Failed to reassign", variant: "destructive" });
    }
  }

  async function convertToClient() {
    if (!confirm("Convert this lead to a client? This will mark the lead as Won.")) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/crm/leads/${lead.id}/convert`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      toast({ title: "Lead converted to client!", variant: "success" });
      await refreshLead();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  async function addNote() {
    if (!noteText.trim()) return;
    setSavingNote(true);
    try {
      await fetch(`/api/crm/leads/${lead.id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: noteText }),
      });
      setNoteText("");
      await refreshLead();
      toast({ title: "Note added", variant: "success" });
    } catch {
      toast({ title: "Error", description: "Failed to add note", variant: "destructive" });
    } finally {
      setSavingNote(false);
    }
  }

  async function addReminder() {
    if (!reminderTitle.trim() || !reminderDue) return;
    setSavingReminder(true);
    try {
      await fetch(`/api/crm/leads/${lead.id}/reminders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: reminderTitle, dueAt: reminderDue }),
      });
      setReminderTitle(""); setReminderDue("");
      await refreshLead();
      toast({ title: "Reminder set", variant: "success" });
    } catch {
      toast({ title: "Error", description: "Failed to set reminder", variant: "destructive" });
    } finally {
      setSavingReminder(false);
    }
  }

  async function markReminderDone(reminderId: string) {
    await fetch(`/api/crm/leads/${lead.id}/reminders`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reminderId, done: true }),
    });
    await refreshLead();
  }

  const canConvert = !lead.convertedClientId && lead.status !== "LOST";
  const isManager = ["SUPER_ADMIN", "ADMIN", "BDM"].includes(session.role);

  const TABS = [
    { key: "overview", label: "Overview" },
    { key: "activity", label: `Activity (${lead.activities?.length ?? 0})` },
    { key: "notes", label: `Notes (${lead.notes?.length ?? 0})` },
    { key: "reminders", label: `Reminders (${lead.reminders?.filter((r: any) => !r.done).length ?? 0})` },
    { key: "proposals", label: `Proposals (${lead.proposals?.length ?? 0})` },
    { key: "quotations", label: `Quotations (${lead.quotations?.length ?? 0})` },
  ] as const;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Link href="/dashboard/crm/leads">
          <Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="page-title">{lead.firstName} {lead.lastName}</h1>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${LEAD_STATUS_COLORS[lead.status as keyof typeof LEAD_STATUS_COLORS]}`}>
              {LEAD_STATUS_LABELS[lead.status as keyof typeof LEAD_STATUS_LABELS]}
            </span>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${PRIORITY_COLORS[lead.priority as keyof typeof PRIORITY_COLORS]}`}>
              {lead.priority}
            </span>
            {lead.convertedClientId && (
              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">Converted</span>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">{lead.refNumber} · {lead.email} {lead.company ? `· ${lead.company}` : ""}</p>
        </div>
        <div className="flex gap-2 shrink-0">
          {canConvert && isManager && (
            <Button variant="outline" size="sm" onClick={convertToClient} disabled={loading}>
              <CheckCircle2 className="w-4 h-4 mr-1.5" />Convert to Client
            </Button>
          )}
          <Button size="sm" onClick={() => setShowEdit(true)}>
            <Edit2 className="w-4 h-4 mr-1.5" />Edit
          </Button>
        </div>
      </div>

      {/* Quick actions bar */}
      <div className="flex flex-wrap gap-3 bg-white rounded-xl border border-border p-4">
        <div className="flex items-center gap-2">
          <Label className="text-xs text-muted-foreground">Move to:</Label>
          <select
            value={lead.status}
            onChange={(e) => updateStatus(e.target.value)}
            disabled={loading}
            className="h-8 rounded-lg border border-input bg-white px-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary"
          >
            {PIPELINE_STAGES.map((s) => (
              <option key={s} value={s}>{LEAD_STATUS_LABELS[s as keyof typeof LEAD_STATUS_LABELS]}</option>
            ))}
          </select>
        </div>
        {isManager && (
          <div className="flex items-center gap-2">
            <Label className="text-xs text-muted-foreground">Assign to:</Label>
            <select
              value={lead.assignedToId ?? ""}
              onChange={(e) => assignTo(e.target.value)}
              className="h-8 rounded-lg border border-input bg-white px-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary"
            >
              {salesReps.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
        )}
        {lead.dealValue && (
          <div className="ml-auto text-sm font-semibold text-brand-secondary">
            {formatCurrency(lead.dealValue)}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as any)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
              tab === t.key ? "border-brand-secondary text-brand-secondary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === "overview" && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-border p-5 space-y-4">
            <h3 className="font-semibold text-brand-primary">Contact Details</h3>
            {[
              ["Email", lead.email],
              ["Phone", lead.phone],
              ["Company", lead.company],
              ["Job Title", lead.jobTitle],
              ["Source", LEAD_SOURCE_LABELS[lead.source as keyof typeof LEAD_SOURCE_LABELS]],
              ["Requested Service", lead.requestedService],
            ].map(([label, value]) => value ? (
              <div key={label} className="flex justify-between text-sm">
                <span className="text-muted-foreground">{label}</span>
                <span className="font-medium text-right max-w-48 truncate">{value}</span>
              </div>
            ) : null)}
          </div>
          <div className="bg-white rounded-xl border border-border p-5 space-y-4">
            <h3 className="font-semibold text-brand-primary">Deal Information</h3>
            {[
              ["Assigned To", lead.assignedTo?.name ?? "Unassigned"],
              ["Deal Value", lead.dealValue ? formatCurrency(lead.dealValue) : null],
              ["Expected Close", lead.expectedClose ? formatDate(lead.expectedClose) : null],
              ["Follow-up Date", lead.followUpDate ? formatDate(lead.followUpDate) : null],
              ["Created", formatDate(lead.createdAt)],
              ["Last Updated", formatDate(lead.updatedAt)],
            ].map(([label, value]) => value ? (
              <div key={label} className="flex justify-between text-sm">
                <span className="text-muted-foreground">{label}</span>
                <span className="font-medium">{value}</span>
              </div>
            ) : null)}
            {lead.lostReason && (
              <div className="pt-2 border-t border-border">
                <p className="text-xs text-muted-foreground mb-1">Lost Reason</p>
                <p className="text-sm text-red-600">{lead.lostReason}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "activity" && (
        <div className="bg-white rounded-xl border border-border p-5">
          <div className="space-y-4">
            {lead.activities?.length === 0 ? (
              <p className="text-center py-8 text-sm text-muted-foreground">No activity yet.</p>
            ) : lead.activities?.map((act: any) => {
              const Icon = ACTIVITY_ICONS[act.type] ?? Activity;
              return (
                <div key={act.id} className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-brand-bg border border-border flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-3.5 h-3.5 text-brand-secondary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-brand-primary">{act.title}</p>
                    {act.body && <p className="text-xs text-muted-foreground mt-0.5">{act.body}</p>}
                    <p className="text-xs text-muted-foreground mt-1">{formatDate(act.createdAt, { hour: "2-digit", minute: "2-digit" })}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "notes" && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-border p-5">
            <Label className="mb-2 block">Add Note</Label>
            <Textarea value={noteText} onChange={(e) => setNoteText(e.target.value)}
              placeholder="Write a note about this lead..." rows={3} />
            <Button size="sm" className="mt-3" onClick={addNote} disabled={savingNote || !noteText.trim()}>
              {savingNote ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-1.5" />}
              Add Note
            </Button>
          </div>
          <div className="space-y-3">
            {lead.notes?.map((note: any) => (
              <div key={note.id} className="bg-white rounded-xl border border-border p-4">
                <p className="text-sm text-foreground whitespace-pre-wrap">{note.content}</p>
                <p className="text-xs text-muted-foreground mt-2">{formatDate(note.createdAt, { hour: "2-digit", minute: "2-digit" })}</p>
              </div>
            ))}
            {lead.notes?.length === 0 && <p className="text-center py-8 text-sm text-muted-foreground">No notes yet.</p>}
          </div>
        </div>
      )}

      {tab === "reminders" && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-border p-5">
            <Label className="mb-3 block">Set Reminder</Label>
            <div className="grid sm:grid-cols-2 gap-3">
              <Input placeholder="Reminder title" value={reminderTitle} onChange={(e) => setReminderTitle(e.target.value)} />
              <Input type="datetime-local" value={reminderDue} onChange={(e) => setReminderDue(e.target.value)} />
            </div>
            <Button size="sm" className="mt-3" onClick={addReminder} disabled={savingReminder || !reminderTitle || !reminderDue}>
              {savingReminder ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Bell className="w-4 h-4 mr-1.5" />}
              Set Reminder
            </Button>
          </div>
          <div className="space-y-2">
            {lead.reminders?.map((r: any) => (
              <div key={r.id} className={`flex items-center gap-3 bg-white rounded-xl border p-4 ${r.done ? "opacity-50 border-border" : "border-amber-200"}`}>
                <button onClick={() => !r.done && markReminderDone(r.id)}
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${r.done ? "bg-green-500 border-green-500" : "border-amber-400 hover:bg-amber-50"}`}>
                  {r.done && <Check className="w-3 h-3 text-white" />}
                </button>
                <div className="flex-1">
                  <p className={`text-sm font-medium ${r.done ? "line-through text-muted-foreground" : "text-brand-primary"}`}>{r.title}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(r.dueAt, { hour: "2-digit", minute: "2-digit" })}</p>
                </div>
              </div>
            ))}
            {lead.reminders?.length === 0 && <p className="text-center py-8 text-sm text-muted-foreground">No reminders set.</p>}
          </div>
        </div>
      )}

      {tab === "proposals" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <ProposalQuickCreate leadId={lead.id} type="proposal" onSaved={refreshLead} />
          </div>
          {lead.proposals?.length === 0 ? (
            <p className="text-center py-8 text-sm text-muted-foreground">No proposals yet.</p>
          ) : lead.proposals?.map((p: any) => (
            <div key={p.id} className="bg-white rounded-xl border border-border p-4 flex items-center justify-between">
              <div>
                <p className="font-medium text-brand-primary">{p.title}</p>
                <p className="text-xs text-muted-foreground">{p.status} · {formatDate(p.createdAt)}</p>
              </div>
              {p.value && <span className="font-semibold text-brand-secondary">{formatCurrency(p.value)}</span>}
            </div>
          ))}
        </div>
      )}

      {tab === "quotations" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <ProposalQuickCreate leadId={lead.id} type="quotation" onSaved={refreshLead} />
          </div>
          {lead.quotations?.length === 0 ? (
            <p className="text-center py-8 text-sm text-muted-foreground">No quotations yet.</p>
          ) : lead.quotations?.map((q: any) => (
            <div key={q.id} className="bg-white rounded-xl border border-border p-4 flex items-center justify-between">
              <div>
                <p className="font-medium text-brand-primary">{q.title}</p>
                <p className="text-xs text-muted-foreground">{q.refNumber} · {q.status} · {formatDate(q.createdAt)}</p>
              </div>
              <span className="font-semibold text-brand-secondary">{q.currency} {q.total.toFixed(2)}</span>
            </div>
          ))}
        </div>
      )}

      {showEdit && (
        <LeadFormModal
          lead={lead}
          salesReps={salesReps}
          currentUserId={session.userId}
          onClose={() => setShowEdit(false)}
          onSaved={async () => { setShowEdit(false); await refreshLead(); }}
        />
      )}
    </div>
  );
}

// Quick create for proposals/quotations
function ProposalQuickCreate({ leadId, type, onSaved }: { leadId: string; type: "proposal" | "quotation"; onSaved: () => void }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);

  async function save() {
    if (!title.trim()) return;
    setLoading(true);
    try {
      const endpoint = type === "proposal" ? "/api/crm/proposals" : "/api/crm/quotations";
      const body = type === "proposal"
        ? { title, value: value ? parseFloat(value) : undefined, leadId }
        : { title, leadId, lineItems: [], tax: 0 };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Failed");
      toast({ title: `${type === "proposal" ? "Proposal" : "Quotation"} created`, variant: "success" });
      setTitle(""); setValue(""); setOpen(false);
      onSaved();
    } catch {
      toast({ title: "Error", description: "Failed to create", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        <Plus className="w-4 h-4 mr-1.5" />New {type === "proposal" ? "Proposal" : "Quotation"}
      </Button>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-border p-4 w-full">
      <div className="flex gap-3">
        <Input placeholder={`${type === "proposal" ? "Proposal" : "Quotation"} title`} value={title} onChange={(e) => setTitle(e.target.value)} className="flex-1" />
        {type === "proposal" && (
          <Input type="number" placeholder="Value" value={value} onChange={(e) => setValue(e.target.value)} className="w-32" />
        )}
        <Button size="sm" onClick={save} disabled={loading || !title.trim()}>
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save"}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
      </div>
    </div>
  );
}

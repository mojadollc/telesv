"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import {
  APPLICATION_STATUS_LABELS, APPLICATION_STATUS_COLORS,
  INTERVIEW_TYPE_LABELS, INTERVIEW_STATUS_LABELS, INTERVIEW_STATUS_COLORS,
} from "@/modules/talent";
import { formatDate } from "@/lib/utils";
import { User, FileText, MessageSquare, Calendar, ExternalLink, Lock } from "lucide-react";

function toDatetimeLocal(d: string | Date | null) {
  if (!d) return "";
  return new Date(d).toISOString().slice(0, 16);
}

export function ApplicationDetailClient({ application, recruiters }: { application: any; recruiters: any[] }) {
  const router = useRouter();
  const [statusForm, setStatusForm] = useState({ status: application.status, assignedToId: application.assignedToId ?? "", score: application.score ?? "" });
  const [statusSaving, setStatusSaving] = useState(false);
  const [noteContent, setNoteContent] = useState("");
  const [noteLoading, setNoteLoading] = useState(false);
  const [ivForm, setIvForm] = useState({ type: "VIDEO", scheduledAt: "", durationMins: 60, location: "", meetingUrl: "", notes: "" });
  const [ivLoading, setIvLoading] = useState(false);
  const [ivError, setIvError] = useState("");

  async function handleStatusSave() {
    setStatusSaving(true);
    await fetch(`/api/talent/applications/${application.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: statusForm.status,
        assignedToId: statusForm.assignedToId || null,
        score: statusForm.score ? Number(statusForm.score) : null,
      }),
    });
    router.refresh();
    setStatusSaving(false);
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!noteContent.trim()) return;
    setNoteLoading(true);
    await fetch(`/api/talent/candidates/${application.candidateId}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: noteContent, applicationId: application.id }),
    });
    setNoteContent("");
    router.refresh();
    setNoteLoading(false);
  }

  async function handleScheduleInterview(e: React.FormEvent) {
    e.preventDefault();
    setIvLoading(true);
    setIvError("");
    const res = await fetch(`/api/talent/applications/${application.id}/interviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...ivForm, scheduledAt: new Date(ivForm.scheduledAt).toISOString() }),
    });
    if (!res.ok) {
      const d = await res.json();
      setIvError(d.error ?? "Failed");
    } else {
      setIvForm({ type: "VIDEO", scheduledAt: "", durationMins: 60, location: "", meetingUrl: "", notes: "" });
      router.refresh();
    }
    setIvLoading(false);
  }

  const c = application.candidate;

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      {/* Left: Candidate profile */}
      <div className="space-y-4">
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-brand-secondary/10 flex items-center justify-center">
              <User className="w-6 h-6 text-brand-secondary" />
            </div>
            <div>
              <p className="font-semibold text-brand-primary">{c.firstName} {c.lastName}</p>
              <p className="text-xs text-muted-foreground">{c.email}</p>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            {c.currentTitle && <div><span className="text-muted-foreground">Title: </span>{c.currentTitle}</div>}
            {c.currentCompany && <div><span className="text-muted-foreground">Company: </span>{c.currentCompany}</div>}
            {c.location && <div><span className="text-muted-foreground">Location: </span>{c.location}</div>}
            {c.phone && <div><span className="text-muted-foreground">Phone: </span>{c.phone}</div>}
            {c.experienceYears != null && <div><span className="text-muted-foreground">Experience: </span>{c.experienceYears} years</div>}
          </div>
          {c.skills?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {c.skills.map((s: string) => (
                <span key={s} className="px-2 py-0.5 bg-brand-bg rounded-full text-xs text-muted-foreground border border-border">{s}</span>
              ))}
            </div>
          )}
          {c.linkedinUrl && (
            <a href={c.linkedinUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs text-brand-secondary mt-3">
              <ExternalLink className="w-3 h-3" /> LinkedIn Profile
            </a>
          )}
          {/* Resume — access controlled, shown only to recruiters */}
          {c.resumeUrl ? (
            <a href={c.resumeUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs text-brand-secondary mt-2">
              <FileText className="w-3 h-3" /> View Resume {c.resumeName ? `(${c.resumeName})` : ""}
            </a>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-2">
              <Lock className="w-3 h-3" /> No resume uploaded
            </div>
          )}
        </div>

        {/* Status management */}
        <div className="card">
          <h3 className="font-semibold text-brand-primary mb-4">Application Status</h3>
          <div className="space-y-3">
            <div>
              <Label>Status</Label>
              <Select value={statusForm.status} onValueChange={(v) => setStatusForm({ ...statusForm, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(APPLICATION_STATUS_LABELS).map(([v, l]) => (
                    <SelectItem key={v} value={v}>{l}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Assigned Recruiter</Label>
              <Select value={statusForm.assignedToId} onValueChange={(v) => setStatusForm({ ...statusForm, assignedToId: v })}>
                <SelectTrigger><SelectValue placeholder="Unassigned" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Unassigned</SelectItem>
                  {recruiters.map((r) => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Manual Score (1–10)</Label>
              <Input type="number" min="1" max="10" value={statusForm.score} onChange={(e) => setStatusForm({ ...statusForm, score: e.target.value })} placeholder="Optional" />
            </div>
            <Button onClick={handleStatusSave} disabled={statusSaving} className="w-full">
              {statusSaving ? "Saving..." : "Update Status"}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            Status changes are logged and the candidate is notified by email.
          </p>
        </div>
      </div>

      {/* Right: Tabs */}
      <div className="lg:col-span-2">
        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="interviews"><Calendar className="w-3.5 h-3.5" /> Interviews ({application.interviews?.length ?? 0})</TabsTrigger>
            <TabsTrigger value="notes"><MessageSquare className="w-3.5 h-3.5" /> Notes ({application.notes?.length ?? 0})</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="card space-y-4">
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${APPLICATION_STATUS_COLORS[application.status as keyof typeof APPLICATION_STATUS_COLORS]}`}>
                  {APPLICATION_STATUS_LABELS[application.status as keyof typeof APPLICATION_STATUS_LABELS]}
                </span>
                <span className="text-xs text-muted-foreground font-mono">{application.refNumber}</span>
                <span className="text-xs text-muted-foreground">Applied {formatDate(new Date(application.submittedAt))}</span>
              </div>
              {application.coverLetter && (
                <div>
                  <p className="text-sm font-semibold text-brand-primary mb-2">Cover Letter</p>
                  <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">{application.coverLetter}</p>
                </div>
              )}
              {c.summary && (
                <div>
                  <p className="text-sm font-semibold text-brand-primary mb-2">Professional Summary</p>
                  <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">{c.summary}</p>
                </div>
              )}
              {c.education?.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-brand-primary mb-2">Education</p>
                  {c.education.map((e: any, i: number) => (
                    <div key={i} className="text-sm text-muted-foreground">
                      {e.degree} — {e.institution}{e.year ? ` (${e.year})` : ""}
                    </div>
                  ))}
                </div>
              )}
              {c.languages?.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-brand-primary mb-2">Languages</p>
                  <div className="flex flex-wrap gap-1.5">
                    {c.languages.map((l: string) => (
                      <span key={l} className="px-2 py-0.5 bg-brand-bg rounded-full text-xs border border-border">{l}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="interviews">
            <div className="card space-y-4">
              <h3 className="font-semibold text-brand-primary">Schedule Interview</h3>
              <form onSubmit={handleScheduleInterview} className="space-y-3 bg-brand-bg rounded-xl p-4 border border-border">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Type</Label>
                    <Select value={ivForm.type} onValueChange={(v) => setIvForm({ ...ivForm, type: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {Object.entries(INTERVIEW_TYPE_LABELS).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Duration (mins)</Label>
                    <Input type="number" value={ivForm.durationMins} onChange={(e) => setIvForm({ ...ivForm, durationMins: Number(e.target.value) })} />
                  </div>
                </div>
                <div>
                  <Label>Date & Time *</Label>
                  <Input type="datetime-local" value={ivForm.scheduledAt} onChange={(e) => setIvForm({ ...ivForm, scheduledAt: e.target.value })} required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Location</Label><Input value={ivForm.location} onChange={(e) => setIvForm({ ...ivForm, location: e.target.value })} /></div>
                  <div><Label>Meeting URL</Label><Input value={ivForm.meetingUrl} onChange={(e) => setIvForm({ ...ivForm, meetingUrl: e.target.value })} placeholder="https://..." /></div>
                </div>
                <div><Label>Notes</Label><Textarea value={ivForm.notes} onChange={(e) => setIvForm({ ...ivForm, notes: e.target.value })} rows={2} /></div>
                {ivError && <p className="text-sm text-red-500">{ivError}</p>}
                <Button type="submit" size="sm" disabled={ivLoading}>{ivLoading ? "Scheduling..." : "Schedule Interview"}</Button>
              </form>

              {application.interviews?.length === 0 ? (
                <EmptyState icon={Calendar} title="No interviews scheduled" />
              ) : (
                <div className="space-y-3">
                  {application.interviews.map((iv: any) => (
                    <div key={iv.id} className="p-4 rounded-xl border border-border bg-brand-bg/50">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-brand-primary text-sm">{INTERVIEW_TYPE_LABELS[iv.type as keyof typeof INTERVIEW_TYPE_LABELS]}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{formatDate(new Date(iv.scheduledAt))} · {iv.durationMins} mins</p>
                          {iv.location && <p className="text-xs text-muted-foreground">{iv.location}</p>}
                          {iv.meetingUrl && <a href={iv.meetingUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-brand-secondary">Join Meeting</a>}
                        </div>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${INTERVIEW_STATUS_COLORS[iv.status as keyof typeof INTERVIEW_STATUS_COLORS]}`}>
                          {INTERVIEW_STATUS_LABELS[iv.status as keyof typeof INTERVIEW_STATUS_LABELS]}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="notes">
            <div className="card space-y-4">
              <form onSubmit={handleAddNote} className="space-y-2">
                <Textarea
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Add a private recruiter note..."
                  rows={3}
                />
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground flex items-center gap-1"><Lock className="w-3 h-3" /> Notes are private and never shown to candidates.</p>
                  <Button type="submit" size="sm" disabled={noteLoading || !noteContent.trim()}>
                    {noteLoading ? "Adding..." : "Add Note"}
                  </Button>
                </div>
              </form>
              {application.notes?.length === 0 ? (
                <EmptyState icon={MessageSquare} title="No notes yet" />
              ) : (
                <div className="space-y-3">
                  {application.notes.map((note: any) => (
                    <div key={note.id} className="p-3 rounded-xl bg-brand-bg border border-border">
                      <p className="text-sm text-brand-primary whitespace-pre-line">{note.content}</p>
                      <p className="text-xs text-muted-foreground mt-1.5">{formatDate(new Date(note.createdAt))}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

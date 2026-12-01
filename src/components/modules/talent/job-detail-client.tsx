"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import {
  JOB_STATUS_LABELS, JOB_STATUS_COLORS, JOB_CATEGORY_LABELS,
  JOB_TYPE_LABELS, WORK_MODE_LABELS, EXPERIENCE_LEVEL_LABELS,
  APPLICATION_STATUS_LABELS, APPLICATION_STATUS_COLORS,
} from "@/modules/talent";
import { formatDate } from "@/lib/utils";
import { Users, Settings, Eye, Globe, MapPin, Clock } from "lucide-react";

export function JobDetailClient({ job }: { job: any }) {
  const router = useRouter();
  const [publishing, setPublishing] = useState(false);
  const [appStatusFilter, setAppStatusFilter] = useState("ALL");
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const [form, setForm] = useState({
    title: job.title,
    description: job.description,
    location: job.location ?? "",
    workMode: job.workMode,
    type: job.type,
    experienceLevel: job.experienceLevel,
    category: job.category,
    salaryMin: job.salaryMin ?? "",
    salaryMax: job.salaryMax ?? "",
    headcount: job.headcount,
    closingDate: job.closingDate ? new Date(job.closingDate).toISOString().slice(0, 10) : "",
    requirements: (job.requirements ?? []).join("\n"),
    responsibilities: (job.responsibilities ?? []).join("\n"),
    benefits: (job.benefits ?? []).join("\n"),
    skills: (job.skills ?? []).join(", "),
  });

  const filteredApps = (job.applications ?? []).filter((a: any) =>
    appStatusFilter === "ALL" || a.status === appStatusFilter
  );

  async function togglePublish() {
    setPublishing(true);
    await fetch(`/api/jobs/${job.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !job.published }),
    });
    router.refresh();
    setPublishing(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveMsg("");
    await fetch(`/api/jobs/${job.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        salaryMin: form.salaryMin ? Number(form.salaryMin) : null,
        salaryMax: form.salaryMax ? Number(form.salaryMax) : null,
        headcount: Number(form.headcount),
        closingDate: form.closingDate ? new Date(form.closingDate).toISOString() : null,
        requirements: form.requirements.split("\n").map((s: string) => s.trim()).filter((s: string) => Boolean(s)),
        responsibilities: form.responsibilities.split("\n").map((s: string) => s.trim()).filter((s: string) => Boolean(s)),
        benefits: form.benefits.split("\n").map((s: string) => s.trim()).filter((s: string) => Boolean(s)),
        skills: form.skills.split(",").map((s: string) => s.trim()).filter((s: string) => Boolean(s)),
      }),
    });
    setSaveMsg("Saved.");
    router.refresh();
    setSaving(false);
  }

  return (
    <div className="space-y-4">
      {/* Status bar */}
      <div className="card flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${JOB_STATUS_COLORS[job.status as keyof typeof JOB_STATUS_COLORS]}`}>
            {JOB_STATUS_LABELS[job.status as keyof typeof JOB_STATUS_LABELS]}
          </span>
          <Badge variant="outline">{JOB_CATEGORY_LABELS[job.category as keyof typeof JOB_CATEGORY_LABELS]}</Badge>
          <Badge variant="outline">{WORK_MODE_LABELS[job.workMode as keyof typeof WORK_MODE_LABELS]}</Badge>
          {job.location && <span className="text-sm text-muted-foreground flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{job.location}</span>}
          <span className="text-sm text-muted-foreground flex items-center gap-1"><Users className="w-3.5 h-3.5" />{job._count.applications} applications</span>
        </div>
        <div className="flex items-center gap-2">
          {job.published && (
            <a href={`/8star-talent/jobs/${job.slug}`} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="sm"><Globe className="w-3.5 h-3.5" /> View Public</Button>
            </a>
          )}
          <Button size="sm" variant={job.published ? "outline" : "default"} onClick={togglePublish} disabled={publishing}>
            {publishing ? "..." : job.published ? "Unpublish" : "Publish"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="applications">
        <TabsList>
          <TabsTrigger value="applications"><Users className="w-3.5 h-3.5" /> Applications ({job._count.applications})</TabsTrigger>
          <TabsTrigger value="settings"><Settings className="w-3.5 h-3.5" /> Job Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="applications">
          <div className="card">
            <div className="flex gap-3 mb-4">
              <select
                className="border border-border rounded-md px-3 py-2 text-sm bg-white"
                value={appStatusFilter}
                onChange={(e) => setAppStatusFilter(e.target.value)}
              >
                <option value="ALL">All Statuses</option>
                {Object.entries(APPLICATION_STATUS_LABELS).map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </div>
            {filteredApps.length === 0 ? (
              <EmptyState icon={Users} title="No applications yet" description="Applications will appear here once candidates apply." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase">Candidate</th>
                      <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase hidden md:table-cell">Current Role</th>
                      <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase hidden lg:table-cell">Applied</th>
                      <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase">Status</th>
                      <th className="py-2 px-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredApps.map((app: any) => (
                      <tr key={app.id} className="hover:bg-brand-bg/50">
                        <td className="py-2.5 px-3">
                          <p className="font-medium text-brand-primary">{app.candidate.firstName} {app.candidate.lastName}</p>
                          <p className="text-xs text-muted-foreground">{app.candidate.email}</p>
                        </td>
                        <td className="py-2.5 px-3 hidden md:table-cell text-xs text-muted-foreground">{app.candidate.currentTitle ?? "—"}</td>
                        <td className="py-2.5 px-3 hidden lg:table-cell text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatDate(new Date(app.createdAt))}</span>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${APPLICATION_STATUS_COLORS[app.status as keyof typeof APPLICATION_STATUS_COLORS]}`}>
                            {APPLICATION_STATUS_LABELS[app.status as keyof typeof APPLICATION_STATUS_LABELS]}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <Link href={`/dashboard/jobs/applications/${app.id}`}>
                            <Button variant="ghost" size="icon" className="h-7 w-7"><Eye className="w-3.5 h-3.5" /></Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="settings">
          <div className="card max-w-2xl">
            <form onSubmit={handleSave} className="space-y-4">
              <div><Label>Title *</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Category</Label>
                  <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{Object.entries(JOB_CATEGORY_LABELS).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Work Mode</Label>
                  <Select value={form.workMode} onValueChange={(v) => setForm({ ...form, workMode: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{Object.entries(WORK_MODE_LABELS).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Type</Label>
                  <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{Object.entries(JOB_TYPE_LABELS).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Experience Level</Label>
                  <Select value={form.experienceLevel} onValueChange={(v) => setForm({ ...form, experienceLevel: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{Object.entries(EXPERIENCE_LEVEL_LABELS).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><Label>Location</Label><Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
                <div><Label>Min Salary</Label><Input type="number" value={form.salaryMin} onChange={(e) => setForm({ ...form, salaryMin: e.target.value })} /></div>
                <div><Label>Max Salary</Label><Input type="number" value={form.salaryMax} onChange={(e) => setForm({ ...form, salaryMax: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Headcount</Label><Input type="number" min="1" value={form.headcount} onChange={(e) => setForm({ ...form, headcount: Number(e.target.value) })} /></div>
                <div><Label>Closing Date</Label><Input type="date" value={form.closingDate} onChange={(e) => setForm({ ...form, closingDate: e.target.value })} /></div>
              </div>
              <div><Label>Description *</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={5} required /></div>
              <div><Label>Requirements (one per line)</Label><Textarea value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} rows={4} /></div>
              <div><Label>Responsibilities (one per line)</Label><Textarea value={form.responsibilities} onChange={(e) => setForm({ ...form, responsibilities: e.target.value })} rows={4} /></div>
              <div><Label>Benefits (one per line)</Label><Textarea value={form.benefits} onChange={(e) => setForm({ ...form, benefits: e.target.value })} rows={3} /></div>
              <div><Label>Skills (comma-separated)</Label><Input value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} placeholder="e.g. CRM, Salesforce, Communication" /></div>
              {saveMsg && <p className="text-sm text-green-600">{saveMsg}</p>}
              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save Changes"}</Button>
              </div>
            </form>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

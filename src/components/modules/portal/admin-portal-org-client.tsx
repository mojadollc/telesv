"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_COLORS, SUPPORT_STATUS_LABELS, SUPPORT_STATUS_COLORS, DOCUMENT_CATEGORIES, COMMUNICATION_CHANNELS } from "@/modules/portal";
import { ProjectStatus, SupportStatus } from "@prisma/client";
import { cn } from "@/lib/utils";
import { getInitials } from "@/lib/utils";
import { Plus, UserPlus, Trash2, FileText, MessageSquare, FolderOpen, LifeBuoy, Users, Briefcase, Send } from "lucide-react";
import Link from "next/link";

interface Props {
  org: any;
  members: any[];
  services: any[];
  projects: any[];
  supportRequests: any[];
  documents: any[];
  comms: any[];
  staffList: { id: string; name: string; title: string | null }[];
}

export function AdminPortalOrgClient({ org, members: initMembers, services: initServices, projects: initProjects, supportRequests, documents: initDocs, comms: initComms, staffList }: Props) {
  const router = useRouter();
  const [members, setMembers] = useState(initMembers);
  const [services, setServices] = useState(initServices);
  const [projects, setProjects] = useState(initProjects);
  const [documents, setDocuments] = useState(initDocs);
  const [comms, setComms] = useState(initComms);

  // Invite member
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteForm, setInviteForm] = useState({ email: "", role: "CLIENT_MEMBER" });
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteError, setInviteError] = useState("");

  // New project
  const [projectOpen, setProjectOpen] = useState(false);
  const [projectForm, setProjectForm] = useState({ name: "", description: "", projectManagerId: "", status: "PLANNING", progress: 0, startDate: "", targetDate: "" });
  const [projectLoading, setProjectLoading] = useState(false);

  // New document
  const [docOpen, setDocOpen] = useState(false);
  const [docForm, setDocForm] = useState({ name: "", url: "", category: "GENERAL", description: "", version: "" });
  const [docLoading, setDocLoading] = useState(false);

  // New comm log
  const [commOpen, setCommOpen] = useState(false);
  const [commForm, setCommForm] = useState({ channel: "NOTE", subject: "", body: "", internal: false });
  const [commLoading, setCommLoading] = useState(false);

  // New service
  const [serviceOpen, setServiceOpen] = useState(false);
  const [serviceForm, setServiceForm] = useState({ serviceName: "", serviceId: "manual", status: "ACTIVE", startDate: "", notes: "" });
  const [serviceLoading, setServiceLoading] = useState(false);

  async function invite() {
    setInviteLoading(true); setInviteError("");
    const res = await fetch(`/api/portal/orgs/${org.id}/members`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(inviteForm),
    });
    const data = await res.json();
    if (!res.ok) { setInviteError(data.error ?? "Failed."); setInviteLoading(false); return; }
    setInviteOpen(false); setInviteLoading(false); router.refresh();
  }

  async function removeMember(userId: string) {
    if (!confirm("Remove member?")) return;
    await fetch(`/api/portal/orgs/${org.id}/members?userId=${userId}`, { method: "DELETE" });
    setMembers((prev) => prev.filter((m) => m.user.id !== userId));
  }

  async function createProject() {
    setProjectLoading(true);
    const res = await fetch("/api/portal/projects", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ organizationId: org.id, ...projectForm }),
    });
    const data = await res.json();
    if (res.ok) { setProjects((p) => [data.project, ...p]); setProjectOpen(false); }
    setProjectLoading(false);
  }

  async function createDocument() {
    setDocLoading(true);
    const res = await fetch("/api/portal/documents", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ organizationId: org.id, ...docForm }),
    });
    const data = await res.json();
    if (res.ok) { setDocuments((d) => [data.document, ...d]); setDocOpen(false); }
    setDocLoading(false);
  }

  async function deleteDocument(id: string) {
    if (!confirm("Delete document?")) return;
    await fetch(`/api/portal/documents/${id}`, { method: "DELETE" });
    setDocuments((d) => d.filter((doc) => doc.id !== id));
  }

  async function createComm() {
    setCommLoading(true);
    const res = await fetch(`/api/portal/orgs/${org.id}/comms`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(commForm),
    });
    const data = await res.json();
    if (res.ok) { setComms((c) => [{ ...data.log, authorName: "You" }, ...c]); setCommOpen(false); }
    setCommLoading(false);
  }

  async function addService() {
    setServiceLoading(true);
    const res = await fetch(`/api/portal/orgs/${org.id}/services`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(serviceForm),
    });
    const data = await res.json();
    if (res.ok) { setServices((s) => [data.assignment, ...s]); setServiceOpen(false); }
    setServiceLoading(false);
  }

  async function removeService(id: string) {
    await fetch(`/api/portal/orgs/${org.id}/services?assignmentId=${id}`, { method: "DELETE" });
    setServices((s) => s.filter((sv) => sv.id !== id));
  }

  return (
    <Tabs defaultValue="overview">
      <TabsList className="mb-6 flex-wrap h-auto gap-1">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="members">Members</TabsTrigger>
        <TabsTrigger value="services">Services</TabsTrigger>
        <TabsTrigger value="projects">Projects</TabsTrigger>
        <TabsTrigger value="support">Support</TabsTrigger>
        <TabsTrigger value="documents">Documents</TabsTrigger>
        <TabsTrigger value="comms">Communications</TabsTrigger>
      </TabsList>

      {/* Overview */}
      <TabsContent value="overview">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Members", value: members.filter((m) => m.active).length, icon: Users },
            { label: "Active Services", value: services.filter((s) => s.status === "ACTIVE").length, icon: Briefcase },
            { label: "Projects", value: projects.length, icon: FolderOpen },
            { label: "Open Support", value: supportRequests.filter((s) => ["OPEN", "IN_PROGRESS"].includes(s.status)).length, icon: LifeBuoy },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl border border-border shadow-sm p-5">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{stat.label}</p>
              <p className="text-2xl font-bold text-brand-primary mt-1">{stat.value}</p>
            </div>
          ))}
        </div>
      </TabsContent>

      {/* Members */}
      <TabsContent value="members">
        <div className="flex justify-end mb-4">
          <Button size="sm" onClick={() => setInviteOpen(true)}><UserPlus className="w-4 h-4 mr-1.5" />Invite Member</Button>
        </div>
        <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
          <div className="divide-y divide-border">
            {members.filter((m) => m.active).map((m: any) => (
              <div key={m.id} className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-brand-secondary flex items-center justify-center text-white text-xs font-bold">{getInitials(m.user.name)}</div>
                  <div>
                    <p className="font-medium text-sm text-brand-primary">{m.user.name}</p>
                    <p className="text-xs text-muted-foreground">{m.user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-brand-bg px-2 py-1 rounded-full border border-border">{m.user.role.replace(/_/g, " ")}</span>
                  <Button variant="ghost" size="icon" className="w-7 h-7 text-red-500" onClick={() => removeMember(m.user.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                </div>
              </div>
            ))}
            {members.filter((m) => m.active).length === 0 && <p className="px-4 py-8 text-sm text-muted-foreground text-center">No members yet.</p>}
          </div>
        </div>
      </TabsContent>

      {/* Services */}
      <TabsContent value="services">
        <div className="flex justify-end mb-4">
          <Button size="sm" onClick={() => setServiceOpen(true)}><Plus className="w-4 h-4 mr-1.5" />Add Service</Button>
        </div>
        <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
          <div className="divide-y divide-border">
            {services.map((s: any) => (
              <div key={s.id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="font-medium text-sm text-brand-primary">{s.serviceName}</p>
                  {s.startDate && <p className="text-xs text-muted-foreground">Since {new Date(s.startDate).toLocaleDateString("en-AU", { dateStyle: "medium" })}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn("text-xs px-2 py-1 rounded-full font-medium", s.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600")}>{s.status}</span>
                  <Button variant="ghost" size="icon" className="w-7 h-7 text-red-500" onClick={() => removeService(s.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                </div>
              </div>
            ))}
            {services.length === 0 && <p className="px-4 py-8 text-sm text-muted-foreground text-center">No services assigned.</p>}
          </div>
        </div>
      </TabsContent>

      {/* Projects */}
      <TabsContent value="projects">
        <div className="flex justify-end mb-4">
          <Button size="sm" onClick={() => setProjectOpen(true)}><Plus className="w-4 h-4 mr-1.5" />New Project</Button>
        </div>
        <div className="space-y-3">
          {projects.map((p: any) => (
            <Link key={p.id} href={`/dashboard/portal/${org.id}/projects/${p.id}`} className="bg-white rounded-2xl border border-border shadow-sm p-4 flex items-center justify-between hover:shadow-md transition-shadow block">
              <div>
                <p className="font-mono text-xs text-muted-foreground">{p.refNumber}</p>
                <p className="font-semibold text-brand-primary">{p.name}</p>
                <div className="flex items-center gap-3 mt-1">
                  <div className="w-32 bg-gray-100 rounded-full h-1.5">
                    <div className="bg-brand-secondary h-1.5 rounded-full" style={{ width: `${p.progress}%` }} />
                  </div>
                  <span className="text-xs text-muted-foreground">{p.progress}%</span>
                </div>
              </div>
              <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold", PROJECT_STATUS_COLORS[p.status as ProjectStatus])}>
                {PROJECT_STATUS_LABELS[p.status as ProjectStatus]}
              </span>
            </Link>
          ))}
          {projects.length === 0 && <div className="bg-white rounded-2xl border border-border p-8 text-center text-sm text-muted-foreground">No projects yet.</div>}
        </div>
      </TabsContent>

      {/* Support */}
      <TabsContent value="support">
        <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-brand-bg">
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Ref</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Subject</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Replies</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {supportRequests.map((r: any) => (
                <tr key={r.id} className="hover:bg-brand-bg/50">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-brand-primary">{r.refNumber}</td>
                  <td className="px-4 py-3 font-medium text-brand-primary">{r.subject}</td>
                  <td className="px-4 py-3">
                    <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold", SUPPORT_STATUS_COLORS[r.status as SupportStatus])}>
                      {SUPPORT_STATUS_LABELS[r.status as SupportStatus]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{r._count.replies}</td>
                  <td className="px-4 py-3 text-muted-foreground">{new Date(r.createdAt).toLocaleDateString("en-AU", { dateStyle: "medium" })}</td>
                </tr>
              ))}
              {supportRequests.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-muted-foreground">No support requests.</td></tr>}
            </tbody>
          </table>
        </div>
      </TabsContent>

      {/* Documents */}
      <TabsContent value="documents">
        <div className="flex justify-end mb-4">
          <Button size="sm" onClick={() => setDocOpen(true)}><Plus className="w-4 h-4 mr-1.5" />Add Document</Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {documents.map((d: any) => (
            <div key={d.id} className="bg-white rounded-2xl border border-border shadow-sm p-4 flex items-start gap-3">
              <FileText className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <a href={d.url} target="_blank" rel="noopener noreferrer" className="font-medium text-sm text-brand-primary hover:underline truncate block">{d.name}</a>
                <p className="text-xs text-muted-foreground">{d.category}{d.version ? ` · v${d.version}` : ""}</p>
              </div>
              <Button variant="ghost" size="icon" className="w-7 h-7 text-red-500 shrink-0" onClick={() => deleteDocument(d.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
            </div>
          ))}
          {documents.length === 0 && <div className="col-span-3 bg-white rounded-2xl border border-border p-8 text-center text-sm text-muted-foreground">No documents.</div>}
        </div>
      </TabsContent>

      {/* Communications */}
      <TabsContent value="comms">
        <div className="flex justify-end mb-4">
          <Button size="sm" onClick={() => setCommOpen(true)}><MessageSquare className="w-4 h-4 mr-1.5" />Log Communication</Button>
        </div>
        <div className="space-y-3">
          {comms.map((c: any) => (
            <div key={c.id} className={cn("bg-white rounded-2xl border shadow-sm p-4", c.internal ? "border-amber-200 bg-amber-50" : "border-border")}>
              <div className="flex items-start justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-brand-secondary uppercase">{c.channel}</span>
                  {c.internal && <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Internal</span>}
                  {c.subject && <span className="text-sm font-medium text-brand-primary">— {c.subject}</span>}
                </div>
                <span className="text-xs text-muted-foreground">{new Date(c.createdAt).toLocaleDateString("en-AU", { dateStyle: "medium" })}</span>
              </div>
              <p className="text-sm text-muted-foreground">{c.body}</p>
              <p className="text-xs text-muted-foreground mt-1">by {c.authorName}</p>
            </div>
          ))}
          {comms.length === 0 && <div className="bg-white rounded-2xl border border-border p-8 text-center text-sm text-muted-foreground">No communications logged.</div>}
        </div>
      </TabsContent>

      {/* Dialogs */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Invite Member</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            {inviteError && <p className="text-sm text-red-500">{inviteError}</p>}
            <div><Label>Email</Label><Input className="mt-1" type="email" value={inviteForm.email} onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })} /></div>
            <div>
              <Label>Role</Label>
              <Select value={inviteForm.role} onValueChange={(v) => setInviteForm({ ...inviteForm, role: v })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="CLIENT_ADMIN">Client Admin</SelectItem>
                  <SelectItem value="CLIENT_MEMBER">Client Member</SelectItem>
                  <SelectItem value="PARTNER_ADMIN">Partner Admin</SelectItem>
                  <SelectItem value="PARTNER_MEMBER">Partner Member</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-3"><Button variant="ghost" onClick={() => setInviteOpen(false)}>Cancel</Button><Button onClick={invite} disabled={inviteLoading}>{inviteLoading ? "Sending…" : "Send Invite"}</Button></div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={projectOpen} onOpenChange={setProjectOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>New Project</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div><Label>Project Name *</Label><Input className="mt-1" value={projectForm.name} onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })} /></div>
            <div><Label>Description</Label><Textarea className="mt-1" rows={3} value={projectForm.description} onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Project Manager</Label>
                <Select value={projectForm.projectManagerId} onValueChange={(v) => setProjectForm({ ...projectForm, projectManagerId: v })}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select…" /></SelectTrigger>
                  <SelectContent>
                    {staffList.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Status</Label>
                <Select value={projectForm.status} onValueChange={(v) => setProjectForm({ ...projectForm, status: v })}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(PROJECT_STATUS_LABELS).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Start Date</Label><Input type="date" className="mt-1" value={projectForm.startDate} onChange={(e) => setProjectForm({ ...projectForm, startDate: e.target.value })} /></div>
              <div><Label>Target Date</Label><Input type="date" className="mt-1" value={projectForm.targetDate} onChange={(e) => setProjectForm({ ...projectForm, targetDate: e.target.value })} /></div>
            </div>
            <div className="flex justify-end gap-3"><Button variant="ghost" onClick={() => setProjectOpen(false)}>Cancel</Button><Button onClick={createProject} disabled={projectLoading}>{projectLoading ? "Creating…" : "Create Project"}</Button></div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={docOpen} onOpenChange={setDocOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Add Document</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div><Label>Name *</Label><Input className="mt-1" value={docForm.name} onChange={(e) => setDocForm({ ...docForm, name: e.target.value })} /></div>
            <div><Label>URL *</Label><Input className="mt-1" value={docForm.url} onChange={(e) => setDocForm({ ...docForm, url: e.target.value })} placeholder="https://…" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Category</Label>
                <Select value={docForm.category} onValueChange={(v) => setDocForm({ ...docForm, category: v })}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>{DOCUMENT_CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Version</Label><Input className="mt-1" value={docForm.version} onChange={(e) => setDocForm({ ...docForm, version: e.target.value })} placeholder="1.0" /></div>
            </div>
            <div><Label>Description</Label><Input className="mt-1" value={docForm.description} onChange={(e) => setDocForm({ ...docForm, description: e.target.value })} /></div>
            <div className="flex justify-end gap-3"><Button variant="ghost" onClick={() => setDocOpen(false)}>Cancel</Button><Button onClick={createDocument} disabled={docLoading}>{docLoading ? "Adding…" : "Add Document"}</Button></div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={commOpen} onOpenChange={setCommOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Log Communication</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Channel</Label>
                <Select value={commForm.channel} onValueChange={(v) => setCommForm({ ...commForm, channel: v })}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>{COMMUNICATION_CHANNELS.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Subject</Label><Input className="mt-1" value={commForm.subject} onChange={(e) => setCommForm({ ...commForm, subject: e.target.value })} /></div>
            </div>
            <div><Label>Notes *</Label><Textarea className="mt-1" rows={4} value={commForm.body} onChange={(e) => setCommForm({ ...commForm, body: e.target.value })} /></div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="internal" checked={commForm.internal} onChange={(e) => setCommForm({ ...commForm, internal: e.target.checked })} />
              <Label htmlFor="internal">Internal only (not visible to client)</Label>
            </div>
            <div className="flex justify-end gap-3"><Button variant="ghost" onClick={() => setCommOpen(false)}>Cancel</Button><Button onClick={createComm} disabled={commLoading}>{commLoading ? "Saving…" : "Save"}</Button></div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={serviceOpen} onOpenChange={setServiceOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Add Service</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div><Label>Service Name *</Label><Input className="mt-1" value={serviceForm.serviceName} onChange={(e) => setServiceForm({ ...serviceForm, serviceName: e.target.value })} placeholder="e.g. Outbound Call Centre" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Status</Label>
                <Select value={serviceForm.status} onValueChange={(v) => setServiceForm({ ...serviceForm, status: v })}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="ACTIVE">Active</SelectItem><SelectItem value="PAUSED">Paused</SelectItem><SelectItem value="ENDED">Ended</SelectItem></SelectContent>
                </Select>
              </div>
              <div><Label>Start Date</Label><Input type="date" className="mt-1" value={serviceForm.startDate} onChange={(e) => setServiceForm({ ...serviceForm, startDate: e.target.value })} /></div>
            </div>
            <div><Label>Notes</Label><Textarea className="mt-1" rows={2} value={serviceForm.notes} onChange={(e) => setServiceForm({ ...serviceForm, notes: e.target.value })} /></div>
            <div className="flex justify-end gap-3"><Button variant="ghost" onClick={() => setServiceOpen(false)}>Cancel</Button><Button onClick={addService} disabled={serviceLoading}>{serviceLoading ? "Adding…" : "Add Service"}</Button></div>
          </div>
        </DialogContent>
      </Dialog>
    </Tabs>
  );
}

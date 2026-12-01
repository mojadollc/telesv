"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";

type TeamMember = {
  id: string; name: string; title: string; department?: string | null;
  bio?: string | null; avatar?: string | null; linkedin?: string | null;
  email?: string | null; sortOrder: number; published: boolean;
};

export default function TeamPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<TeamMember | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", title: "", department: "", bio: "", avatar: "", linkedin: "", email: "", sortOrder: 0, published: true });

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/cms/team");
    const data = await res.json();
    if (data.success) setItems(data.data);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  function openCreate() {
    setEditing(null);
    setForm({ name: "", title: "", department: "", bio: "", avatar: "", linkedin: "", email: "", sortOrder: 0, published: true });
    setShowForm(true);
  }

  function openEdit(item: TeamMember) {
    setEditing(item);
    setForm({ name: item.name, title: item.title, department: item.department ?? "", bio: item.bio ?? "", avatar: item.avatar ?? "", linkedin: item.linkedin ?? "", email: item.email ?? "", sortOrder: item.sortOrder, published: item.published });
    setShowForm(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const url = editing ? `/api/cms/team/${editing.id}` : "/api/cms/team";
    const method = editing ? "PATCH" : "POST";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const data = await res.json();
    setSaving(false);
    if (res.ok) { toast({ title: editing ? "Updated" : "Created" }); setShowForm(false); load(); }
    else { toast({ title: "Error", description: data.error, variant: "destructive" }); }
  }

  async function deleteItem(id: string) {
    if (!confirm("Delete this team member?")) return;
    const res = await fetch(`/api/cms/team/${id}`, { method: "DELETE" });
    if (res.ok) { toast({ title: "Deleted" }); load(); }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Team Members</h1>
          <p className="page-subtitle">Manage leadership and team profiles shown on the About page.</p>
        </div>
        <Button onClick={openCreate}><Plus className="w-4 h-4" /> Add Member</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center h-32"><Loader2 className="w-6 h-6 animate-spin text-brand-secondary" /></div>
          ) : items.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">No team members yet.</div>
          ) : (
            <div className="divide-y divide-border">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-4 px-6 py-4">
                  {item.avatar ? (
                    <img src={item.avatar} alt={item.name} className="w-10 h-10 rounded-full object-cover shrink-0" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-brand-secondary/10 flex items-center justify-center text-brand-secondary font-bold shrink-0">
                      {item.name[0]}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-brand-primary">{item.name}</p>
                      <Badge variant={item.published ? "success" : "outline"}>{item.published ? "Published" : "Hidden"}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{item.title}{item.department ? ` · ${item.department}` : ""}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(item)}><Pencil className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteItem(item.id)} className="text-destructive hover:text-destructive"><Trash2 className="w-4 h-4" /></Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? "Edit Team Member" : "Add Team Member"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSave} className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5 col-span-2">
                <Label>Full Name *</Label>
                <Input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label>Job Title *</Label>
                <Input required value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label>Department</Label>
                <Input value={form.department} onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label>LinkedIn URL</Label>
                <Input type="url" placeholder="https://linkedin.com/in/..." value={form.linkedin} onChange={(e) => setForm((f) => ({ ...f, linkedin: e.target.value }))} />
              </div>
              <div className="space-y-1.5 col-span-2">
                <Label>Avatar URL</Label>
                <Input type="url" placeholder="https://..." value={form.avatar} onChange={(e) => setForm((f) => ({ ...f, avatar: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Bio</Label>
              <Textarea rows={3} value={form.bio} onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))} />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={form.published} onCheckedChange={(v) => setForm((f) => ({ ...f, published: v }))} />
              <Label>Published</Label>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>
                {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : "Save"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

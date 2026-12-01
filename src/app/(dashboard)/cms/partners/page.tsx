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
import { Plus, Pencil, Trash2, Loader2, Globe, Star } from "lucide-react";

type Partner = {
  id: string; name: string; logo?: string | null; website?: string | null;
  description?: string | null; category?: string | null;
  featured: boolean; published: boolean; sortOrder: number;
};

export default function PartnersPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Partner | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", logo: "", website: "", description: "", category: "", featured: false, published: true, sortOrder: 0 });

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/cms/partners");
    const data = await res.json();
    if (data.success) setItems(data.data);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  function openCreate() {
    setEditing(null);
    setForm({ name: "", logo: "", website: "", description: "", category: "", featured: false, published: true, sortOrder: 0 });
    setShowForm(true);
  }

  function openEdit(item: Partner) {
    setEditing(item);
    setForm({ name: item.name, logo: item.logo ?? "", website: item.website ?? "", description: item.description ?? "", category: item.category ?? "", featured: item.featured, published: item.published, sortOrder: item.sortOrder });
    setShowForm(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const url = editing ? `/api/cms/partners/${editing.id}` : "/api/cms/partners";
    const method = editing ? "PATCH" : "POST";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const data = await res.json();
    setSaving(false);
    if (res.ok) { toast({ title: editing ? "Updated" : "Created" }); setShowForm(false); load(); }
    else { toast({ title: "Error", description: data.error, variant: "destructive" }); }
  }

  async function deleteItem(id: string) {
    if (!confirm("Delete this partner?")) return;
    const res = await fetch(`/api/cms/partners/${id}`, { method: "DELETE" });
    if (res.ok) { toast({ title: "Deleted" }); load(); }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Partners</h1>
          <p className="page-subtitle">Manage partner logos and profiles shown on the website.</p>
        </div>
        <Button onClick={openCreate}><Plus className="w-4 h-4" /> Add Partner</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center h-32"><Loader2 className="w-6 h-6 animate-spin text-brand-secondary" /></div>
          ) : items.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">No partners yet.</div>
          ) : (
            <div className="divide-y divide-border">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-4 px-6 py-4">
                  {item.logo ? (
                    <img src={item.logo} alt={item.name} className="h-8 w-16 object-contain shrink-0" />
                  ) : (
                    <div className="w-10 h-10 bg-brand-secondary/10 rounded-lg flex items-center justify-center shrink-0">
                      <Globe className="w-5 h-5 text-brand-secondary" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-brand-primary">{item.name}</p>
                      {item.featured && <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />}
                      <Badge variant={item.published ? "success" : "outline"}>{item.published ? "Published" : "Hidden"}</Badge>
                      {item.category && <Badge variant="outline" className="capitalize">{item.category}</Badge>}
                    </div>
                    {item.website && <p className="text-xs text-muted-foreground">{item.website}</p>}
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
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editing ? "Edit Partner" : "Add Partner"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSave} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label>Partner Name *</Label>
              <Input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Logo URL</Label>
                <Input type="url" placeholder="https://..." value={form.logo} onChange={(e) => setForm((f) => ({ ...f, logo: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label>Website</Label>
                <Input type="url" placeholder="https://..." value={form.website} onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Input placeholder="e.g. solar, technology" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label>Sort Order</Label>
                <Input type="number" value={form.sortOrder} onChange={(e) => setForm((f) => ({ ...f, sortOrder: parseInt(e.target.value) || 0 }))} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea rows={2} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Switch checked={form.featured} onCheckedChange={(v) => setForm((f) => ({ ...f, featured: v }))} />
                <Label>Featured</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={form.published} onCheckedChange={(v) => setForm((f) => ({ ...f, published: v }))} />
                <Label>Published</Label>
              </div>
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

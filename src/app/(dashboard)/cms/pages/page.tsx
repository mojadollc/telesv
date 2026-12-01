"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/utils";
import { Plus, Pencil, Trash2, Loader2, ExternalLink, Eye, EyeOff } from "lucide-react";

type Page = {
  id: string; slug: string; title: string; published: boolean;
  metaTitle?: string | null; showInNav: boolean; sortOrder: number;
  publishedAt?: string | null; updatedAt: string;
};

export default function CMSPagesPage() {
  const { toast } = useToast();
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Page | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ slug: "", title: "", metaTitle: "", metaDesc: "", published: false, showInNav: false });

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/cms/pages?pageSize=100");
    const data = await res.json();
    if (data.success) setPages(data.data.pages);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  function openCreate() {
    setEditing(null);
    setForm({ slug: "", title: "", metaTitle: "", metaDesc: "", published: false, showInNav: false });
    setShowForm(true);
  }

  function openEdit(page: Page) {
    setEditing(page);
    setForm({ slug: page.slug, title: page.title, metaTitle: page.metaTitle ?? "", metaDesc: "", published: page.published, showInNav: page.showInNav });
    setShowForm(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const url = editing ? `/api/cms/pages/${editing.id}` : "/api/cms/pages";
    const method = editing ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, content: editing ? undefined : {} }),
    });
    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      toast({ title: editing ? "Page updated" : "Page created" });
      setShowForm(false);
      load();
    } else {
      toast({ title: "Error", description: data.error, variant: "destructive" });
    }
  }

  async function togglePublish(page: Page) {
    const res = await fetch(`/api/cms/pages/${page.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !page.published }),
    });
    if (res.ok) { toast({ title: page.published ? "Page unpublished" : "Page published" }); load(); }
  }

  async function deletePage(page: Page) {
    if (!confirm(`Delete "${page.title}"?`)) return;
    const res = await fetch(`/api/cms/pages/${page.id}`, { method: "DELETE" });
    if (res.ok) { toast({ title: "Page deleted" }); load(); }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Pages</h1>
          <p className="page-subtitle">Manage website pages and content.</p>
        </div>
        <Button onClick={openCreate}><Plus className="w-4 h-4" /> New Page</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <Loader2 className="w-6 h-6 animate-spin text-brand-secondary" />
            </div>
          ) : pages.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>No pages yet. Create your first page.</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {pages.map((page) => (
                <div key={page.id} className="flex items-center gap-4 px-6 py-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-brand-primary truncate">{page.title}</p>
                      <Badge variant={page.published ? "success" : "outline"}>
                        {page.published ? "Published" : "Draft"}
                      </Badge>
                      {page.showInNav && <Badge variant="secondary">In Nav</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">/{page.slug} · Updated {formatDate(page.updatedAt)}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a href={`/${page.slug}`} target="_blank" rel="noopener noreferrer">
                      <Button variant="ghost" size="icon" title="View page">
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </a>
                    <Button variant="ghost" size="icon" onClick={() => togglePublish(page)} title={page.published ? "Unpublish" : "Publish"}>
                      {page.published ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => openEdit(page)}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => deletePage(page)} className="text-destructive hover:text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Page" : "New Page"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="pageTitle">Title *</Label>
              <Input id="pageTitle" required value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            </div>
            {!editing && (
              <div className="space-y-1.5">
                <Label htmlFor="pageSlug">Slug *</Label>
                <Input id="pageSlug" required placeholder="e.g. about-us" value={form.slug}
                  onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value.toLowerCase().replace(/\s+/g, "-") }))} />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="metaTitle">SEO Title</Label>
              <Input id="metaTitle" placeholder="Override page title for SEO" value={form.metaTitle}
                onChange={(e) => setForm((f) => ({ ...f, metaTitle: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="metaDesc">SEO Description</Label>
              <Input id="metaDesc" placeholder="Meta description (150-160 chars)" value={form.metaDesc}
                onChange={(e) => setForm((f) => ({ ...f, metaDesc: e.target.value }))} />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Switch id="published" checked={form.published}
                  onCheckedChange={(v) => setForm((f) => ({ ...f, published: v }))} />
                <Label htmlFor="published">Published</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch id="showInNav" checked={form.showInNav}
                  onCheckedChange={(v) => setForm((f) => ({ ...f, showInNav: v }))} />
                <Label htmlFor="showInNav">Show in Nav</Label>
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

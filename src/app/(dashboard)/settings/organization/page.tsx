"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Building2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Org = {
  id: string; name: string; slug: string; domain?: string | null; logo?: string | null;
  phone?: string | null; email?: string | null; plan: string; active: boolean;
  _count: { users: number };
};

export default function OrganizationPage() {
  const { toast } = useToast();
  const [org, setOrg] = useState<Org | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", logo: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/organizations")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setOrg(d.data);
          setForm({
            name: d.data.name ?? "",
            email: d.data.email ?? "",
            phone: d.data.phone ?? "",
            logo: d.data.logo ?? "",
          });
        }
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/organizations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      setOrg((o) => o ? { ...o, ...data.data } : o);
      toast({ title: "Organization updated" });
    } else {
      toast({ title: "Error", description: data.error, variant: "destructive" });
    }
  }

  if (!org) {
    return <div className="flex items-center justify-center h-40"><Loader2 className="w-6 h-6 animate-spin text-brand-secondary" /></div>;
  }

  return (
    <div className="max-w-2xl space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2"><Building2 className="w-5 h-5" /> Organization</CardTitle>
              <CardDescription>Manage your organization details.</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={org.active ? "success" : "destructive"}>{org.active ? "Active" : "Inactive"}</Badge>
              <Badge variant="secondary">{org.plan}</Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
            <div><span className="text-muted-foreground">Slug:</span> <code className="bg-gray-100 px-1 rounded">{org.slug}</code></div>
            <div><span className="text-muted-foreground">Members:</span> <strong>{org._count.users}</strong></div>
            {org.domain && <div><span className="text-muted-foreground">Domain:</span> {org.domain}</div>}
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="orgName">Organization name</Label>
              <Input id="orgName" required value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="orgEmail">Contact email</Label>
                <Input id="orgEmail" type="email" value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="orgPhone">Phone</Label>
                <Input id="orgPhone" value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="orgLogo">Logo URL</Label>
              <Input id="orgLogo" type="url" placeholder="https://..." value={form.logo}
                onChange={(e) => setForm((f) => ({ ...f, logo: e.target.value }))} />
            </div>
            <div className="flex justify-end pt-2">
              <Button type="submit" disabled={loading}>
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : "Save changes"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

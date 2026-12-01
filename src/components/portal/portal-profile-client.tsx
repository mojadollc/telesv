"use client";

import { useState } from "react";
import { UserRole } from "@prisma/client";
import { isPortalAdmin } from "@/modules/portal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building2, Save } from "lucide-react";

interface Org {
  id: string;
  name: string;
  slug: string;
  email: string | null;
  phone: string | null;
  logo: string | null;
  portalType: string | null;
  plan: string;
  createdAt: string;
}

export function PortalProfileClient({ org, role }: { org: Org; role: UserRole }) {
  const [form, setForm] = useState({ name: org.name, email: org.email ?? "", phone: org.phone ?? "" });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const canEdit = isPortalAdmin(role);

  async function save() {
    setSaving(true); setError(""); setSaved(false);
    const res = await fetch(`/api/portal/orgs/${org.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) { setError("Failed to save."); setSaving(false); return; }
    setSaved(true);
    setSaving(false);
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="page-title">Organisation Profile</h1>
        <p className="page-subtitle">Your organisation details and account information.</p>
      </div>

      {saved && <div className="mb-4 bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg px-4 py-3">Changes saved.</div>}
      {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-border shadow-sm p-6">
            <h2 className="font-semibold text-brand-primary mb-5 flex items-center gap-2">
              <Building2 className="w-4 h-4" /> Organisation Details
            </h2>
            <div className="space-y-4">
              <div>
                <Label>Organisation Name</Label>
                <Input className="mt-1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} disabled={!canEdit} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Email</Label>
                  <Input className="mt-1" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} disabled={!canEdit} />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input className="mt-1" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} disabled={!canEdit} />
                </div>
              </div>
              {canEdit && (
                <Button onClick={save} disabled={saving}>
                  <Save className="w-4 h-4 mr-1.5" />{saving ? "Saving…" : "Save Changes"}
                </Button>
              )}
            </div>
          </div>
        </div>

        <div>
          <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
            <h2 className="font-semibold text-brand-primary mb-4">Account Info</h2>
            <div className="space-y-3 text-sm">
              <Row label="Portal ID" value={org.slug} />
              <Row label="Type" value={org.portalType ?? "—"} />
              <Row label="Plan" value={org.plan} />
              <Row label="Member Since" value={new Date(org.createdAt).toLocaleDateString("en-AU", { dateStyle: "medium" })} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b border-border pb-2 last:border-0 last:pb-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-brand-primary">{value}</span>
    </div>
  );
}

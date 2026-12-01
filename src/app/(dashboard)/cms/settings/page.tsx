"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Save } from "lucide-react";

type SocialSettings = { linkedin?: string; facebook?: string; twitter?: string; instagram?: string };
type ContactSettings = { email?: string; phone?: string; address?: string };

export default function SiteSettingsPage() {
  const { toast } = useToast();
  const [social, setSocial] = useState<SocialSettings>({});
  const [contact, setContact] = useState<ContactSettings>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/cms/settings?key=social").then((r) => r.json()),
      fetch("/api/cms/settings?key=contact_info").then((r) => r.json()),
    ]).then(([s, c]) => {
      if (s.success && s.data) setSocial(s.data);
      if (c.success && c.data) setContact(c.data);
      setLoading(false);
    });
  }, []);

  async function saveSetting(key: string, value: any, label: string) {
    setSaving(key);
    const res = await fetch("/api/cms/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value }),
    });
    setSaving(null);
    if (res.ok) { toast({ title: `${label} saved` }); }
    else { toast({ title: "Error saving settings", variant: "destructive" }); }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-40"><Loader2 className="w-6 h-6 animate-spin text-brand-secondary" /></div>;
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="page-header">
        <h1 className="page-title">Site Settings</h1>
        <p className="page-subtitle">Configure SEO, social media, and contact information.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Social Media Links</CardTitle>
          <CardDescription>These appear in the website footer.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { key: "linkedin" as const, label: "LinkedIn", placeholder: "https://linkedin.com/company/..." },
            { key: "facebook" as const, label: "Facebook", placeholder: "https://facebook.com/..." },
            { key: "twitter" as const, label: "Twitter / X", placeholder: "https://twitter.com/..." },
            { key: "instagram" as const, label: "Instagram", placeholder: "https://instagram.com/..." },
          ].map((field) => (
            <div key={field.key} className="space-y-1.5">
              <Label>{field.label}</Label>
              <Input type="url" placeholder={field.placeholder}
                value={social[field.key] ?? ""}
                onChange={(e) => setSocial((s) => ({ ...s, [field.key]: e.target.value }))} />
            </div>
          ))}
          <div className="flex justify-end pt-2">
            <Button onClick={() => saveSetting("social", social, "Social links")} disabled={saving === "social"}>
              {saving === "social" ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Save Social Links</>}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contact Information</CardTitle>
          <CardDescription>Displayed in the footer and contact page.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>Email Address</Label>
            <Input type="email" value={contact.email ?? ""}
              onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))} />
          </div>
          <div className="space-y-1.5">
            <Label>Phone Number</Label>
            <Input value={contact.phone ?? ""}
              onChange={(e) => setContact((c) => ({ ...c, phone: e.target.value }))} />
          </div>
          <div className="space-y-1.5">
            <Label>Address</Label>
            <Input value={contact.address ?? ""}
              onChange={(e) => setContact((c) => ({ ...c, address: e.target.value }))} />
          </div>
          <div className="flex justify-end pt-2">
            <Button onClick={() => saveSetting("contact_info", contact, "Contact info")} disabled={saving === "contact_info"}>
              {saving === "contact_info" ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Save Contact Info</>}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

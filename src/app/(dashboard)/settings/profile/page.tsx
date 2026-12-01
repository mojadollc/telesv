"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Profile = {
  id: string; name: string; email: string; role: string; avatar?: string | null;
  phone?: string | null; title?: string | null; department?: string | null;
  emailVerified?: string | null; lastLogin?: string | null;
};

export default function ProfilePage() {
  const { data: session, update } = useSession();
  const { toast } = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", title: "", department: "" });
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    fetch("/api/users/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setProfile(d.data);
          setForm({
            name: d.data.name ?? "",
            phone: d.data.phone ?? "",
            title: d.data.title ?? "",
            department: d.data.department ?? "",
          });
        }
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/users/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      setProfile((p) => p ? { ...p, ...data.data } : p);
      await update({ name: data.data.name });
      toast({ title: "Profile updated", description: "Your changes have been saved." });
    } else {
      toast({ title: "Error", description: data.error, variant: "destructive" });
    }
  }

  async function resendVerification() {
    setResending(true);
    const res = await fetch("/api/auth/resend-verification", { method: "POST" });
    const data = await res.json();
    setResending(false);
    toast({
      title: res.ok ? "Email sent" : "Error",
      description: data.data?.message ?? data.error,
      variant: res.ok ? "default" : "destructive",
    });
  }

  if (!profile) {
    return <div className="flex items-center justify-center h-40"><Loader2 className="w-6 h-6 animate-spin text-brand-secondary" /></div>;
  }

  return (
    <div className="max-w-2xl space-y-6">
      {/* Email verification banner */}
      {!profile.emailVerified && (
        <div className="flex items-center gap-3 rounded-lg bg-amber-50 border border-amber-200 px-4 py-3">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <p className="text-sm text-amber-700 flex-1">Your email is not verified.</p>
          <Button size="sm" variant="outline" onClick={resendVerification} disabled={resending}>
            {resending ? <Loader2 className="w-3 h-3 animate-spin" /> : "Resend"}
          </Button>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Update your personal information.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <Avatar className="w-16 h-16">
              <AvatarImage src={profile.avatar ?? undefined} />
              <AvatarFallback className="bg-brand-secondary text-white text-lg">
                {getInitials(profile.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-foreground">{profile.name}</p>
              <p className="text-sm text-muted-foreground">{profile.email}</p>
              <Badge className="mt-1">{profile.role.replace(/_/g, " ")}</Badge>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="+1 (555) 000-0000" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="title">Job title</Label>
                <Input id="title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g. Sales Manager" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Input id="department" value={form.department} onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))} placeholder="e.g. Operations" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Email address</Label>
              <Input value={profile.email} disabled className="bg-gray-50" />
              <p className="text-xs text-muted-foreground">Contact your administrator to change your email.</p>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {profile.emailVerified
                  ? <><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Email verified</>
                  : <><AlertCircle className="w-3.5 h-3.5 text-amber-500" /> Email not verified</>}
              </div>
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

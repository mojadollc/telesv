"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, Loader2 } from "lucide-react";

const SERVICES = [
  "BPO / Customer Support",
  "Technical Support",
  "Sales & Lead Generation",
  "Back Office Processing",
  "Solar Energy Solutions",
  "Talent Recruitment",
  "Other",
];

interface ContactFormProps {
  compact?: boolean;
}

export function ContactForm({ compact = false }: ContactFormProps) {
  const [form, setForm] = useState({
    name: "", email: "", company: "", phone: "", service: "", subject: "", message: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) { setSuccess(true); }
    else { setError(data.error ?? "Something went wrong. Please try again."); }
  }

  if (success) {
    return (
      <div className="text-center py-10 space-y-3">
        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8 text-emerald-600" />
        </div>
        <h3 className="text-xl font-bold text-brand-primary">Message received!</h3>
        <p className="text-muted-foreground text-sm">Our team will get back to you within 24 hours.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className={compact ? "space-y-4" : "grid sm:grid-cols-2 gap-4"}>
        <div className="space-y-1.5">
          <Label htmlFor="cf-name">Full name *</Label>
          <Input id="cf-name" placeholder="Your name" required value={form.name} onChange={set("name")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cf-email">Email address *</Label>
          <Input id="cf-email" type="email" placeholder="you@company.com" required value={form.email} onChange={set("email")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cf-company">Company</Label>
          <Input id="cf-company" placeholder="Your company" value={form.company} onChange={set("company")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cf-phone">Phone</Label>
          <Input id="cf-phone" type="tel" placeholder="+1 (555) 000-0000" value={form.phone} onChange={set("phone")} />
        </div>
      </div>

      {!compact && (
        <div className="space-y-1.5">
          <Label htmlFor="cf-service">Service of interest</Label>
          <select
            id="cf-service"
            value={form.service}
            onChange={set("service")}
            className="flex h-10 w-full rounded-lg border border-input bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary"
          >
            <option value="">Select a service...</option>
            {SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="cf-subject">Subject</Label>
        <Input id="cf-subject" placeholder="How can we help?" value={form.subject} onChange={set("subject")} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="cf-message">Message *</Label>
        <Textarea
          id="cf-message" placeholder="Tell us about your needs..." required rows={compact ? 4 : 5}
          value={form.message} onChange={set("message")}
        />
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">{error}</div>
      )}

      <Button type="submit" className="w-full" size="lg" disabled={loading}>
        {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending...</> : "Send Message"}
      </Button>
    </form>
  );
}

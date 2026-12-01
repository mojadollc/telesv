"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { INDUSTRIES, TEAM_SIZES } from "@/modules/services";
import { Loader2, CheckCircle2 } from "lucide-react";

interface Props {
  serviceId?: string;
  serviceName?: string;
  onClose?: () => void;
}

export function ServiceInquiryForm({ serviceId, serviceName, onClose }: Props) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    companyName: "", contactPerson: "", email: "", phone: "",
    industry: "", serviceRequested: serviceName ?? "", teamSize: "",
    requirements: "", preferredStart: "", notes: "",
  });

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/services/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, serviceId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Submission failed");
      setSubmitted(true);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center gap-4">
        <CheckCircle2 className="w-14 h-14 text-green-500" />
        <h3 className="text-xl font-bold text-brand-primary">Inquiry Submitted!</h3>
        <p className="text-muted-foreground max-w-sm">
          Thank you! Our team will review your inquiry and contact you within 1 business day.
        </p>
        {onClose && (
          <Button onClick={onClose} variant="outline">Close</Button>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="companyName">Company Name *</Label>
          <Input id="companyName" value={form.companyName} onChange={(e) => set("companyName", e.target.value)} required placeholder="Acme Corp" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contactPerson">Contact Person *</Label>
          <Input id="contactPerson" value={form.contactPerson} onChange={(e) => set("contactPerson", e.target.value)} required placeholder="Jane Smith" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email Address *</Label>
          <Input id="email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} required placeholder="jane@company.com" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone Number *</Label>
          <Input id="phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} required placeholder="+1 555 000 0000" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="industry">Industry *</Label>
          <select
            id="industry"
            value={form.industry}
            onChange={(e) => set("industry", e.target.value)}
            required
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">Select industry</option>
            {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="teamSize">Estimated Team Size</Label>
          <select
            id="teamSize"
            value={form.teamSize}
            onChange={(e) => set("teamSize", e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">Select size</option>
            {TEAM_SIZES.map((s) => <option key={s} value={s}>{s} agents</option>)}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="serviceRequested">Service Requested *</Label>
        <Input id="serviceRequested" value={form.serviceRequested} onChange={(e) => set("serviceRequested", e.target.value)} required placeholder="e.g. Inbound Customer Support" />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="requirements">Requirements *</Label>
        <Textarea id="requirements" value={form.requirements} onChange={(e) => set("requirements", e.target.value)} required rows={4} placeholder="Describe your requirements, volume, hours of operation, languages needed..." />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="preferredStart">Preferred Start Date</Label>
          <Input id="preferredStart" type="date" value={form.preferredStart} onChange={(e) => set("preferredStart", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="notes">Additional Notes</Label>
          <Input id="notes" value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Any other details..." />
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Submitting...</> : "Submit Inquiry"}
      </Button>
    </form>
  );
}

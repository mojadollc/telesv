"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle } from "lucide-react";

export function EventRegistrationForm({ eventId, eventTitle }: { eventId: string; eventTitle: string }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", jobTitle: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ ticketCode: string; isWaitlisted: boolean } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/events/${eventId}/registrations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Registration failed");
      setResult({ ticketCode: data.registration.ticketCode, isWaitlisted: data.isWaitlisted });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (result) {
    return (
      <div className="text-center py-4">
        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <CheckCircle className="w-6 h-6 text-green-600" />
        </div>
        <p className="font-semibold text-brand-primary mb-1">
          {result.isWaitlisted ? "Added to Waitlist!" : "Registration Confirmed!"}
        </p>
        <p className="text-sm text-muted-foreground mb-3">
          {result.isWaitlisted
            ? "You're on the waitlist. We'll notify you if a spot opens."
            : "Check your email for your QR ticket."}
        </p>
        <div className="bg-brand-bg rounded-lg p-3">
          <p className="text-xs text-muted-foreground mb-1">Ticket Code</p>
          <p className="font-mono text-sm font-semibold text-brand-primary">{result.ticketCode}</p>
        </div>
        <a href={`/events/ticket/${result.ticketCode}`} className="block mt-3">
          <Button variant="outline" size="sm" className="w-full">View My Ticket</Button>
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <Label>Full Name *</Label>
        <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
      </div>
      <div>
        <Label>Email *</Label>
        <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
      </div>
      <div>
        <Label>Phone</Label>
        <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      </div>
      <div>
        <Label>Company</Label>
        <Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
      </div>
      <div>
        <Label>Job Title</Label>
        <Input value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} />
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Registering..." : "Register Now"}
      </Button>
      <p className="text-xs text-muted-foreground text-center">
        A QR ticket will be sent to your email.
      </p>
    </form>
  );
}

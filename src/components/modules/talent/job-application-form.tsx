"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle, Lock } from "lucide-react";

type Step = "personal" | "professional" | "application" | "done";

export function JobApplicationForm({ jobId, jobTitle }: { jobId: string; jobTitle: string }) {
  const [step, setStep] = useState<Step>("personal");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ refNumber: string; accessToken: string } | null>(null);

  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", phone: "", location: "",
    currentTitle: "", currentCompany: "", experienceYears: "",
    skills: "", languages: "", linkedinUrl: "", portfolioUrl: "",
    summary: "", coverLetter: "", resumeUrl: "", resumeName: "",
    consentGiven: false,
  });

  function f(field: string, value: string | boolean) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.consentGiven) {
      setError("You must consent to data processing to submit your application.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/talent/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId,
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone || undefined,
          location: form.location || undefined,
          currentTitle: form.currentTitle || undefined,
          currentCompany: form.currentCompany || undefined,
          experienceYears: form.experienceYears ? Number(form.experienceYears) : undefined,
          skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
          languages: form.languages.split(",").map((s) => s.trim()).filter(Boolean),
          education: [],
          linkedinUrl: form.linkedinUrl || undefined,
          portfolioUrl: form.portfolioUrl || undefined,
          summary: form.summary || undefined,
          coverLetter: form.coverLetter || undefined,
          resumeUrl: form.resumeUrl || undefined,
          resumeName: form.resumeName || undefined,
          consentGiven: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Submission failed");
      setResult({ refNumber: data.application.refNumber, accessToken: data.candidate.accessToken });
      setStep("done");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (step === "done" && result) {
    return (
      <div className="text-center py-4">
        <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-7 h-7 text-green-600" />
        </div>
        <p className="font-bold text-brand-primary text-lg mb-1">Application Submitted!</p>
        <p className="text-sm text-muted-foreground mb-4">
          Thank you for applying for <strong>{jobTitle}</strong>. We'll review your application and be in touch.
        </p>
        <div className="bg-brand-bg rounded-xl p-4 mb-4">
          <p className="text-xs text-muted-foreground mb-1">Application Reference</p>
          <p className="font-mono font-semibold text-brand-primary">{result.refNumber}</p>
        </div>
        <a href={`/8star-talent/application/${result.accessToken}`}>
          <Button variant="outline" size="sm" className="w-full">Track My Application</Button>
        </a>
        <p className="text-xs text-muted-foreground mt-3">A confirmation email has been sent to your inbox.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-brand-primary">Apply for this Role</h3>
        <div className="flex gap-1">
          {(["personal", "professional", "application"] as Step[]).map((s, i) => (
            <div key={s} className={`w-2 h-2 rounded-full ${step === s ? "bg-brand-secondary" : i < ["personal","professional","application"].indexOf(step) ? "bg-brand-secondary/40" : "bg-border"}`} />
          ))}
        </div>
      </div>

      {step === "personal" && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>First Name *</Label><Input value={form.firstName} onChange={(e) => f("firstName", e.target.value)} required /></div>
            <div><Label>Last Name *</Label><Input value={form.lastName} onChange={(e) => f("lastName", e.target.value)} required /></div>
          </div>
          <div><Label>Email *</Label><Input type="email" value={form.email} onChange={(e) => f("email", e.target.value)} required /></div>
          <div><Label>Phone</Label><Input value={form.phone} onChange={(e) => f("phone", e.target.value)} /></div>
          <div><Label>Location</Label><Input value={form.location} onChange={(e) => f("location", e.target.value)} placeholder="City, Country" /></div>
          <Button type="button" className="w-full" onClick={() => setStep("professional")} disabled={!form.firstName || !form.lastName || !form.email}>
            Next: Professional Details
          </Button>
        </>
      )}

      {step === "professional" && (
        <>
          <div><Label>Current Job Title</Label><Input value={form.currentTitle} onChange={(e) => f("currentTitle", e.target.value)} /></div>
          <div><Label>Current Company</Label><Input value={form.currentCompany} onChange={(e) => f("currentCompany", e.target.value)} /></div>
          <div><Label>Years of Experience</Label><Input type="number" min="0" max="50" value={form.experienceYears} onChange={(e) => f("experienceYears", e.target.value)} /></div>
          <div><Label>Skills (comma-separated)</Label><Input value={form.skills} onChange={(e) => f("skills", e.target.value)} placeholder="e.g. CRM, Salesforce, Communication" /></div>
          <div><Label>Languages (comma-separated)</Label><Input value={form.languages} onChange={(e) => f("languages", e.target.value)} placeholder="e.g. English, Filipino" /></div>
          <div><Label>LinkedIn URL</Label><Input value={form.linkedinUrl} onChange={(e) => f("linkedinUrl", e.target.value)} placeholder="https://linkedin.com/in/..." /></div>
          <div><Label>Resume URL</Label><Input value={form.resumeUrl} onChange={(e) => f("resumeUrl", e.target.value)} placeholder="Link to your CV/resume" /></div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => setStep("personal")}>Back</Button>
            <Button type="button" className="flex-1" onClick={() => setStep("application")}>Next: Application</Button>
          </div>
        </>
      )}

      {step === "application" && (
        <>
          <div>
            <Label>Professional Summary</Label>
            <Textarea value={form.summary} onChange={(e) => f("summary", e.target.value)} rows={3} placeholder="Brief overview of your background..." />
          </div>
          <div>
            <Label>Cover Letter</Label>
            <Textarea value={form.coverLetter} onChange={(e) => f("coverLetter", e.target.value)} rows={4} placeholder="Why are you a great fit for this role?" />
          </div>

          {/* Consent notice */}
          <div className="bg-brand-bg rounded-xl p-4 border border-border">
            <div className="flex items-start gap-2 mb-3">
              <Lock className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                <strong className="text-brand-primary">Privacy Notice:</strong> Your personal information and CV will be stored securely and used solely for recruitment purposes by TELECENTRIX. Your data will not be shared with third parties without your consent. You may request deletion of your data at any time by contacting us.
              </p>
            </div>
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.consentGiven}
                onChange={(e) => f("consentGiven", e.target.checked)}
                className="mt-0.5 rounded"
                required
              />
              <span className="text-xs text-brand-primary font-medium">
                I consent to TELECENTRIX processing my personal data for recruitment purposes. *
              </span>
            </label>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => setStep("professional")}>Back</Button>
            <Button type="submit" className="flex-1" disabled={loading || !form.consentGiven}>
              {loading ? "Submitting..." : "Submit Application"}
            </Button>
          </div>
        </>
      )}
    </form>
  );
}

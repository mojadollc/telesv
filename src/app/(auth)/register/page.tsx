"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Loader2, CheckCircle2, XCircle } from "lucide-react";

function PasswordRule({ met, label }: { met: boolean; label: string }) {
  return (
    <span className={`flex items-center gap-1 text-xs ${met ? "text-emerald-600" : "text-muted-foreground"}`}>
      {met ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
      {label}
    </span>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const inviteToken = searchParams.get("token");

  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [inviteData, setInviteData] = useState<{ email: string; role: string; organization: { name: string } } | null>(null);

  useEffect(() => {
    if (!inviteToken) return;
    fetch(`/api/invitations/accept?token=${inviteToken}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setInviteData(d.data);
          setForm((f) => ({ ...f, email: d.data.email }));
        }
      })
      .catch(() => {});
  }, [inviteToken]);

  const pw = form.password;
  const rules = {
    length: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    number: /[0-9]/.test(pw),
    special: /[^A-Za-z0-9]/.test(pw),
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: form.name, email: form.email, password: form.password, inviteToken }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error ?? "Registration failed. Please try again.");
      setLoading(false);
      return;
    }

    // Auto sign-in after registration
    const result = await signIn("credentials", {
      email: form.email,
      password: form.password,
      redirect: false,
    });

    if (result?.ok) {
      router.push("/dashboard");
    } else {
      setSuccess(true);
    }
  }

  if (success) {
    return (
      <div className="text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8 text-emerald-600" />
        </div>
        <h2 className="text-xl font-bold text-brand-primary">Account created!</h2>
        <p className="text-muted-foreground text-sm">Check your email to verify your account, then sign in.</p>
        <Link href="/login">
          <Button className="w-full mt-2">Go to Sign In</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-brand-primary">
          {inviteData ? `Join ${inviteData.organization.name}` : "Create your account"}
        </h1>
        <p className="text-muted-foreground mt-1">
          {inviteData
            ? `You've been invited as ${inviteData.role.replace(/_/g, " ")}`
            : "Get started with TELECENTRIX"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input
            id="name" placeholder="Your full name" required autoComplete="name"
            value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email" type="email" placeholder="you@company.com" required autoComplete="email"
            value={form.email} readOnly={!!inviteData}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className={inviteData ? "bg-gray-50" : ""}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password" type={showPassword ? "text" : "password"} placeholder="••••••••"
              required autoComplete="new-password" className="pr-10"
              value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {form.password && (
            <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1">
              <PasswordRule met={rules.length} label="8+ characters" />
              <PasswordRule met={rules.upper} label="Uppercase" />
              <PasswordRule met={rules.number} label="Number" />
              <PasswordRule met={rules.special} label="Special character" />
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <Input
            id="confirmPassword" type="password" placeholder="••••••••"
            required autoComplete="new-password"
            value={form.confirmPassword} onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
          />
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">{error}</div>
        )}

        <Button type="submit" className="w-full" size="lg" disabled={loading || !Object.values(rules).every(Boolean)}>
          {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating account...</> : "Create account"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground mt-6">
        Already have an account?{" "}
        <Link href="/login" className="text-brand-secondary font-medium hover:underline">Sign in</Link>
      </p>
    </div>
  );
}

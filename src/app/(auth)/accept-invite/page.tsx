"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";

function AcceptInviteContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "valid" | "invalid">("loading");
  const [invite, setInvite] = useState<{ email: string; role: string; organization: { name: string } } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) { setStatus("invalid"); setError("Missing invitation token."); return; }
    fetch(`/api/invitations/accept?token=${token}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) { setInvite(d.data); setStatus("valid"); }
        else { setStatus("invalid"); setError(d.error ?? "Invalid invitation."); }
      })
      .catch(() => { setStatus("invalid"); setError("Something went wrong."); });
  }, [token]);

  if (status === "loading") {
    return (
      <div className="text-center">
        <Loader2 className="w-12 h-12 animate-spin text-brand-secondary mx-auto" />
        <p className="text-muted-foreground mt-4">Loading invitation...</p>
      </div>
    );
  }

  if (status === "invalid") {
    return (
      <div className="text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto">
          <XCircle className="w-8 h-8 text-red-600" />
        </div>
        <h2 className="text-xl font-bold text-brand-primary">Invalid Invitation</h2>
        <p className="text-muted-foreground text-sm">{error}</p>
        <Link href="/login"><Button variant="outline" className="w-full">Back to Sign In</Button></Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 rounded-full bg-brand-secondary/10 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8 text-brand-secondary" />
        </div>
        <h1 className="text-2xl font-bold text-brand-primary">You&apos;re invited!</h1>
        <p className="text-muted-foreground mt-2">
          Join <strong>{invite?.organization.name}</strong> as{" "}
          <strong>{invite?.role.replace(/_/g, " ")}</strong>
        </p>
      </div>
      <div className="rounded-lg bg-brand-bg border border-border p-4 text-sm space-y-1">
        <p><span className="text-muted-foreground">Email:</span> <strong>{invite?.email}</strong></p>
        <p><span className="text-muted-foreground">Organization:</span> <strong>{invite?.organization.name}</strong></p>
        <p><span className="text-muted-foreground">Role:</span> <strong>{invite?.role.replace(/_/g, " ")}</strong></p>
      </div>
      <div className="space-y-3">
        <Button className="w-full" size="lg" onClick={() => router.push(`/register?token=${token}`)}>
          Create account &amp; accept
        </Button>
        <Button variant="outline" className="w-full"
          onClick={() => router.push(`/login?callbackUrl=/accept-invite?token=${token}`)}>
          Sign in with existing account
        </Button>
      </div>
    </div>
  );
}

export default function AcceptInvitePage() {
  return <Suspense><AcceptInviteContent /></Suspense>;
}

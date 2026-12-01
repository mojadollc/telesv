"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) { setStatus("error"); setMessage("Missing verification token."); return; }
    fetch(`/api/auth/verify-email?token=${token}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) { setStatus("success"); setMessage(d.data.message); }
        else { setStatus("error"); setMessage(d.error ?? "Verification failed."); }
      })
      .catch(() => { setStatus("error"); setMessage("Something went wrong."); });
  }, [token]);

  return (
    <div className="text-center space-y-4 animate-fade-in">
      {status === "loading" && (
        <>
          <Loader2 className="w-12 h-12 animate-spin text-brand-secondary mx-auto" />
          <p className="text-muted-foreground">Verifying your email...</p>
        </>
      )}
      {status === "success" && (
        <>
          <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8 text-emerald-600" />
          </div>
          <h2 className="text-xl font-bold text-brand-primary">Email verified!</h2>
          <p className="text-muted-foreground text-sm">{message}</p>
          <Link href="/login"><Button className="w-full mt-2">Sign In</Button></Link>
        </>
      )}
      {status === "error" && (
        <>
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto">
            <XCircle className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-xl font-bold text-brand-primary">Verification failed</h2>
          <p className="text-muted-foreground text-sm">{message}</p>
          <Link href="/login"><Button variant="outline" className="w-full mt-2">Back to Sign In</Button></Link>
        </>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return <Suspense><VerifyEmailContent /></Suspense>;
}

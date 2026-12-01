"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export function SupportReplyForm({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    if (!body.trim()) { setError("Reply cannot be empty."); return; }
    setLoading(true); setError("");
    const res = await fetch(`/api/portal/support/${requestId}/replies`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body }),
    });
    if (!res.ok) { setError("Failed to send reply."); setLoading(false); return; }
    setBody("");
    router.refresh();
    setLoading(false);
  }

  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
      <Label className="mb-2 block font-semibold text-brand-primary">Add a Reply</Label>
      {error && <p className="text-sm text-red-500 mb-2">{error}</p>}
      <Textarea rows={4} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Type your reply…" className="mb-3" />
      <Button onClick={submit} disabled={loading}>{loading ? "Sending…" : "Send Reply"}</Button>
    </div>
  );
}

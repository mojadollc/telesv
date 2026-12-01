"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle, XCircle, QrCode, AlertTriangle } from "lucide-react";

type CheckinResult = {
  success: boolean;
  registration?: { name: string; email: string; company: string | null; ticketCode: string; checkedInAt: string };
  error?: string;
  code?: string;
};

export function EventCheckinPanel({ eventId }: { eventId: string }) {
  const [qrInput, setQrInput] = useState("");
  const [allowReEntry, setAllowReEntry] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CheckinResult | null>(null);

  async function handleCheckin(e: React.FormEvent) {
    e.preventDefault();
    if (!qrInput.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(`/api/events/${eventId}/checkin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qrPayload: qrInput.trim(), allowReEntry }),
      });
      const data = await res.json();
      if (res.ok) {
        setResult({ success: true, registration: data.registration });
        setQrInput("");
      } else {
        setResult({ success: false, error: data.error, code: data.code });
      }
    } catch {
      setResult({ success: false, error: "Network error" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card max-w-lg">
      <div className="flex items-center gap-2 mb-5">
        <QrCode className="w-5 h-5 text-brand-secondary" />
        <h3 className="font-semibold text-brand-primary">QR Code Check-in</h3>
      </div>

      <form onSubmit={handleCheckin} className="space-y-4">
        <div>
          <Label>QR Payload / Ticket Code</Label>
          <Input
            value={qrInput}
            onChange={(e) => setQrInput(e.target.value)}
            placeholder="Scan QR or paste ticket payload..."
            autoFocus
          />
          <p className="text-xs text-muted-foreground mt-1">
            Scan the attendee's QR code or paste the ticket payload manually.
          </p>
        </div>

        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={allowReEntry}
            onChange={(e) => setAllowReEntry(e.target.checked)}
            className="rounded"
          />
          Allow re-entry (override already checked-in)
        </label>

        <Button type="submit" disabled={loading || !qrInput.trim()} className="w-full">
          {loading ? "Checking in..." : "Check In Attendee"}
        </Button>
      </form>

      {result && (
        <div className={`mt-5 p-4 rounded-xl border ${result.success ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}>
          {result.success && result.registration ? (
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-green-800">Check-in Successful</p>
                <p className="text-sm text-green-700 mt-1">{result.registration.name}</p>
                <p className="text-xs text-green-600">{result.registration.email}</p>
                {result.registration.company && (
                  <p className="text-xs text-green-600">{result.registration.company}</p>
                )}
                <p className="text-xs text-green-500 mt-1 font-mono">{result.registration.ticketCode}</p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3">
              {result.code === "ALREADY_CHECKED_IN" ? (
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-semibold text-red-800">
                  {result.code === "ALREADY_CHECKED_IN" ? "Already Checked In" : "Check-in Failed"}
                </p>
                <p className="text-sm text-red-700 mt-1">{result.error}</p>
                {result.code === "ALREADY_CHECKED_IN" && (
                  <p className="text-xs text-red-600 mt-1">Enable "Allow re-entry" to override.</p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

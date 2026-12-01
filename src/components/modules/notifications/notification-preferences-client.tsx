"use client";

import { useEffect, useState } from "react";
import { NOTIFICATION_CATEGORIES, NOTIFICATION_EVENTS, type NotificationEventType } from "@/lib/notifications/events";
import { useToast } from "@/hooks/use-toast";

interface Pref {
  eventType: string;
  inApp: boolean;
  email: boolean;
  push: boolean;
}

export function NotificationPreferencesClient() {
  const [prefs, setPrefs] = useState<Pref[]>([]);
  const [saving, setSaving] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetch("/api/notifications/preferences")
      .then((r) => r.json())
      .then((r) => r.success && setPrefs(r.data.preferences));
  }, []);

  const toggle = async (eventType: string, channel: "inApp" | "email" | "push") => {
    const current = prefs.find((p) => p.eventType === eventType);
    if (!current) return;

    const updated = { ...current, [channel]: !current[channel] };
    setPrefs((prev) => prev.map((p) => p.eventType === eventType ? updated : p));
    setSaving(eventType);

    const res = await fetch("/api/notifications/preferences", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated),
    });

    setSaving(null);
    if (!res.ok) {
      setPrefs((prev) => prev.map((p) => p.eventType === eventType ? current : p));
      toast({ title: "Failed to save preference", variant: "destructive" });
    }
  };

  const prefMap = Object.fromEntries(prefs.map((p) => [p.eventType, p]));

  return (
    <div className="space-y-8">
      {NOTIFICATION_CATEGORIES.map((category) => {
        const events = (Object.entries(NOTIFICATION_EVENTS) as [NotificationEventType, { label: string; category: string }][])
          .filter(([, meta]) => meta.category === category);

        return (
          <div key={category} className="card p-5">
            <h3 className="text-sm font-semibold text-brand-primary mb-4">{category.replace(/_/g, " ")}</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 font-medium">Event</th>
                    <th className="pb-2 font-medium text-center w-20">In-App</th>
                    <th className="pb-2 font-medium text-center w-20">Email</th>
                    <th className="pb-2 font-medium text-center w-20">Push</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map(([eventType, meta]) => {
                    const pref = prefMap[eventType];
                    const isSaving = saving === eventType;
                    return (
                      <tr key={eventType} className="border-b last:border-0">
                        <td className="py-3 text-foreground">{meta.label}</td>
                        {(["inApp", "email", "push"] as const).map((ch) => (
                          <td key={ch} className="py-3 text-center">
                            <button
                              onClick={() => toggle(eventType, ch)}
                              disabled={isSaving || !pref}
                              className={`w-10 h-5 rounded-full transition-colors relative ${
                                pref?.[ch] ? "bg-brand-secondary" : "bg-gray-200"
                              } disabled:opacity-50`}
                              aria-label={`${ch} for ${meta.label}`}
                            >
                              <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                                pref?.[ch] ? "translate-x-5" : "translate-x-0.5"
                              }`} />
                            </button>
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}

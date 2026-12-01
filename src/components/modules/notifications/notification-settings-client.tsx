"use client";

import { useEffect, useState } from "react";
import { NOTIFICATION_CATEGORIES } from "@/lib/notifications/events";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

interface Setting {
  eventType: string;
  label: string;
  category: string;
  enabled: boolean;
}

export function NotificationSettingsClient() {
  const [settings, setSettings] = useState<Setting[]>([]);
  const [saving, setSaving] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetch("/api/notifications/settings")
      .then((r) => r.json())
      .then((r) => r.success && setSettings(r.data.settings));
  }, []);

  const toggle = async (eventType: string) => {
    const current = settings.find((s) => s.eventType === eventType);
    if (!current) return;

    const newEnabled = !current.enabled;
    setSettings((prev) => prev.map((s) => s.eventType === eventType ? { ...s, enabled: newEnabled } : s));
    setSaving(eventType);

    const res = await fetch("/api/notifications/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType, enabled: newEnabled }),
    });

    setSaving(null);
    if (!res.ok) {
      setSettings((prev) => prev.map((s) => s.eventType === eventType ? current : s));
      toast({ title: "Failed to save setting", variant: "destructive" });
    } else {
      toast({ title: `${current.label} ${newEnabled ? "enabled" : "disabled"}` });
    }
  };

  return (
    <div className="space-y-6">
      <div className="card p-4 bg-amber-50 border-amber-200">
        <p className="text-sm text-amber-800">
          Disabling a notification type prevents it from being sent to <strong>all users</strong> platform-wide.
          Individual users can further customise their own preferences in their notification settings.
        </p>
      </div>

      {NOTIFICATION_CATEGORIES.map((category) => {
        const categorySettings = settings.filter((s) => s.category === category);
        return (
          <div key={category} className="card p-5">
            <h3 className="text-sm font-semibold text-brand-primary mb-4">{category.replace(/_/g, " ")}</h3>
            <div className="space-y-3">
              {categorySettings.map((s) => (
                <div key={s.eventType} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-foreground">{s.label}</span>
                    <Badge variant={s.enabled ? "default" : "secondary"} className="text-[10px]">
                      {s.enabled ? "Active" : "Disabled"}
                    </Badge>
                  </div>
                  <button
                    onClick={() => toggle(s.eventType)}
                    disabled={saving === s.eventType}
                    className={`w-10 h-5 rounded-full transition-colors relative ${
                      s.enabled ? "bg-brand-secondary" : "bg-gray-200"
                    } disabled:opacity-50`}
                  >
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                      s.enabled ? "translate-x-5" : "translate-x-0.5"
                    }`} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

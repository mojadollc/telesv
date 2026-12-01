"use client";

import { useState, useEffect } from "react";
import { usePWA } from "@/hooks/use-pwa";
import { Button } from "@/components/ui/button";
import { Bell, BellOff, Smartphone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function PushNotificationToggle() {
  const { requestPushPermission } = usePWA();
  const { toast } = useToast();
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [loading, setLoading] = useState(false);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported("Notification" in window && "serviceWorker" in navigator);
    if ("Notification" in window) setPermission(Notification.permission);
  }, []);

  const enable = async () => {
    setLoading(true);
    const granted = await requestPushPermission();
    setLoading(false);
    if (granted) {
      setPermission("granted");
      toast({ title: "Push notifications enabled" });
    } else {
      setPermission(Notification.permission);
      toast({ title: "Permission denied", description: "Enable notifications in your browser settings.", variant: "destructive" });
    }
  };

  const disable = async () => {
    await fetch("/api/notifications/push", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ endpoint: "" }) });
    toast({ title: "Push notifications disabled", description: "You can re-enable them at any time." });
  };

  if (!supported) return null;

  return (
    <div className="flex items-center justify-between py-3 border-b last:border-0">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-brand-bg flex items-center justify-center">
          <Smartphone className="w-4 h-4 text-brand-secondary" />
        </div>
        <div>
          <p className="text-sm font-medium">Push Notifications</p>
          <p className="text-xs text-muted-foreground">
            {permission === "granted" ? "Enabled on this device" :
             permission === "denied"  ? "Blocked — change in browser settings" :
             "Receive alerts on this device"}
          </p>
        </div>
      </div>
      {permission === "granted" ? (
        <Button variant="outline" size="sm" onClick={disable} className="gap-1.5">
          <BellOff className="w-3.5 h-3.5" /> Disable
        </Button>
      ) : (
        <Button size="sm" onClick={enable} disabled={loading || permission === "denied"} className="gap-1.5">
          <Bell className="w-3.5 h-3.5" />
          {loading ? "Enabling…" : "Enable"}
        </Button>
      )}
    </div>
  );
}

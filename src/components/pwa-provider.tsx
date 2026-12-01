"use client";

import { useEffect } from "react";
import { usePWA } from "@/hooks/use-pwa";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { RefreshCw, Download } from "lucide-react";

export function PWAProvider({ children }: { children: React.ReactNode }) {
  const { updateAvailable, applyUpdate, isInstallable, promptInstall } = usePWA();
  const { toast } = useToast();

  // Update available banner
  useEffect(() => {
    if (!updateAvailable) return;
    toast({
      title: "Update available",
      description: "A new version of TELECENTRIX is ready.",
      duration: 0, // persist until dismissed
      action: (
        <Button size="sm" variant="outline" onClick={applyUpdate} className="gap-1.5">
          <RefreshCw className="w-3.5 h-3.5" />
          Update now
        </Button>
      ),
    });
  }, [updateAvailable, applyUpdate, toast]);

  // Install prompt (shown once, non-intrusive)
  useEffect(() => {
    if (!isInstallable) return;
    const shown = sessionStorage.getItem("pwa-install-shown");
    if (shown) return;
    sessionStorage.setItem("pwa-install-shown", "1");

    setTimeout(() => {
      toast({
        title: "Install TELECENTRIX",
        description: "Add to your home screen for the best experience.",
        duration: 8000,
        action: (
          <Button size="sm" variant="outline" onClick={promptInstall} className="gap-1.5">
            <Download className="w-3.5 h-3.5" />
            Install
          </Button>
        ),
      });
    }, 5000);
  }, [isInstallable, promptInstall, toast]);

  return <>{children}</>;
}

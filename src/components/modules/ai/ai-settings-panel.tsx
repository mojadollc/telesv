"use client";

import { useState, useEffect } from "react";
import { Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface AiSettings {
  enabled: boolean;
  provider: string;
  model: string;
  modulePublic: boolean;
  moduleSales: boolean;
  moduleClient: boolean;
  moduleRecruitment: boolean;
  moduleManagement: boolean;
  maxTokensPerMessage: number;
}

const MODULE_LABELS: Array<{ key: keyof AiSettings; label: string; description: string }> = [
  { key: "modulePublic", label: "Public Website Assistant", description: "Visible to all website visitors" },
  { key: "moduleSales", label: "Sales Assistant", description: "Lead summaries, proposals, email drafts" },
  { key: "moduleClient", label: "Client Portal Assistant", description: "Project updates, document finder" },
  { key: "moduleRecruitment", label: "Recruitment Assistant", description: "CV analysis, interview prep" },
  { key: "moduleManagement", label: "Management Assistant", description: "Reports, pipeline summaries" },
];

export function AiSettingsPanel() {
  const [settings, setSettings] = useState<AiSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetch("/api/ai/settings")
      .then((r) => r.json())
      .then(setSettings);
  }, []);

  const save = async () => {
    if (!settings) return;
    setSaving(true);
    const res = await fetch("/api/ai/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setSaving(false);
    if (res.ok) {
      toast({ title: "AI settings saved" });
    } else {
      toast({ title: "Failed to save", variant: "destructive" });
    }
  };

  if (!settings) {
    return <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>;
  }

  return (
    <div className="space-y-6 max-w-lg">
      {/* Master toggle */}
      <div className="flex items-center justify-between p-4 rounded-lg border border-border">
        <div>
          <p className="font-medium text-sm">Enable Telecentrix AI</p>
          <p className="text-xs text-muted-foreground mt-0.5">Master switch for all AI modules</p>
        </div>
        <Switch
          checked={settings.enabled}
          onCheckedChange={(v) => setSettings({ ...settings, enabled: v })}
        />
      </div>

      {/* Module toggles */}
      <div className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide text-[11px]">Modules</p>
        {MODULE_LABELS.map(({ key, label, description }) => (
          <div key={key} className="flex items-center justify-between p-3 rounded-lg border border-border">
            <div>
              <Label className="text-sm font-medium cursor-pointer">{label}</Label>
              <p className="text-xs text-muted-foreground">{description}</p>
            </div>
            <Switch
              checked={settings[key] as boolean}
              disabled={!settings.enabled}
              onCheckedChange={(v) => setSettings({ ...settings, [key]: v })}
            />
          </div>
        ))}
      </div>

      {/* Model config */}
      <div className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide text-[11px]">Provider</p>
        <div className="p-3 rounded-lg border border-border space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-sm">Provider</Label>
            <span className="text-sm text-muted-foreground">{settings.provider}</span>
          </div>
          <div className="flex items-center justify-between">
            <Label className="text-sm">Model</Label>
            <span className="text-sm text-muted-foreground">{settings.model}</span>
          </div>
          <p className="text-xs text-muted-foreground">
            To change provider or model, update <code className="bg-muted px-1 rounded">OPENAI_API_KEY</code> and contact your system administrator.
          </p>
        </div>
      </div>

      <Button onClick={save} disabled={saving} className="bg-brand-secondary hover:bg-brand-secondary/90">
        {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
        Save settings
      </Button>
    </div>
  );
}

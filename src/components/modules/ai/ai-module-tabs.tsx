"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { can } from "@/lib/rbac";
import { UserRole } from "@prisma/client";
import { Globe, TrendingUp, Building2, Users, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";
import { AiChat } from "./ai-chat";
import type { AiModule } from "@/lib/ai/types";

interface ModuleConfig {
  id: AiModule;
  label: string;
  icon: React.ElementType;
  permission: string | null;
  placeholder: string;
  welcome: string;
}

const MODULES: ModuleConfig[] = [
  {
    id: "PUBLIC",
    label: "Services",
    icon: Globe,
    permission: null,
    placeholder: "Ask about our BPO services…",
    welcome:
      "Hi! I'm Telecentrix AI. I can help you explore our BPO services, collect your requirements, and guide you through requesting a quotation or booking an appointment. How can I help you today?",
  },
  {
    id: "SALES",
    label: "Sales",
    icon: TrendingUp,
    permission: "leads:read",
    placeholder: "Summarize a lead, draft a proposal…",
    welcome:
      "Sales Assistant ready. I can summarize lead history, draft proposals and emails, and suggest follow-up actions. What would you like to work on?",
  },
  {
    id: "CLIENT",
    label: "Client",
    icon: Building2,
    permission: "clients:read",
    placeholder: "Ask about your projects or services…",
    welcome:
      "Welcome to your Client Assistant. I can help you navigate the portal, check project updates, find documents, and review support ticket status.",
  },
  {
    id: "RECRUITMENT",
    label: "Recruitment",
    icon: Users,
    permission: "applications:read",
    placeholder: "Summarize a candidate, prepare interview questions…",
    welcome:
      "Recruitment Assistant ready. I can summarize candidate qualifications, compare them against job requirements, and help prepare interview questions. Note: I do not make hiring decisions.",
  },
  {
    id: "MANAGEMENT",
    label: "Management",
    icon: BarChart3,
    permission: "analytics:read",
    placeholder: "Summarize pipeline, campaign performance…",
    welcome:
      "Management Assistant ready. I can summarize business metrics, explain pipeline trends, and help prepare management reports based on your live data.",
  },
];

export function AiModuleTabs() {
  const { data: session } = useSession();
  const role = (session?.user as any)?.role as UserRole | undefined;

  const visibleModules = MODULES.filter(
    (m) => !m.permission || (role && can(role, m.permission as any)),
  );

  const [activeModule, setActiveModule] = useState<AiModule>(visibleModules[0]?.id ?? "PUBLIC");

  const current = visibleModules.find((m) => m.id === activeModule) ?? visibleModules[0];

  return (
    <div className="flex flex-col h-full">
      {/* Module tabs */}
      <div className="flex gap-1 border-b border-border px-4 pt-4 overflow-x-auto">
        {visibleModules.map((m) => (
          <button
            key={m.id}
            onClick={() => setActiveModule(m.id)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors whitespace-nowrap",
              activeModule === m.id
                ? "border-brand-secondary text-brand-secondary"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            <m.icon className="w-3.5 h-3.5" />
            {m.label}
          </button>
        ))}
      </div>

      {/* Chat panel — remount on module change to reset state */}
      <div className="flex-1 overflow-hidden">
        {current && (
          <AiChat
            key={current.id}
            module={current.id}
            placeholder={current.placeholder}
            welcomeMessage={current.welcome}
          />
        )}
      </div>
    </div>
  );
}

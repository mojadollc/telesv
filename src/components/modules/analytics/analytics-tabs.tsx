"use client";

import { useState } from "react";
import { UserRole } from "@prisma/client";
import { can } from "@/lib/rbac";
import { ExecutiveDashboard } from "./executive-dashboard";
import { CrmAnalyticsDashboard } from "./crm-analytics-dashboard";
import { BookingsAnalyticsDashboard } from "./bookings-analytics-dashboard";
import { EventsAnalyticsDashboard } from "./events-analytics-dashboard";
import { RecruitmentAnalyticsDashboard } from "./recruitment-analytics-dashboard";
import { OpsAnalyticsDashboard } from "./ops-analytics-dashboard";
import { EmployeesAnalyticsDashboard } from "./employees-analytics-dashboard";
import { cn } from "@/lib/utils";

interface Tab {
  id: string;
  label: string;
  permission: Parameters<typeof can>[1];
}

const TABS: Tab[] = [
  { id: "executive", label: "Executive", permission: "analytics:read" },
  { id: "crm", label: "CRM & Sales", permission: "leads:read" },
  { id: "bookings", label: "Appointments", permission: "appointments:read" },
  { id: "events", label: "Events", permission: "events:read" },
  { id: "recruitment", label: "Recruitment", permission: "applications:read" },
  { id: "operations", label: "Operations", permission: "ops:reports" },
  { id: "employees", label: "Employees", permission: "employees:read" },
];

interface AnalyticsTabsProps {
  campaigns: { id: string; name: string }[];
  userRole: UserRole;
}

export function AnalyticsTabs({ campaigns, userRole }: AnalyticsTabsProps) {
  const visibleTabs = TABS.filter((t) => can(userRole, t.permission));
  const [active, setActive] = useState(visibleTabs[0]?.id ?? "executive");

  return (
    <div className="space-y-6">
      {/* Tab bar */}
      <div className="flex gap-1 overflow-x-auto border-b border-border pb-0 -mb-px">
        {visibleTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActive(tab.id)}
            className={cn(
              "px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors",
              active === tab.id
                ? "border-brand-secondary text-brand-secondary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab panels */}
      {active === "executive" && <ExecutiveDashboard />}
      {active === "crm" && <CrmAnalyticsDashboard />}
      {active === "bookings" && <BookingsAnalyticsDashboard />}
      {active === "events" && <EventsAnalyticsDashboard />}
      {active === "recruitment" && <RecruitmentAnalyticsDashboard />}
      {active === "operations" && <OpsAnalyticsDashboard campaigns={campaigns} />}
      {active === "employees" && <EmployeesAnalyticsDashboard />}
    </div>
  );
}

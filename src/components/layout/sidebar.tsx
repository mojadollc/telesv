"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { signOut } from "next-auth/react";
import { cn, getInitials } from "@/lib/utils";
import {
  LayoutDashboard, Users, Building2, Calendar, Zap,
  Headphones, BarChart3, Settings, Globe, Star,
  Sun, LogOut, ShoppingBag, Target, UserCheck, Clock, Network, Bot,
} from "lucide-react";
import { UserRole } from "@prisma/client";
import { can } from "@/lib/rbac";
import { SidebarLogo } from "@/components/ui/logo";

const navGroups = [
  {
    label: "Overview",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, permission: null },
    ],
  },
  {
    label: "Business",
    items: [
      { href: "/dashboard/crm", label: "CRM Overview", icon: Building2, permission: "leads:read" },
      { href: "/dashboard/crm/leads", label: "Leads", icon: UserCheck, permission: "leads:read" },
      { href: "/dashboard/crm/pipeline", label: "Pipeline", icon: Target, permission: "leads:read" },
      { href: "/dashboard/portal", label: "Client Portal", icon: Network, permission: "org:manage" },
      { href: "/dashboard/services", label: "Services", icon: ShoppingBag, permission: "services:read" },
      { href: "/dashboard/appointments", label: "Appointments", icon: Calendar, permission: "appointments:read" },
      { href: "/dashboard/appointments/availability", label: "Availability", icon: Clock, permission: "appointments:update" },
      { href: "/dashboard/events", label: "Events", icon: Zap, permission: "events:read" as const },
    ],
  },
  {
    label: "Operations",
    items: [
      { href: "/dashboard/campaigns", label: "BPO Campaigns", icon: Headphones, permission: "campaigns:read" },
      { href: "/dashboard/campaigns/agents", label: "Agents", icon: UserCheck, permission: "agents:read" as const },
      { href: "/dashboard/campaigns/teams", label: "Teams", icon: Users, permission: "agents:read" as const },
      { href: "/dashboard/campaigns/activities", label: "Activity Log", icon: Target, permission: "ops:activity:all" as const },
      { href: "/dashboard/campaigns/escalations", label: "Escalations", icon: Zap, permission: "campaigns:read" },
      { href: "/dashboard/campaigns/reports", label: "Ops Reports", icon: BarChart3, permission: "ops:reports" as const },
      { href: "/dashboard/solar", label: "Solar Portal", icon: Sun, permission: "solar:read" },
      { href: "/dashboard/employees", label: "Workforce", icon: Users, permission: "employees:read" },
      { href: "/dashboard/employees/onboarding", label: "Onboarding", icon: UserCheck, permission: "onboarding:manage" as const },
      { href: "/dashboard/employees/directory", label: "Directory", icon: Network, permission: "employees:read" },
      { href: "/dashboard/employees/departments", label: "Departments", icon: Building2, permission: "departments:manage" as const },
    ],
  },
  {
    label: "Talent",
    items: [
      { href: "/dashboard/jobs", label: "8Star Talent", icon: Star, permission: "jobs:read" },
      { href: "/dashboard/jobs/applications", label: "Applications", icon: Users, permission: "applications:read" as const },
      { href: "/dashboard/jobs/candidates", label: "Talent Pool", icon: UserCheck, permission: "applications:read" as const },
    ],
  },
  {
    label: "Platform",
    items: [
      { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3, permission: "analytics:read" },
      { href: "/dashboard/ai", label: "Telecentrix AI", icon: Bot, permission: "ai:use" as const },
      { href: "/dashboard/cms", label: "Website CMS", icon: Globe, permission: "cms:read" },
      { href: "/dashboard/settings/profile", label: "Settings", icon: Settings, permission: null },
    ],
  },
] as const;

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = (session?.user as any)?.role as UserRole | undefined;

  return (
    <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-brand-primary flex flex-col">
      {/* Logo */}
      <div className="flex items-center px-5 h-16 border-b border-white/10 shrink-0">
        <SidebarLogo />
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navGroups.map((group) => {
          const visibleItems = group.items.filter((item) => {
            if (!item.permission || !role) return true;
            return can(role, item.permission as any);
          });
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.label}>
              <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-white/30">
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {visibleItems.map((item) => {
                  const active = pathname === item.href || 
                    (item.href !== "/dashboard" && pathname.startsWith(item.href.replace("/profile", "") + "/")) ||
                    pathname.startsWith(item.href + "/");
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          "sidebar-link",
                          active ? "sidebar-link-active" : "sidebar-link-inactive"
                        )}
                      >
                        <item.icon className="w-4 h-4 shrink-0" />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* User footer */}
      <div className="px-3 py-3 border-t border-white/10 shrink-0">
        <div className="flex items-center gap-3 px-3 py-2 rounded-lg group">
          <div className="w-8 h-8 rounded-full bg-brand-secondary flex items-center justify-center text-white text-xs font-bold shrink-0">
            {getInitials(session?.user?.name ?? "U")}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium truncate leading-none">{session?.user?.name}</p>
            <p className="text-white/40 text-xs truncate mt-0.5">{role?.replace(/_/g, " ")}</p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="text-white/30 hover:text-white/70 transition-colors"
            title="Sign out"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}

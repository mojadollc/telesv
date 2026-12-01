"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { cn } from "@/lib/utils";
import { can } from "@/lib/rbac";
import { UserRole } from "@prisma/client";
import {
  LayoutDashboard, Building2, Headphones, BarChart3,
  Calendar, Star, Users, Sun,
} from "lucide-react";

const ALL_NAV = [
  { href: "/dashboard",              label: "Home",       icon: LayoutDashboard, permission: null },
  { href: "/dashboard/crm",          label: "CRM",        icon: Building2,       permission: "leads:read" },
  { href: "/dashboard/appointments", label: "Book",       icon: Calendar,        permission: "appointments:read" },
  { href: "/dashboard/campaigns",    label: "Ops",        icon: Headphones,      permission: "campaigns:read" },
  { href: "/dashboard/jobs",         label: "Talent",     icon: Star,            permission: "jobs:read" },
  { href: "/dashboard/employees",    label: "People",     icon: Users,           permission: "employees:read" },
  { href: "/dashboard/solar",        label: "Solar",      icon: Sun,             permission: "solar:read" },
  { href: "/dashboard/analytics",    label: "Reports",    icon: BarChart3,       permission: "analytics:read" },
] as const;

export function MobileNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = (session?.user as any)?.role as UserRole | undefined;

  const visibleItems = ALL_NAV.filter((item) => {
    if (!item.permission || !role) return true;
    return can(role, item.permission as any);
  }).slice(0, 5); // max 5 items in bottom bar

  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-50 bg-white border-t border-border md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-center justify-around h-16">
        {visibleItems.map((item) => {
          const active = pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href + "/"));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 min-w-[44px] min-h-[44px] px-2 py-1 rounded-xl transition-colors",
                active ? "text-brand-secondary" : "text-muted-foreground"
              )}
            >
              <item.icon className={cn("w-5 h-5", active && "stroke-[2.5]")} />
              <span className={cn("text-[10px] font-medium", active && "font-semibold")}>
                {item.label}
              </span>
              {active && (
                <span className="absolute bottom-0 w-1 h-1 rounded-full bg-brand-secondary" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

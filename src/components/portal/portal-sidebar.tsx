"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { signOut } from "next-auth/react";
import { cn, getInitials } from "@/lib/utils";
import { LayoutDashboard, FolderOpen, LifeBuoy, FileText, Calendar, Users, Settings, LogOut, Building2 } from "lucide-react";
import { UserRole } from "@prisma/client";
import { isPortalAdmin } from "@/modules/portal";
import { SidebarLogo } from "@/components/ui/logo";

const navItems = [
  { href: "/portal", label: "Dashboard", icon: LayoutDashboard, adminOnly: false },
  { href: "/portal/projects", label: "Projects", icon: FolderOpen, adminOnly: false },
  { href: "/portal/appointments", label: "Appointments", icon: Calendar, adminOnly: false },
  { href: "/portal/support", label: "Support", icon: LifeBuoy, adminOnly: false },
  { href: "/portal/documents", label: "Documents", icon: FileText, adminOnly: false },
  { href: "/portal/members", label: "Members", icon: Users, adminOnly: true },
  { href: "/portal/profile", label: "Organisation", icon: Building2, adminOnly: true },
];

export function PortalSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = (session?.user as any)?.role as UserRole | undefined;

  const visibleItems = navItems.filter((item) => {
    if (!item.adminOnly) return true;
    return role ? isPortalAdmin(role) : false;
  });

  return (
    <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-brand-primary flex flex-col hidden md:flex">
      <div className="flex items-center px-5 h-16 border-b border-white/10 shrink-0">
        <SidebarLogo />
      </div>

      <div className="px-4 py-3 border-b border-white/10">
        <p className="text-white/40 text-[10px] font-semibold uppercase tracking-widest">Client Portal</p>
        <p className="text-white text-sm font-medium mt-0.5 truncate">{(session?.user as any)?.organizationSlug?.toUpperCase()}</p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-0.5">
          {visibleItems.map((item) => {
            const active = pathname === item.href || (item.href !== "/portal" && pathname.startsWith(item.href + "/"));
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn("sidebar-link", active ? "sidebar-link-active" : "sidebar-link-inactive")}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="px-3 py-3 border-t border-white/10 shrink-0">
        <div className="flex items-center gap-3 px-3 py-2 rounded-lg">
          <div className="w-8 h-8 rounded-full bg-brand-secondary flex items-center justify-center text-white text-xs font-bold shrink-0">
            {getInitials(session?.user?.name ?? "U")}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium truncate leading-none">{session?.user?.name}</p>
            <p className="text-white/40 text-xs truncate mt-0.5">{role?.replace(/_/g, " ")}</p>
          </div>
          <button onClick={() => signOut({ callbackUrl: "/login" })} className="text-white/30 hover:text-white/70 transition-colors" title="Sign out">
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}

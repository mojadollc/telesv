import Link from "next/link";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { cn } from "@/lib/utils";

const settingsNav = [
  { href: "/dashboard/settings/profile", label: "Profile" },
  { href: "/dashboard/settings/security", label: "Security" },
  { href: "/dashboard/settings/notifications", label: "Notifications" },
  { href: "/dashboard/settings/team", label: "Team", permission: "users:read" as const },
  { href: "/dashboard/settings/organization", label: "Organization", permission: "org:update" as const },
];

export default async function SettingsLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");

  const visibleNav = settingsNav.filter((item) =>
    !item.permission || can(session.user.role, item.permission)
  );

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage your account, team and organization.</p>
      </div>

      <div className="flex gap-1 border-b border-border">
        {visibleNav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-brand-primary border-b-2 border-transparent hover:border-brand-secondary transition-colors"
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div>{children}</div>
    </div>
  );
}

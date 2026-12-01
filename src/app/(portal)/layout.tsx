import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { isPortalUser } from "@/modules/portal";
import { PortalSidebar } from "@/components/portal/portal-sidebar";
import { PortalTopbar } from "@/components/portal/portal-topbar";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");

  // Only portal roles can access /portal; Telecentrix staff use /dashboard
  if (!isPortalUser(session.user.role)) redirect("/dashboard");

  return (
    <div className="min-h-screen bg-brand-bg">
      <PortalSidebar />
      <div className="md:pl-64 flex flex-col min-h-screen">
        <PortalTopbar />
        <main className="flex-1 p-6 pb-24 md:pb-6 animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}

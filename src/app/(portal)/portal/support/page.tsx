import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { isPortalUser } from "@/modules/portal";
import { SUPPORT_STATUS_LABELS, SUPPORT_STATUS_COLORS, SUPPORT_CATEGORY_LABELS } from "@/modules/portal";
import { EmptyState } from "@/components/shared/empty-state";
import { LifeBuoy, Plus } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { NewSupportRequestButton } from "@/components/portal/new-support-request-button";

export default async function PortalSupportPage() {
  const session = await getSession();
  if (!session || !isPortalUser(session.user.role)) redirect("/login");

  const requests = await prisma.supportRequest.findMany({
    where: { organizationId: session.user.organizationId },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { replies: true } } },
  });

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="page-title">Support</h1>
          <p className="page-subtitle">Submit and track support requests.</p>
        </div>
        <NewSupportRequestButton />
      </div>

      {requests.length === 0 ? (
        <EmptyState icon={LifeBuoy} title="No support requests" description="Submit a request and our team will respond promptly." />
      ) : (
        <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-brand-bg">
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Reference</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Subject</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Category</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Replies</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {requests.map((r) => (
                <tr key={r.id} className="hover:bg-brand-bg/50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-brand-primary">
                    <Link href={`/portal/support/${r.id}`} className="hover:underline">{r.refNumber}</Link>
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/portal/support/${r.id}`} className="font-medium text-brand-primary hover:underline">{r.subject}</Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{SUPPORT_CATEGORY_LABELS[r.category]}</td>
                  <td className="px-4 py-3">
                    <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold", SUPPORT_STATUS_COLORS[r.status])}>
                      {SUPPORT_STATUS_LABELS[r.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{r._count.replies}</td>
                  <td className="px-4 py-3 text-muted-foreground">{new Date(r.createdAt).toLocaleDateString("en-AU", { dateStyle: "medium" })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

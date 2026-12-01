import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect, notFound } from "next/navigation";
import { isPortalUser } from "@/modules/portal";
import { SUPPORT_STATUS_LABELS, SUPPORT_STATUS_COLORS, SUPPORT_CATEGORY_LABELS } from "@/modules/portal";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { SupportReplyForm } from "@/components/portal/support-reply-form";

export default async function PortalSupportDetailPage({ params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session || !isPortalUser(session.user.role)) redirect("/login");

  const request = await prisma.supportRequest.findFirst({
    where: { id: params.id, organizationId: session.user.organizationId },
    include: {
      replies: {
        where: { internal: false },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!request) notFound();

  const authorIds = [...new Set(request.replies.map((r) => r.authorId))];
  const authors = await prisma.user.findMany({ where: { id: { in: authorIds } }, select: { id: true, name: true, avatar: true } });
  const authorMap = Object.fromEntries(authors.map((a) => [a.id, a]));

  const canReply = !["RESOLVED", "CLOSED"].includes(request.status);

  return (
    <div>
      <div className="mb-2">
        <Link href="/portal/support" className="text-xs text-brand-secondary hover:underline">← Support</Link>
      </div>

      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="font-mono text-xs text-muted-foreground">{request.refNumber}</p>
          <h1 className="page-title mt-0.5">{request.subject}</h1>
          <p className="text-sm text-muted-foreground">{SUPPORT_CATEGORY_LABELS[request.category]}</p>
        </div>
        <span className={cn("px-3 py-1 rounded-full text-sm font-semibold shrink-0", SUPPORT_STATUS_COLORS[request.status])}>
          {SUPPORT_STATUS_LABELS[request.status]}
        </span>
      </div>

      <div className="space-y-4 max-w-3xl">
        {/* Original request */}
        <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="font-semibold text-sm text-brand-primary">Your Request</p>
            <p className="text-xs text-muted-foreground">{new Date(request.createdAt).toLocaleString("en-AU", { dateStyle: "medium", timeStyle: "short" })}</p>
          </div>
          <p className="text-sm whitespace-pre-wrap">{request.body}</p>
        </div>

        {/* Replies */}
        {request.replies.map((reply) => {
          const author = authorMap[reply.authorId];
          const isOwnReply = reply.authorId === session.user.id;
          return (
            <div key={reply.id} className={cn("rounded-2xl border shadow-sm p-5", isOwnReply ? "bg-blue-50 border-blue-100 ml-8" : "bg-white border-border")}>
              <div className="flex items-center justify-between mb-3">
                <p className="font-semibold text-sm text-brand-primary">{author?.name ?? "TELECENTRIX Team"}</p>
                <p className="text-xs text-muted-foreground">{new Date(reply.createdAt).toLocaleString("en-AU", { dateStyle: "medium", timeStyle: "short" })}</p>
              </div>
              <p className="text-sm whitespace-pre-wrap">{reply.body}</p>
            </div>
          );
        })}

        {/* Reply form */}
        {canReply && <SupportReplyForm requestId={request.id} />}
        {!canReply && (
          <div className="bg-gray-50 border border-border rounded-2xl p-4 text-center text-sm text-muted-foreground">
            This request is {SUPPORT_STATUS_LABELS[request.status].toLowerCase()}. <Link href="/portal/support" className="text-brand-secondary underline">Submit a new request</Link> if you need further help.
          </div>
        )}
      </div>
    </div>
  );
}

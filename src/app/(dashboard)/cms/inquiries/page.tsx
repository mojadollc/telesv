import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { MessageSquare, Mail, Building2, Phone } from "lucide-react";

async function getInquiries() {
  return prisma.contactSubmission.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}

export default async function InquiriesPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!can(session.user.role, "cms:read")) redirect("/dashboard?error=forbidden");

  const inquiries = await getInquiries();
  const unread = inquiries.filter((i) => !i.read).length;

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div className="flex items-center gap-3">
          <h1 className="page-title">Contact Inquiries</h1>
          {unread > 0 && <Badge variant="destructive">{unread} unread</Badge>}
        </div>
        <p className="page-subtitle">Contact form submissions from the public website.</p>
      </div>

      <Card>
        <CardContent className="p-0">
          {inquiries.length === 0 ? (
            <div className="text-center py-12">
              <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No inquiries yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {inquiries.map((inq) => (
                <div key={inq.id} className={`px-6 py-5 ${!inq.read ? "bg-brand-bg/50" : ""}`}>
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-brand-primary">{inq.name}</p>
                        {!inq.read && <Badge variant="destructive" className="text-xs">New</Badge>}
                        {inq.replied && <Badge variant="success" className="text-xs">Replied</Badge>}
                      </div>
                      <div className="flex flex-wrap gap-3 mt-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{inq.email}</span>
                        {inq.company && <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{inq.company}</span>}
                        {inq.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{inq.phone}</span>}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs text-muted-foreground">{formatDate(inq.createdAt)}</p>
                      {inq.service && <Badge variant="outline" className="mt-1 text-xs">{inq.service}</Badge>}
                    </div>
                  </div>
                  {inq.subject && <p className="text-sm font-medium text-brand-primary mb-1">{inq.subject}</p>}
                  <p className="text-sm text-muted-foreground leading-relaxed">{inq.message}</p>
                  <div className="mt-3">
                    <a href={`mailto:${inq.email}?subject=Re: ${inq.subject ?? "Your Inquiry"}`}>
                      <Badge variant="secondary" className="cursor-pointer hover:bg-brand-secondary hover:text-white transition-colors">
                        Reply via Email
                      </Badge>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FileText, Users, Star, Globe, MessageSquare, Settings, ArrowRight } from "lucide-react";

async function getCMSStats() {
  const [pages, testimonials, team, partners, inquiries] = await Promise.all([
    prisma.page.count(),
    prisma.testimonial.count({ where: { published: true } }),
    prisma.teamMember.count({ where: { published: true } }),
    prisma.partner.count({ where: { published: true } }),
    prisma.contactSubmission.count({ where: { read: false } }),
  ]);
  return { pages, testimonials, team, partners, inquiries };
}

export default async function CMSPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!can(session.user.role, "cms:read")) redirect("/dashboard?error=forbidden");

  const stats = await getCMSStats();
  const canEdit = can(session.user.role, "cms:update");

  const sections = [
    { href: "/dashboard/cms/pages", icon: FileText, label: "Pages", count: stats.pages, desc: "Manage website pages and content" },
    { href: "/dashboard/cms/testimonials", icon: Star, label: "Testimonials", count: stats.testimonials, desc: "Client testimonials and reviews" },
    { href: "/dashboard/cms/team", icon: Users, label: "Team Members", count: stats.team, desc: "Leadership and team profiles" },
    { href: "/dashboard/cms/partners", icon: Globe, label: "Partners", count: stats.partners, desc: "Partner logos and profiles" },
    { href: "/dashboard/cms/inquiries", icon: MessageSquare, label: "Inquiries", count: stats.inquiries, desc: "Contact form submissions", badge: stats.inquiries > 0 ? `${stats.inquiries} unread` : undefined },
    { href: "/dashboard/cms/settings", icon: Settings, label: "Site Settings", count: null, desc: "SEO, social media, footer content" },
  ];

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Website CMS</h1>
        <p className="page-subtitle">Manage your public website content, pages, and settings.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sections.map((s) => (
          <Link key={s.href} href={s.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 bg-brand-secondary/10 rounded-xl flex items-center justify-center">
                    <s.icon className="w-5 h-5 text-brand-secondary" />
                  </div>
                  <div className="flex items-center gap-2">
                    {s.count !== null && (
                      <span className="text-2xl font-bold text-brand-primary">{s.count}</span>
                    )}
                    {s.badge && <Badge variant="destructive" className="text-xs">{s.badge}</Badge>}
                  </div>
                </div>
                <h3 className="font-semibold text-brand-primary">{s.label}</h3>
                <p className="text-sm text-muted-foreground mt-0.5">{s.desc}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Links</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <a href="/home" target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm">View Homepage <ArrowRight className="w-3.5 h-3.5" /></Button>
          </a>
          <a href="/about" target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm">View About Page <ArrowRight className="w-3.5 h-3.5" /></Button>
          </a>
          <a href="/services" target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm">View Services <ArrowRight className="w-3.5 h-3.5" /></Button>
          </a>
          <a href="/careers" target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm">View Careers <ArrowRight className="w-3.5 h-3.5" /></Button>
          </a>
        </CardContent>
      </Card>
    </div>
  );
}

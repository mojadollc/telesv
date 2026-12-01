import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ServicesAdminTable } from "@/components/modules/services/admin-table";
import { PageHeader } from "@/components/shared/page-header";
import { ExternalLink, Plus } from "lucide-react";

export default async function ServicesAdminPage({
  searchParams,
}: {
  searchParams: { tab?: string; page?: string; search?: string; category?: string };
}) {
  try {
    await requirePermission("services:read");
  } catch {
    redirect("/forbidden");
  }

  const tab = searchParams.tab ?? "services";
  const page = parseInt(searchParams.page ?? "1");
  const pageSize = 20;
  const search = searchParams.search ?? "";
  const categoryFilter = searchParams.category ?? "";

  const [categories, services, servicesTotal, inquiries, inquiriesTotal] = await Promise.all([
    prisma.serviceCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.service.findMany({
      where: {
        ...(categoryFilter ? { categoryId: categoryFilter } : {}),
        ...(search ? { name: { contains: search, mode: "insensitive" } } : {}),
      },
      include: {
        category: { select: { name: true } },
        _count: { select: { packages: true, inquiries: true } },
      },
      orderBy: { sortOrder: "asc" },
      skip: tab === "services" ? (page - 1) * pageSize : 0,
      take: pageSize,
    }),
    prisma.service.count({
      where: {
        ...(categoryFilter ? { categoryId: categoryFilter } : {}),
        ...(search ? { name: { contains: search, mode: "insensitive" } } : {}),
      },
    }),
    prisma.serviceInquiry.findMany({
      where: {
        ...(search ? {
          OR: [
            { companyName: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
          ],
        } : {}),
      },
      include: { service: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      skip: tab === "inquiries" ? (page - 1) * pageSize : 0,
      take: pageSize,
    }),
    prisma.serviceInquiry.count({
      where: {
        ...(search ? {
          OR: [
            { companyName: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
          ],
        } : {}),
      },
    }),
  ]);

  const newInquiriesCount = await prisma.serviceInquiry.count({ where: { status: "NEW" } });

  return (
    <div>
      <PageHeader
        title="Services Marketplace"
        subtitle="Manage BPO service categories, services, packages and client inquiries."
        actions={
          <Link href="/services" target="_blank">
            <Button variant="outline" size="sm">
              <ExternalLink className="w-4 h-4 mr-2" /> View Public Catalog
            </Button>
          </Link>
        }
      />

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border mb-6">
        {[
          { key: "services", label: "Services", count: servicesTotal },
          { key: "inquiries", label: "Inquiries", count: inquiriesTotal, badge: newInquiriesCount },
          { key: "categories", label: "Categories", count: categories.length },
        ].map((t) => (
          <Link
            key={t.key}
            href={`/dashboard/services?tab=${t.key}`}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
              tab === t.key
                ? "border-brand-secondary text-brand-secondary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
            <span className="text-xs bg-brand-bg px-1.5 py-0.5 rounded-full">{t.count}</span>
            {t.badge ? (
              <span className="text-xs bg-red-500 text-white px-1.5 py-0.5 rounded-full">{t.badge}</span>
            ) : null}
          </Link>
        ))}
      </div>

      <ServicesAdminTable
        tab={tab}
        services={services as any}
        categories={categories}
        inquiries={inquiries as any}
        servicesTotal={servicesTotal}
        inquiriesTotal={inquiriesTotal}
        page={page}
        pageSize={pageSize}
        search={search}
        categoryFilter={categoryFilter}
      />
    </div>
  );
}

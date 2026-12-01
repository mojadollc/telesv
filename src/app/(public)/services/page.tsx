import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";
import { ArrowRight, Search, Headphones, Phone, Calendar, Monitor, Database, Globe, ChevronRight } from "lucide-react";
import { InquiryButton } from "@/components/modules/services/inquiry-button";
import { PRICING_LABELS } from "@/modules/services";
import { PricingType } from "@prisma/client";

export const metadata: Metadata = {
  title: "BPO Services | TELECENTRIX",
  description: "Browse TELECENTRIX's full BPO services marketplace — customer support, sales, appointment setting, virtual assistance, back-office and digital support.",
};

const ICON_MAP: Record<string, any> = {
  headphones: Headphones, phone: Phone, calendar: Calendar,
  monitor: Monitor, database: Database, globe: Globe,
};

async function getData(search: string, category: string, page: number) {
  const pageSize = 12;
  const where = {
    active: true,
    ...(category ? { category: { slug: category } } : {}),
    ...(search ? {
      OR: [
        { name: { contains: search, mode: "insensitive" as const } },
        { description: { contains: search, mode: "insensitive" as const } },
      ],
    } : {}),
  };

  const [categories, services, total] = await Promise.all([
    prisma.serviceCategory.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    prisma.service.findMany({
      where,
      include: { category: { select: { name: true, slug: true } } },
      orderBy: { sortOrder: "asc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.service.count({ where }),
  ]);

  return { categories, services, total, pageSize };
}

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: { search?: string; category?: string; page?: string };
}) {
  const search = searchParams.search ?? "";
  const category = searchParams.category ?? "";
  const page = parseInt(searchParams.page ?? "1");

  const { categories, services, total, pageSize } = await getData(search, category, page);
  const totalPages = Math.ceil(total / pageSize);

  function buildUrl(params: Record<string, string>) {
    const p = new URLSearchParams({ ...(search && { search }), ...(category && { category }), page: String(page), ...params });
    return `/services?${p.toString()}`;
  }

  return (
    <div>
      {/* Hero */}
      <section className="bg-brand-primary py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-brand-accent text-sm font-semibold uppercase tracking-widest mb-3">Services Marketplace</p>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">BPO Services for Every Business Need</h1>
          <p className="text-white/70 text-lg max-w-2xl mb-8">
            Browse our full catalog of outsourcing services. Find the right solution and request a quote in minutes.
          </p>
          {/* Search */}
          <form method="GET" action="/services" className="flex gap-3 max-w-xl">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
              <input
                name="search"
                defaultValue={search}
                placeholder="Search services..."
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/40 focus:outline-none focus:border-brand-accent"
              />
            </div>
            {category && <input type="hidden" name="category" value={category} />}
            <Button type="submit" className="bg-brand-accent hover:bg-brand-accent/90 text-white">Search</Button>
          </form>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar filters */}
          <aside className="lg:w-56 shrink-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Categories</p>
            <nav className="space-y-1">
              <Link
                href={buildUrl({ category: "", page: "1" })}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${!category ? "bg-brand-primary text-white" : "hover:bg-brand-bg text-foreground"}`}
              >
                All Services
                <span className="ml-auto text-xs opacity-60">{total}</span>
              </Link>
              {categories.map((cat) => {
                const Icon = ICON_MAP[cat.icon ?? ""] ?? Headphones;
                const active = category === cat.slug;
                return (
                  <Link
                    key={cat.id}
                    href={buildUrl({ category: cat.slug, page: "1" })}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${active ? "bg-brand-primary text-white" : "hover:bg-brand-bg text-foreground"}`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {cat.name}
                  </Link>
                );
              })}
            </nav>
          </aside>

          {/* Services grid */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-muted-foreground">
                {total === 0 ? "No services found" : `${total} service${total !== 1 ? "s" : ""} found`}
                {search && <span> for "<strong>{search}</strong>"</span>}
              </p>
              {search && (
                <Link href={buildUrl({ search: "", page: "1" })} className="text-sm text-brand-secondary hover:underline">
                  Clear search
                </Link>
              )}
            </div>

            {services.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground">
                <p className="text-lg font-medium mb-2">No services found</p>
                <p className="text-sm">Try a different search term or category.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {services.map((service) => (
                  <div key={service.id} className="bg-white rounded-xl border border-border p-5 hover:shadow-lg hover:border-brand-accent/30 transition-all flex flex-col group">
                    <div className="mb-3">
                      <span className="text-xs font-medium text-brand-secondary bg-brand-secondary/10 px-2 py-0.5 rounded-full">
                        {service.category?.name}
                      </span>
                    </div>
                    <h3 className="font-semibold text-brand-primary mb-2 group-hover:text-brand-secondary transition-colors">
                      {service.name}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-1">{service.description}</p>
                    <ul className="space-y-1 mb-4">
                      {service.features.slice(0, 3).map((f) => (
                        <li key={f} className="flex items-center gap-2 text-xs text-muted-foreground">
                          <ChevronRight className="w-3 h-3 text-brand-accent shrink-0" />{f}
                        </li>
                      ))}
                    </ul>
                    <div className="flex items-center justify-between mt-auto pt-3 border-t border-border">
                      <span className="text-xs text-muted-foreground">
                        {PRICING_LABELS[service.pricingType as PricingType]}
                      </span>
                      <Link href={`/services/${service.slug}`}>
                        <Button variant="outline" size="sm">View Details</Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                {page > 1 && (
                  <Link href={buildUrl({ page: String(page - 1) })}>
                    <Button variant="outline" size="sm">Previous</Button>
                  </Link>
                )}
                <span className="text-sm text-muted-foreground px-3">Page {page} of {totalPages}</span>
                {page < totalPages && (
                  <Link href={buildUrl({ page: String(page + 1) })}>
                    <Button variant="outline" size="sm">Next</Button>
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CTA */}
      <section className="py-20 bg-brand-secondary">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Need a Custom Solution?</h2>
          <p className="text-white/70 mb-8">Our team will design a tailored service package for your specific requirements.</p>
          <InquiryButton variant="quote" className="bg-white text-brand-primary hover:bg-white/90 mr-3" />
          <InquiryButton variant="consultation" className="border-white text-white hover:bg-white/10" />
        </div>
      </section>
    </div>
  );
}

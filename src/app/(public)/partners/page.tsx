import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";
import { ArrowRight, Globe, ExternalLink } from "lucide-react";

export const metadata: Metadata = {
  title: "Our Partners",
  description: "Meet the global network of partners that power the TELECENTRIX ecosystem.",
};

async function getPartners() {
  return prisma.partner.findMany({
    where: { published: true },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { name: "asc" }],
  });
}

export default async function PartnersPage() {
  const partners = await getPartners();
  const featured = partners.filter((p) => p.featured);
  const categories = [...new Set(partners.map((p) => p.category).filter(Boolean))] as string[];

  return (
    <div>
      <section className="bg-brand-primary py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-brand-accent text-sm font-semibold uppercase tracking-widest mb-3">Our Partners</p>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">A Global Partner Network</h1>
          <p className="text-white/70 text-lg max-w-2xl">
            We collaborate with industry-leading companies to deliver comprehensive solutions for our clients.
          </p>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl font-bold text-brand-primary mb-8">Featured Partners</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map((p) => (
                <div key={p.id} className="bg-brand-bg rounded-xl border-2 border-brand-accent/30 p-6 hover:shadow-md transition-shadow">
                  {p.logo ? (
                    <img src={p.logo} alt={p.name} className="h-12 object-contain mb-4" />
                  ) : (
                    <div className="w-12 h-12 bg-brand-secondary/10 rounded-xl flex items-center justify-center mb-4">
                      <Globe className="w-6 h-6 text-brand-secondary" />
                    </div>
                  )}
                  <h3 className="font-semibold text-brand-primary mb-2">{p.name}</h3>
                  {p.description && <p className="text-sm text-muted-foreground mb-4">{p.description}</p>}
                  {p.website && (
                    <a href={p.website} target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-brand-secondary hover:underline">
                      Visit website <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {categories.map((cat) => {
        const catPartners = partners.filter((p) => p.category === cat && !p.featured);
        if (catPartners.length === 0) return null;
        return (
          <section key={cat} className="py-12 even:bg-brand-bg odd:bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <h2 className="text-xl font-bold text-brand-primary mb-6 capitalize">{cat} Partners</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {catPartners.map((p) => (
                  <div key={p.id} className="bg-white rounded-xl border border-border p-5 hover:shadow-sm transition-shadow">
                    {p.logo ? (
                      <img src={p.logo} alt={p.name} className="h-10 object-contain mb-3" />
                    ) : (
                      <div className="w-10 h-10 bg-brand-secondary/10 rounded-lg flex items-center justify-center mb-3">
                        <Globe className="w-5 h-5 text-brand-secondary" />
                      </div>
                    )}
                    <h3 className="font-medium text-brand-primary text-sm">{p.name}</h3>
                    {p.website && (
                      <a href={p.website} target="_blank" rel="noopener noreferrer"
                        className="text-xs text-brand-secondary hover:underline mt-1 inline-flex items-center gap-1">
                        Website <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      })}

      {partners.length === 0 && (
        <section className="py-20 bg-white text-center">
          <p className="text-muted-foreground">Partner information coming soon.</p>
        </section>
      )}

      <section className="py-20 bg-brand-primary">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Become a Partner</h2>
          <p className="text-white/70 mb-8">Join our growing network of global partners and unlock new business opportunities.</p>
          <Link href="/contact">
            <Button size="xl" variant="accent">Partner With Us <ArrowRight className="w-5 h-5" /></Button>
          </Link>
        </div>
      </section>
    </div>
  );
}

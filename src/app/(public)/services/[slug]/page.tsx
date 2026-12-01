import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { InquiryButton } from "@/components/modules/services/inquiry-button";
import { PRICING_LABELS } from "@/modules/services";
import { PricingType } from "@prisma/client";
import {
  CheckCircle2, ChevronRight, ArrowLeft, Building2,
  Package, Star, HelpCircle,
} from "lucide-react";

async function getService(slug: string) {
  return prisma.service.findUnique({
    where: { slug, active: true },
    include: {
      category: true,
      packages: { where: { active: true }, orderBy: { sortOrder: "asc" } },
    },
  });
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const service = await getService(params.slug);
  if (!service) return { title: "Service Not Found" };
  return {
    title: `${service.name} | TELECENTRIX`,
    description: service.description,
  };
}

export default async function ServiceDetailPage({ params }: { params: { slug: string } }) {
  const service = await getService(params.slug);
  if (!service) notFound();

  const faqs = (service.faqs as { q: string; a: string }[] | null) ?? [];

  return (
    <div>
      {/* Banner / Hero */}
      <section className="bg-brand-primary py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Link href="/services" className="inline-flex items-center gap-1.5 text-white/60 hover:text-white text-sm mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Services
          </Link>
          {service.category && (
            <p className="text-brand-accent text-sm font-semibold uppercase tracking-widest mb-3">
              {service.category.name}
            </p>
          )}
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">{service.name}</h1>
          <p className="text-white/70 text-lg max-w-2xl mb-8">{service.description}</p>
          <div className="flex flex-wrap gap-3">
            <InquiryButton serviceId={service.id} serviceName={service.name} variant="quote" className="bg-brand-accent hover:bg-brand-accent/90 text-white border-0" />
            <InquiryButton serviceId={service.id} serviceName={service.name} variant="consultation" className="border-white/30 text-white hover:bg-white/10" />
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-16">
        {/* Features & Benefits */}
        <div className="grid md:grid-cols-2 gap-10">
          <div>
            <h2 className="text-2xl font-bold text-brand-primary mb-6 flex items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-brand-secondary" /> Key Features
            </h2>
            <ul className="space-y-3">
              {service.features.map((f) => (
                <li key={f} className="flex items-start gap-3">
                  <ChevronRight className="w-4 h-4 text-brand-accent mt-0.5 shrink-0" />
                  <span className="text-foreground">{f}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-brand-primary mb-6 flex items-center gap-2">
              <Star className="w-6 h-6 text-brand-secondary" /> Benefits
            </h2>
            <ul className="space-y-3">
              {service.benefits.map((b) => (
                <li key={b} className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                  <span className="text-foreground">{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Target Industries */}
        {service.targetIndustries.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-brand-primary mb-6 flex items-center gap-2">
              <Building2 className="w-6 h-6 text-brand-secondary" /> Target Industries
            </h2>
            <div className="flex flex-wrap gap-2">
              {service.targetIndustries.map((ind) => (
                <span key={ind} className="px-4 py-2 bg-brand-bg border border-border rounded-full text-sm font-medium text-brand-primary">
                  {ind}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Deliverables */}
        {service.deliverables.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-brand-primary mb-6 flex items-center gap-2">
              <Package className="w-6 h-6 text-brand-secondary" /> What You Get
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {service.deliverables.map((d) => (
                <div key={d} className="flex items-center gap-3 p-4 bg-brand-bg rounded-xl border border-border">
                  <CheckCircle2 className="w-5 h-5 text-brand-secondary shrink-0" />
                  <span className="text-sm font-medium">{d}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Packages */}
        {service.packages.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-brand-primary mb-2">Available Packages</h2>
            <p className="text-muted-foreground mb-8">Choose the package that fits your business needs.</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {service.packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className={`relative rounded-2xl border p-6 flex flex-col ${pkg.popular ? "border-brand-secondary shadow-lg shadow-brand-secondary/10" : "border-border"}`}
                >
                  {pkg.popular && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-secondary text-white text-xs font-bold px-3 py-1 rounded-full">
                      Most Popular
                    </span>
                  )}
                  <h3 className="text-lg font-bold text-brand-primary mb-1">{pkg.name}</h3>
                  {pkg.description && <p className="text-sm text-muted-foreground mb-4">{pkg.description}</p>}
                  <div className="mb-4">
                    <span className="text-sm font-semibold text-brand-secondary">
                      {PRICING_LABELS[pkg.pricingType as PricingType]}
                    </span>
                    {pkg.priceNote && <p className="text-xs text-muted-foreground mt-0.5">{pkg.priceNote}</p>}
                  </div>
                  <ul className="space-y-2 mb-6 flex-1">
                    {pkg.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <InquiryButton
                    serviceId={service.id}
                    serviceName={`${service.name} – ${pkg.name}`}
                    variant="quote"
                    className="w-full"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FAQs */}
        {faqs.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-brand-primary mb-6 flex items-center gap-2">
              <HelpCircle className="w-6 h-6 text-brand-secondary" /> Frequently Asked Questions
            </h2>
            <div className="space-y-4 max-w-3xl">
              {faqs.map((faq, i) => (
                <div key={i} className="border border-border rounded-xl p-5">
                  <p className="font-semibold text-brand-primary mb-2">{faq.q}</p>
                  <p className="text-muted-foreground text-sm">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom CTA */}
      <section className="py-20 bg-brand-secondary">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Get Started?</h2>
          <p className="text-white/70 mb-8">
            Submit an inquiry and our team will respond within 1 business day with a tailored proposal.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <InquiryButton serviceId={service.id} serviceName={service.name} variant="quote" className="bg-white text-brand-primary hover:bg-white/90 border-0" />
            <InquiryButton serviceId={service.id} serviceName={service.name} variant="consultation" className="border-white/30 text-white hover:bg-white/10" />
          </div>
        </div>
      </section>
    </div>
  );
}

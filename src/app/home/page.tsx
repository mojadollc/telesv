import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { SiteNav } from "@/components/website/site-nav";
import { SiteFooter } from "@/components/website/site-footer";
import { ContactForm } from "@/components/website/contact-form";
import { prisma } from "@/lib/prisma";
import {
  ArrowRight, ChevronRight, Globe, Shield, Zap, Users,
  Headphones, Sun, Star, Building2, Phone, Mail,
  CheckCircle2, Calendar, MapPin,
} from "lucide-react";

export const metadata: Metadata = {
  title: "TELECENTRIX – Connecting Businesses. Empowering People.",
  description: "World-class BPO services, solar energy solutions, talent recruitment, and enterprise technology — all from one integrated platform.",
  openGraph: {
    title: "TELECENTRIX – Connecting Businesses. Empowering People.",
    description: "BPO · Business Solutions · Client Partnerships · Talent",
    url: "https://telecntrx.payroo.xyz/home",
  },
};

async function getHomeData() {
  const [services, testimonials, events, jobs, settings] = await Promise.all([
    prisma.service.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" }, take: 6 }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 4 }),
    prisma.event.findMany({
      where: { published: true, status: { in: ["PUBLISHED", "COMPLETED"] } },
      orderBy: { startDate: "desc" },
      take: 4,
    }),
    prisma.job.findMany({ where: { published: true }, orderBy: { createdAt: "desc" }, take: 3 }),
    prisma.siteSettings.findMany({ where: { key: { in: ["hero", "stats", "why_us"] } } }),
  ]);
  const settingsMap: Record<string, any> = {};
  settings.forEach((s) => { settingsMap[s.key] = s.value; });
  return { services, testimonials, events, jobs, settings: settingsMap };
}

const serviceIcons: Record<string, any> = {
  "customer-support": Headphones,
  "technical-support": Zap,
  "sales-lead-gen": Building2,
  "back-office": Globe,
  "solar-solutions": Sun,
  "talent-recruitment": Star,
};

const defaultStats = [
  { label: "Enterprise Clients", value: "200+" },
  { label: "Countries Served", value: "15+" },
  { label: "Agents Deployed", value: "1,000+" },
  { label: "Uptime SLA", value: "99.9%" },
];

export default async function HomePage() {
  const { services, testimonials, events, jobs } = await getHomeData();
  const upcomingEvents = events.filter((e) => e.status === "PUBLISHED");
  const pastEvents = events.filter((e) => e.status === "COMPLETED");

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <SiteNav />
      <main className="flex-1">

        {/* ── HERO ── */}
        <section className="relative bg-brand-primary overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-brand-secondary/40 via-transparent to-transparent" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-brand-accent/10 via-transparent to-transparent" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-24 md:py-36">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 text-white/80 text-sm mb-6">
                <span className="w-2 h-2 rounded-full bg-brand-accent animate-pulse" />
                International BPO & Business Solutions Platform
              </div>
              <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight mb-6">
                Connecting Businesses.<br />
                <span className="text-brand-accent">Empowering People.</span>
              </h1>
              <p className="text-white/70 text-lg md:text-xl mb-10 max-w-2xl">
                TELECENTRIX delivers world-class BPO services, solar energy solutions, talent recruitment, and enterprise technology — all from one integrated platform.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/contact">
                  <Button size="xl" variant="accent">
                    Start a Partnership <ArrowRight className="w-5 h-5" />
                  </Button>
                </Link>
                <Link href="/services">
                  <Button size="xl" variant="outline" className="border-white/30 text-white hover:bg-white/10 hover:text-white">
                    Explore Services
                  </Button>
                </Link>
              </div>
            </div>
          </div>
          {/* Stats bar */}
          <div className="relative border-t border-white/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-6">
              {defaultStats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                  <p className="text-white/50 text-sm mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── COMPANY INTRO ── */}
        <section className="py-20 bg-brand-bg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <p className="text-brand-secondary text-sm font-semibold uppercase tracking-widest mb-3">Who We Are</p>
                <h2 className="text-3xl md:text-4xl font-bold text-brand-primary mb-6">
                  A Global BPO & Business Solutions Partner
                </h2>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  TELECENTRIX is a full-service business process outsourcing company delivering measurable results for enterprises worldwide. From customer support to solar energy, talent acquisition to back-office operations — we power your business growth.
                </p>
                <p className="text-muted-foreground mb-8 leading-relaxed">
                  Our integrated platform connects every aspect of your business operations, giving you real-time visibility and control across all departments and campaigns.
                </p>
                <Link href="/about">
                  <Button variant="outline">
                    Learn About Us <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
              <div className="bg-brand-primary rounded-2xl p-8 text-white space-y-4">
                <h3 className="text-xl font-bold mb-6">Platform Modules</h3>
                {[
                  { icon: Building2, label: "CRM & Client Management" },
                  { icon: Headphones, label: "BPO Campaign Operations" },
                  { icon: Sun, label: "Solar Client & Partner Portal" },
                  { icon: Star, label: "8Star Talent Recruitment" },
                  { icon: Users, label: "Employee & Workforce Management" },
                  { icon: Zap, label: "Events & Appointment Booking" },
                ].map((mod) => (
                  <div key={mod.label} className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center shrink-0">
                      <mod.icon className="w-4 h-4 text-brand-accent" />
                    </div>
                    <span className="text-white/80 text-sm">{mod.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── BPO SERVICES ── */}
        <section id="services" className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-12">
              <p className="text-brand-secondary text-sm font-semibold uppercase tracking-widest mb-3">What We Offer</p>
              <h2 className="text-3xl md:text-4xl font-bold text-brand-primary">End-to-End Business Solutions</h2>
              <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">
                From customer support to solar energy, talent acquisition to back-office operations — we power your business growth.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service) => {
                const Icon = serviceIcons[service.slug] ?? Headphones;
                return (
                  <div key={service.id}
                    className="bg-brand-bg rounded-xl border border-border p-6 hover:shadow-lg hover:border-brand-accent/30 transition-all group">
                    <div className="w-12 h-12 bg-brand-primary/5 rounded-xl flex items-center justify-center mb-4 group-hover:bg-brand-secondary/10 transition-colors">
                      <Icon className="w-6 h-6 text-brand-secondary" />
                    </div>
                    <h3 className="font-semibold text-brand-primary mb-2">{service.name}</h3>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{service.description}</p>
                    <ul className="space-y-1.5">
                      {service.features.slice(0, 3).map((f) => (
                        <li key={f} className="flex items-center gap-2 text-xs text-muted-foreground">
                          <ChevronRight className="w-3 h-3 text-brand-accent shrink-0" />{f}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
            <div className="text-center mt-10">
              <Link href="/services">
                <Button variant="outline" size="lg">View All Services <ArrowRight className="w-4 h-4" /></Button>
              </Link>
            </div>
          </div>
        </section>

        {/* ── WHY TELECENTRIX ── */}
        <section className="py-20 bg-brand-bg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-12">
              <p className="text-brand-secondary text-sm font-semibold uppercase tracking-widest mb-3">Why Choose Us</p>
              <h2 className="text-3xl md:text-4xl font-bold text-brand-primary">Built for Enterprise. Designed for Growth.</h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { icon: Globe, title: "Global Reach", desc: "Operations across 15+ countries with multilingual support capabilities." },
                { icon: Shield, title: "Enterprise Security", desc: "ISO-compliant infrastructure with end-to-end data protection." },
                { icon: Zap, title: "Rapid Deployment", desc: "Go live in days, not months, with our modular platform architecture." },
                { icon: Users, title: "Dedicated Teams", desc: "Skilled agents and specialists assigned exclusively to your campaigns." },
              ].map((item) => (
                <div key={item.title} className="bg-white rounded-xl border border-border p-6 text-center hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-brand-secondary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <item.icon className="w-6 h-6 text-brand-secondary" />
                  </div>
                  <h3 className="font-semibold text-brand-primary mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── SOLAR FEATURE ── */}
        <section className="py-20 bg-brand-primary overflow-hidden relative">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_right,_var(--tw-gradient-stops))] from-brand-secondary/30 via-transparent to-transparent" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 text-white/80 text-sm mb-6">
                  <Sun className="w-4 h-4 text-brand-accent" /> Solar Energy Partner Program
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                  Power Your Future with Solar Energy
                </h2>
                <p className="text-white/70 mb-8 leading-relaxed">
                  Join our solar partner network and offer residential and commercial solar installation services. Our platform manages leads, proposals, installations, and client portals end-to-end.
                </p>
                <div className="space-y-3 mb-8">
                  {["Lead management & CRM", "Automated proposal generation", "Installation tracking", "Client self-service portal"].map((f) => (
                    <div key={f} className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-brand-accent shrink-0" />
                      <span className="text-white/80 text-sm">{f}</span>
                    </div>
                  ))}
                </div>
                <Link href="/solar">
                  <Button variant="accent" size="lg">
                    Explore Solar Program <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Solar Partners", value: "50+" },
                  { label: "Installations", value: "2,000+" },
                  { label: "kW Installed", value: "8.5MW" },
                  { label: "Client Satisfaction", value: "98%" },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white/10 rounded-xl p-6 text-center">
                    <p className="text-3xl font-bold text-brand-accent">{stat.value}</p>
                    <p className="text-white/60 text-sm mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── EVENTS ── */}
        {(upcomingEvents.length > 0 || pastEvents.length > 0) && (
          <section className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="text-center mb-12">
                <p className="text-brand-secondary text-sm font-semibold uppercase tracking-widest mb-3">Events</p>
                <h2 className="text-3xl md:text-4xl font-bold text-brand-primary">Connect & Collaborate</h2>
              </div>
              {upcomingEvents.length > 0 && (
                <div className="mb-10">
                  <h3 className="text-lg font-semibold text-brand-primary mb-4">Upcoming Events</h3>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {upcomingEvents.slice(0, 3).map((event) => (
                      <div key={event.id} className="bg-brand-bg rounded-xl border border-border overflow-hidden hover:shadow-md transition-shadow">
                        {event.bannerImage && (
                          <div className="h-40 bg-brand-primary/10 overflow-hidden">
                            <img src={event.bannerImage} alt={event.title} className="w-full h-full object-cover" />
                          </div>
                        )}
                        <div className="p-5">
                          <div className="flex items-center gap-2 text-xs text-brand-secondary mb-2">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(event.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                          </div>
                          <h4 className="font-semibold text-brand-primary mb-1 line-clamp-2">{event.title}</h4>
                          {event.venue && (
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                              <MapPin className="w-3 h-3" />{event.venue}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="text-center">
                <Link href="/events">
                  <Button variant="outline">View All Events <ArrowRight className="w-4 h-4" /></Button>
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* ── 8STAR TALENT ── */}
        <section className="py-20 bg-brand-bg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="bg-gradient-to-r from-brand-primary to-brand-secondary rounded-2xl p-10 md:p-14 text-white">
              <div className="grid md:grid-cols-2 gap-10 items-center">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Star className="w-6 h-6 text-brand-accent" />
                    <span className="text-brand-accent font-semibold">8Star Talent</span>
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold mb-4">
                    Find Your Next Opportunity
                  </h2>
                  <p className="text-white/70 mb-8 leading-relaxed">
                    Join thousands of professionals who have launched their careers through TELECENTRIX. We connect top talent with leading BPO companies and enterprises worldwide.
                  </p>
                  <div className="flex flex-wrap gap-4">
                    <Link href="/careers">
                      <Button variant="accent" size="lg">Browse Open Roles <ArrowRight className="w-4 h-4" /></Button>
                    </Link>
                    <Link href="/talent">
                      <Button variant="outline" className="border-white/30 text-white hover:bg-white/10 hover:text-white" size="lg">
                        Learn More
                      </Button>
                    </Link>
                  </div>
                </div>
                <div className="space-y-3">
                  {jobs.length > 0 ? jobs.map((job) => (
                    <div key={job.id} className="bg-white/10 rounded-xl p-4 hover:bg-white/15 transition-colors">
                      <p className="font-semibold text-white">{job.title}</p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-white/60">
                        {job.department && <span>{job.department}</span>}
                        {job.location && <span>· {job.location}</span>}
                        <span>· {job.type.replace(/_/g, " ")}</span>
                      </div>
                    </div>
                  )) : (
                    <div className="bg-white/10 rounded-xl p-6 text-center text-white/60">
                      <p>New positions opening soon.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── TESTIMONIALS ── */}
        {testimonials.length > 0 && (
          <section className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="text-center mb-12">
                <p className="text-brand-secondary text-sm font-semibold uppercase tracking-widest mb-3">Testimonials</p>
                <h2 className="text-3xl md:text-4xl font-bold text-brand-primary">What Our Clients Say</h2>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {testimonials.map((t) => (
                  <div key={t.id} className="bg-brand-bg rounded-xl border border-border p-6">
                    <div className="flex gap-0.5 mb-4">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">"{t.content}"</p>
                    <div className="flex items-center gap-3">
                      {t.avatar ? (
                        <img src={t.avatar} alt={t.name} className="w-9 h-9 rounded-full object-cover" />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-brand-secondary/10 flex items-center justify-center text-brand-secondary font-bold text-sm">
                          {t.name[0]}
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-semibold text-brand-primary">{t.name}</p>
                        {(t.title || t.company) && (
                          <p className="text-xs text-muted-foreground">{[t.title, t.company].filter(Boolean).join(", ")}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── CONTACT CTA ── */}
        <section id="contact" className="py-20 bg-brand-bg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid md:grid-cols-2 gap-12 items-start">
              <div>
                <p className="text-brand-secondary text-sm font-semibold uppercase tracking-widest mb-3">Get In Touch</p>
                <h2 className="text-3xl md:text-4xl font-bold text-brand-primary mb-4">
                  Ready to Transform Your Business?
                </h2>
                <p className="text-muted-foreground mb-8 leading-relaxed">
                  Join hundreds of enterprises that trust TELECENTRIX to power their operations. Tell us about your needs and we'll get back to you within 24 hours.
                </p>
                <div className="space-y-4">
                  <a href="mailto:admin@telecntrx.payroo.xyz" className="flex items-center gap-3 text-muted-foreground hover:text-brand-primary transition-colors">
                    <div className="w-10 h-10 bg-brand-secondary/10 rounded-xl flex items-center justify-center shrink-0">
                      <Mail className="w-5 h-5 text-brand-secondary" />
                    </div>
                    <span className="text-sm">admin@telecntrx.payroo.xyz</span>
                  </a>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <div className="w-10 h-10 bg-brand-secondary/10 rounded-xl flex items-center justify-center shrink-0">
                      <Globe className="w-5 h-5 text-brand-secondary" />
                    </div>
                    <span className="text-sm">telecntrx.payroo.xyz</span>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-border p-8 shadow-sm">
                <ContactForm />
              </div>
            </div>
          </div>
        </section>

      </main>
      <SiteFooter />
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";
import { JOB_CATEGORY_LABELS } from "@/modules/talent";
import { ArrowRight, Star, Users, Globe, Award, CheckCircle2, Briefcase, Megaphone } from "lucide-react";

export const metadata: Metadata = {
  title: "8Star Talent – TELECENTRIX Recruitment",
  description: "8Star Talent is TELECENTRIX's dedicated recruitment division. Find BPO careers and connect with top talent.",
};

async function getData() {
  const [jobs, announcements] = await Promise.all([
    prisma.job.findMany({
      where: { published: true, status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { _count: { select: { applications: true } } },
    }),
    prisma.recruitmentAnnouncement.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
      take: 3,
      include: { job: { select: { title: true, slug: true } } },
    }),
  ]);
  return { jobs, announcements };
}

export default async function EightStarTalentPage() {
  const { jobs, announcements } = await getData();

  const categories = [...new Set(jobs.map((j) => j.category))];

  return (
    <div>
      {/* Hero */}
      <section className="bg-brand-primary py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-brand-secondary/30 via-transparent to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-2 mb-5">
            <Star className="w-6 h-6 text-brand-accent" />
            <span className="text-brand-accent font-semibold text-sm uppercase tracking-widest">8Star Talent</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 max-w-3xl">
            World-Class Talent.<br /><span className="text-brand-accent">Delivered at Scale.</span>
          </h1>
          <p className="text-white/70 text-lg max-w-2xl mb-10">
            TELECENTRIX's dedicated recruitment division — connecting enterprises with pre-vetted BPO professionals, and connecting job seekers with career-defining opportunities.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/8star-talent/jobs">
              <Button size="lg" variant="accent">Browse Open Roles <ArrowRight className="w-4 h-4" /></Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 hover:text-white">
                Hire Talent
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-white border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { icon: Users, value: "5,000+", label: "Candidates Placed" },
              { icon: Globe, value: "15+", label: "Countries" },
              { icon: Award, value: "98%", label: "Client Satisfaction" },
              { icon: Briefcase, value: `${jobs.length}+`, label: "Open Positions" },
            ].map((s) => (
              <div key={s.label}>
                <s.icon className="w-7 h-7 text-brand-secondary mx-auto mb-2" />
                <p className="text-2xl font-bold text-brand-primary">{s.value}</p>
                <p className="text-sm text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Announcements */}
      {announcements.length > 0 && (
        <section className="py-12 bg-brand-bg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-center gap-2 mb-6">
              <Megaphone className="w-5 h-5 text-brand-secondary" />
              <h2 className="text-xl font-bold text-brand-primary">Recruitment Announcements</h2>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              {announcements.map((a) => (
                <div key={a.id} className="bg-white rounded-xl border border-border p-5">
                  <p className="font-semibold text-brand-primary mb-2">{a.title}</p>
                  <p className="text-sm text-muted-foreground line-clamp-3">{a.body}</p>
                  {a.job && (
                    <Link href={`/8star-talent/jobs/${a.job.slug}`} className="text-xs text-brand-secondary mt-2 inline-flex items-center gap-1">
                      View Job <ArrowRight className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Job Categories */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <p className="text-brand-secondary text-sm font-semibold uppercase tracking-widest mb-3">Opportunities</p>
            <h2 className="text-3xl font-bold text-brand-primary">Job Categories</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
            {Object.entries(JOB_CATEGORY_LABELS).filter(([k]) => k !== "OTHER").map(([key, label]) => {
              const count = jobs.filter((j) => j.category === key).length;
              return (
                <Link key={key} href={`/8star-talent/jobs?category=${key}`}>
                  <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-brand-bg hover:border-brand-secondary/40 hover:shadow-sm transition-all">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-brand-secondary/10 rounded-lg flex items-center justify-center">
                        <Briefcase className="w-4 h-4 text-brand-secondary" />
                      </div>
                      <span className="font-medium text-brand-primary text-sm">{label}</span>
                    </div>
                    {count > 0 && (
                      <span className="text-xs font-semibold text-brand-secondary bg-brand-secondary/10 px-2 py-0.5 rounded-full">{count}</span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
          <div className="text-center">
            <Link href="/8star-talent/jobs">
              <Button size="lg">View All Open Positions <ArrowRight className="w-4 h-4" /></Button>
            </Link>
          </div>
        </div>
      </section>

      {/* For Employers */}
      <section className="py-16 bg-brand-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-brand-secondary text-sm font-semibold uppercase tracking-widest mb-3">For Employers</p>
              <h2 className="text-3xl font-bold text-brand-primary mb-4">Find the Right People, Fast</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Our talent acquisition team handles everything from sourcing and screening to placement and onboarding. We deliver qualified candidates in days, not weeks.
              </p>
              <div className="space-y-3 mb-8">
                {["Pre-vetted candidate pool", "Role-specific assessments", "Background verification", "Onboarding support", "Replacement guarantee"].map((f) => (
                  <div key={f} className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-brand-secondary shrink-0" />
                    <span className="text-sm text-muted-foreground">{f}</span>
                  </div>
                ))}
              </div>
              <Link href="/contact">
                <Button>Request Talent <ArrowRight className="w-4 h-4" /></Button>
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {Object.entries(JOB_CATEGORY_LABELS).slice(0, 6).map(([, label]) => (
                <div key={label} className="bg-white rounded-xl border border-border p-4 text-center">
                  <p className="text-xs font-medium text-brand-primary leading-tight">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <p className="text-brand-secondary text-sm font-semibold uppercase tracking-widest mb-3">For Job Seekers</p>
            <h2 className="text-3xl font-bold text-brand-primary">How to Apply</h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { step: "01", title: "Browse & Apply", desc: "Find a role that matches your skills and submit your application online in minutes." },
              { step: "02", title: "Get Assessed", desc: "Our recruiters review your profile and invite shortlisted candidates for interviews." },
              { step: "03", title: "Get Hired", desc: "Receive your offer and start your new career with full onboarding support." },
            ].map((s) => (
              <div key={s.step} className="bg-brand-bg rounded-xl border border-border p-6 text-center">
                <div className="w-12 h-12 bg-brand-primary rounded-xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-white font-bold text-sm">{s.step}</span>
                </div>
                <h3 className="font-semibold text-brand-primary mb-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

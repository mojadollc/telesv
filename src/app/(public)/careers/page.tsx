import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/prisma";
import { ArrowRight, Star, MapPin, Clock, Briefcase, Search } from "lucide-react";

export const metadata: Metadata = {
  title: "Careers – 8Star Talent",
  description: "Explore career opportunities at TELECENTRIX. Join our team of BPO professionals, solar specialists, and technology experts.",
};

async function getJobs() {
  return prisma.job.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { applications: true } } },
  });
}

const jobTypeColors: Record<string, any> = {
  FULL_TIME: "success",
  PART_TIME: "secondary",
  CONTRACT: "warning",
  INTERNSHIP: "accent",
  REMOTE: "default",
};

export default async function CareersPage() {
  const jobs = await getJobs();
  const departments = [...new Set(jobs.map((j) => j.department).filter(Boolean))] as string[];

  return (
    <div>
      <section className="bg-brand-primary py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-brand-secondary/30 via-transparent to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-2 mb-4">
            <Star className="w-5 h-5 text-brand-accent" />
            <span className="text-brand-accent font-semibold text-sm uppercase tracking-widest">8Star Talent</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Build Your Career With Us</h1>
          <p className="text-white/70 text-lg max-w-2xl">
            Join a team of passionate professionals delivering world-class BPO services, solar solutions, and enterprise technology.
          </p>
        </div>
      </section>

      {/* Why Join */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-brand-primary">Why Join TELECENTRIX?</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: "Growth Opportunities", desc: "Clear career paths and continuous learning programs." },
              { title: "Competitive Pay", desc: "Market-leading salaries and performance bonuses." },
              { title: "Global Exposure", desc: "Work with international clients across 15+ countries." },
              { title: "Great Culture", desc: "Inclusive, collaborative, and innovation-driven workplace." },
            ].map((item) => (
              <div key={item.title} className="bg-brand-bg rounded-xl border border-border p-5 text-center">
                <h3 className="font-semibold text-brand-primary mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Job Listings */}
      <section className="py-16 bg-brand-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-brand-primary">
              Open Positions {jobs.length > 0 && <span className="text-brand-secondary">({jobs.length})</span>}
            </h2>
          </div>

          {jobs.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border border-border">
              <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No open positions at this time. Check back soon!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => (
                <div key={job.id} className="bg-white rounded-xl border border-border p-6 hover:shadow-md transition-shadow">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <Badge variant={jobTypeColors[job.type] ?? "default"}>
                          {job.type.replace(/_/g, " ")}
                        </Badge>
                        {job.department && <Badge variant="outline">{job.department}</Badge>}
                      </div>
                      <h3 className="text-lg font-bold text-brand-primary mb-1">{job.title}</h3>
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        {job.location && (
                          <span className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5" />{job.location}
                          </span>
                        )}
                        {job.closingDate && (
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            Closes {new Date(job.closingDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                          </span>
                        )}
                        {job.salaryMin && job.salaryMax && (
                          <span className="font-medium text-brand-primary">
                            ${job.salaryMin.toLocaleString()} – ${job.salaryMax.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                    <Link href="/contact" className="shrink-0">
                      <Button size="sm">Apply Now <ArrowRight className="w-4 h-4" /></Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-20 bg-brand-secondary">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Don't See the Right Role?</h2>
          <p className="text-white/70 mb-8">Send us your CV and we'll keep you in mind for future opportunities.</p>
          <Link href="/contact">
            <Button size="xl" className="bg-white text-brand-primary hover:bg-white/90">
              Send Your CV <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}

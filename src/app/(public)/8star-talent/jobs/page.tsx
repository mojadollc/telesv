import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/prisma";
import { JOB_CATEGORY_LABELS, JOB_TYPE_LABELS, WORK_MODE_LABELS, EXPERIENCE_LEVEL_LABELS } from "@/modules/talent";
import { JobCategory, WorkMode } from "@prisma/client";
import { ArrowRight, MapPin, Clock, Briefcase, Star } from "lucide-react";
import { JobSearchClient } from "@/components/modules/talent/job-search-client";

export const metadata: Metadata = {
  title: "Job Listings – 8Star Talent",
  description: "Browse open BPO career opportunities at TELECENTRIX 8Star Talent.",
};

async function getJobs(category?: string) {
  const where: any = { published: true, status: "PUBLISHED" };
  if (category) where.category = category;
  return prisma.job.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { applications: true } } },
  });
}

type Props = { searchParams: { category?: string; q?: string } };

export default async function JobListingsPage({ searchParams }: Props) {
  const jobs = await getJobs(searchParams.category);

  return (
    <div>
      <section className="bg-brand-primary py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-2 mb-3">
            <Star className="w-5 h-5 text-brand-accent" />
            <span className="text-brand-accent text-sm font-semibold uppercase tracking-widest">8Star Talent</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Open Positions</h1>
          <p className="text-white/70">Find your next career opportunity with TELECENTRIX.</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar filters */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-border p-5 sticky top-6">
              <h3 className="font-semibold text-brand-primary mb-4">Filter by Category</h3>
              <div className="space-y-1">
                <Link href="/8star-talent/jobs" className={`block px-3 py-2 rounded-lg text-sm transition-colors ${!searchParams.category ? "bg-brand-primary text-white" : "text-muted-foreground hover:bg-brand-bg"}`}>
                  All Categories
                </Link>
                {Object.entries(JOB_CATEGORY_LABELS).map(([key, label]) => (
                  <Link key={key} href={`/8star-talent/jobs?category=${key}`}
                    className={`block px-3 py-2 rounded-lg text-sm transition-colors ${searchParams.category === key ? "bg-brand-primary text-white" : "text-muted-foreground hover:bg-brand-bg"}`}>
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Job list */}
          <div className="lg:col-span-3">
            <JobSearchClient jobs={jobs as any} initialQuery={searchParams.q} />
          </div>
        </div>
      </div>
    </div>
  );
}

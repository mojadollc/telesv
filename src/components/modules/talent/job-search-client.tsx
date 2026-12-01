"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { JOB_CATEGORY_LABELS, JOB_TYPE_LABELS, WORK_MODE_LABELS } from "@/modules/talent";
import { formatDate } from "@/lib/utils";
import { Search, MapPin, Clock, ArrowRight, Briefcase, Users } from "lucide-react";

const JOB_TYPE_COLORS: Record<string, string> = {
  FULL_TIME: "bg-green-100 text-green-700",
  PART_TIME: "bg-blue-100 text-blue-700",
  CONTRACT: "bg-amber-100 text-amber-700",
  INTERNSHIP: "bg-purple-100 text-purple-700",
  REMOTE: "bg-teal-100 text-teal-700",
};

export function JobSearchClient({ jobs, initialQuery }: { jobs: any[]; initialQuery?: string }) {
  const [search, setSearch] = useState(initialQuery ?? "");

  const filtered = jobs.filter((j) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      j.title.toLowerCase().includes(q) ||
      j.location?.toLowerCase().includes(q) ||
      j.skills?.some((s: string) => s.toLowerCase().includes(q)) ||
      JOB_CATEGORY_LABELS[j.category as keyof typeof JOB_CATEGORY_LABELS]?.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search by title, skill, or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <p className="text-sm text-muted-foreground mb-4">{filtered.length} position{filtered.length !== 1 ? "s" : ""} found</p>

      {filtered.length === 0 ? (
        <EmptyState icon={Briefcase} title="No positions found" description="Try adjusting your search or browse all categories." />
      ) : (
        <div className="space-y-4">
          {filtered.map((job) => (
            <div key={job.id} className="bg-white rounded-xl border border-border p-6 hover:shadow-md transition-shadow">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${JOB_TYPE_COLORS[job.type] ?? "bg-gray-100 text-gray-600"}`}>
                      {JOB_TYPE_LABELS[job.type as keyof typeof JOB_TYPE_LABELS]}
                    </span>
                    <Badge variant="outline" className="text-xs">{WORK_MODE_LABELS[job.workMode as keyof typeof WORK_MODE_LABELS]}</Badge>
                    <Badge variant="outline" className="text-xs">{JOB_CATEGORY_LABELS[job.category as keyof typeof JOB_CATEGORY_LABELS]}</Badge>
                  </div>
                  <h3 className="text-lg font-bold text-brand-primary mb-1">{job.title}</h3>
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-3">
                    {job.location && <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{job.location}</span>}
                    {job.closingDate && (
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        Closes {new Date(job.closingDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </span>
                    )}
                    {job.salaryMin && job.salaryMax && (
                      <span className="font-medium text-brand-primary">
                        {job.salaryCurrency} {job.salaryMin.toLocaleString()} – {job.salaryMax.toLocaleString()}
                      </span>
                    )}
                    <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" />{job._count.applications} applicants</span>
                  </div>
                  {job.skills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {job.skills.slice(0, 5).map((s: string) => (
                        <span key={s} className="px-2 py-0.5 bg-brand-bg rounded-full text-xs text-muted-foreground border border-border">{s}</span>
                      ))}
                    </div>
                  )}
                </div>
                <Link href={`/8star-talent/jobs/${job.slug}`} className="shrink-0">
                  <Button size="sm">Apply Now <ArrowRight className="w-4 h-4" /></Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { JOB_CATEGORY_LABELS, JOB_TYPE_LABELS, WORK_MODE_LABELS, EXPERIENCE_LEVEL_LABELS } from "@/modules/talent";
import { Badge } from "@/components/ui/badge";
import { JobApplicationForm } from "@/components/modules/talent/job-application-form";
import { MapPin, Clock, Users, Briefcase, Star } from "lucide-react";
import Link from "next/link";

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const job = await prisma.job.findUnique({ where: { slug: params.slug }, select: { title: true } });
  return { title: job ? `${job.title} – 8Star Talent` : "Job" };
}

export default async function JobDetailPublicPage({ params }: Props) {
  const job = await prisma.job.findUnique({
    where: { slug: params.slug, published: true },
    include: { _count: { select: { applications: true } } },
  });

  if (!job) notFound();

  const isClosed = job.status === "CLOSED" || job.status === "PAUSED" ||
    (job.closingDate && new Date() > job.closingDate);

  return (
    <div>
      <div className="bg-brand-primary py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-2 mb-3 text-brand-accent text-sm">
            <Star className="w-4 h-4" />
            <Link href="/8star-talent" className="hover:underline">8Star Talent</Link>
            <span>/</span>
            <Link href="/8star-talent/jobs" className="hover:underline">Jobs</Link>
          </div>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Badge variant="secondary">{JOB_CATEGORY_LABELS[job.category]}</Badge>
            <Badge variant="secondary">{JOB_TYPE_LABELS[job.type]}</Badge>
            <Badge variant="secondary">{WORK_MODE_LABELS[job.workMode]}</Badge>
            <Badge variant="secondary">{EXPERIENCE_LEVEL_LABELS[job.experienceLevel]}</Badge>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">{job.title}</h1>
          <div className="flex flex-wrap gap-4 text-white/70 text-sm">
            {job.location && <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" />{job.location}</span>}
            {job.closingDate && (
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                Closes {new Date(job.closingDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
              </span>
            )}
            {job.salaryMin && job.salaryMax && (
              <span className="flex items-center gap-1.5">
                <Briefcase className="w-4 h-4" />
                {job.salaryCurrency} {job.salaryMin.toLocaleString()} – {job.salaryMax.toLocaleString()}
              </span>
            )}
            <span className="flex items-center gap-1.5"><Users className="w-4 h-4" />{job._count.applications} applicants</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Job details */}
          <div className="lg:col-span-2 space-y-8">
            <div>
              <h2 className="text-xl font-bold text-brand-primary mb-3">About This Role</h2>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{job.description}</p>
            </div>

            {job.responsibilities.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-brand-primary mb-3">Responsibilities</h2>
                <ul className="space-y-2">
                  {job.responsibilities.map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-muted-foreground text-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-secondary mt-2 shrink-0" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {job.requirements.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-brand-primary mb-3">Requirements</h2>
                <ul className="space-y-2">
                  {job.requirements.map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-muted-foreground text-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-secondary mt-2 shrink-0" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {job.benefits.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-brand-primary mb-3">Benefits</h2>
                <ul className="space-y-2">
                  {job.benefits.map((b, i) => (
                    <li key={i} className="flex items-start gap-2 text-muted-foreground text-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 shrink-0" />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {job.skills.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-brand-primary mb-3">Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((s) => (
                    <span key={s} className="px-3 py-1 bg-brand-bg rounded-full text-sm text-muted-foreground border border-border">{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Application form */}
          <div>
            <div className="sticky top-6">
              <div className="bg-white rounded-2xl border border-border p-6 shadow-sm">
                {isClosed ? (
                  <div className="text-center py-4">
                    <p className="font-semibold text-brand-primary">Applications Closed</p>
                    <p className="text-sm text-muted-foreground mt-1">This position is no longer accepting applications.</p>
                    <Link href="/8star-talent/jobs" className="block mt-4">
                      <span className="text-sm text-brand-secondary hover:underline">Browse other positions →</span>
                    </Link>
                  </div>
                ) : (
                  <JobApplicationForm jobId={job.id} jobTitle={job.title} />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

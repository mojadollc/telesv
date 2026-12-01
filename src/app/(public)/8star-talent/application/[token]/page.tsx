import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { APPLICATION_STATUS_LABELS, APPLICATION_STATUS_COLORS, INTERVIEW_TYPE_LABELS, JOB_CATEGORY_LABELS } from "@/modules/talent";
import { formatDate } from "@/lib/utils";
import { CheckCircle, Clock, Calendar, Briefcase, Star } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = { title: "My Application – 8Star Talent" };

type Props = { params: { token: string } };

const STATUS_STEPS = [
  "SUBMITTED", "UNDER_REVIEW", "SHORTLISTED",
  "INTERVIEW_SCHEDULED", "ASSESSMENT", "SELECTED", "OFFER_SENT", "HIRED",
];

export default async function ApplicationStatusPage({ params }: Props) {
  const candidate = await prisma.candidate.findUnique({
    where: { accessToken: params.token },
    select: {
      firstName: true, lastName: true, email: true, refNumber: true,
      applications: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true, refNumber: true, status: true, submittedAt: true,
          reviewedAt: true, shortlistedAt: true,
          job: { select: { title: true, category: true, location: true, type: true, workMode: true } },
          interviews: {
            where: { status: { in: ["SCHEDULED", "CONFIRMED"] } },
            orderBy: { scheduledAt: "asc" },
            select: { id: true, type: true, scheduledAt: true, durationMins: true, location: true, meetingUrl: true, status: true },
          },
        },
      },
    },
  });

  if (!candidate) notFound();

  return (
    <div className="min-h-screen bg-brand-bg py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-2 mb-6 text-brand-secondary text-sm">
          <Star className="w-4 h-4" />
          <Link href="/8star-talent" className="hover:underline">8Star Talent</Link>
          <span>/</span>
          <span>My Applications</span>
        </div>

        <div className="bg-white rounded-2xl border border-border p-6 mb-6">
          <h1 className="text-xl font-bold text-brand-primary mb-1">
            {candidate.firstName} {candidate.lastName}
          </h1>
          <p className="text-sm text-muted-foreground">{candidate.email} · {candidate.refNumber}</p>
        </div>

        {candidate.applications.length === 0 ? (
          <div className="bg-white rounded-2xl border border-border p-8 text-center">
            <Briefcase className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="font-semibold text-brand-primary">No applications found</p>
            <Link href="/8star-talent/jobs" className="text-sm text-brand-secondary mt-2 inline-block hover:underline">Browse open positions →</Link>
          </div>
        ) : (
          <div className="space-y-6">
            {candidate.applications.map((app) => {
              const stepIndex = STATUS_STEPS.indexOf(app.status);
              const isTerminal = ["HIRED", "REJECTED", "WITHDRAWN"].includes(app.status);

              return (
                <div key={app.id} className="bg-white rounded-2xl border border-border overflow-hidden">
                  <div className="p-5 border-b border-border">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-bold text-brand-primary">{app.job.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {JOB_CATEGORY_LABELS[app.job.category as keyof typeof JOB_CATEGORY_LABELS]}
                          {app.job.location ? ` · ${app.job.location}` : ""}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5 font-mono">{app.refNumber}</p>
                      </div>
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium shrink-0 ${APPLICATION_STATUS_COLORS[app.status as keyof typeof APPLICATION_STATUS_COLORS]}`}>
                        {APPLICATION_STATUS_LABELS[app.status as keyof typeof APPLICATION_STATUS_LABELS]}
                      </span>
                    </div>
                  </div>

                  {/* Progress tracker */}
                  {!isTerminal && (
                    <div className="px-5 py-4 border-b border-border">
                      <div className="flex items-center gap-1 overflow-x-auto pb-1">
                        {STATUS_STEPS.slice(0, 6).map((s, i) => {
                          const done = i <= stepIndex;
                          const current = i === stepIndex;
                          return (
                            <div key={s} className="flex items-center gap-1 shrink-0">
                              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${done ? "bg-brand-secondary text-white" : "bg-border text-muted-foreground"} ${current ? "ring-2 ring-brand-secondary ring-offset-1" : ""}`}>
                                {done ? <CheckCircle className="w-3.5 h-3.5" /> : i + 1}
                              </div>
                              {i < 5 && <div className={`w-6 h-0.5 ${i < stepIndex ? "bg-brand-secondary" : "bg-border"}`} />}
                            </div>
                          );
                        })}
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        Applied {formatDate(new Date(app.submittedAt))}
                        {app.reviewedAt ? ` · Reviewed ${formatDate(new Date(app.reviewedAt))}` : ""}
                      </p>
                    </div>
                  )}

                  {/* Upcoming interviews */}
                  {app.interviews.length > 0 && (
                    <div className="px-5 py-4">
                      <p className="text-xs font-semibold text-brand-primary uppercase tracking-wide mb-3">Upcoming Interview</p>
                      {app.interviews.map((iv) => (
                        <div key={iv.id} className="flex items-start gap-3 p-3 bg-brand-bg rounded-xl border border-border">
                          <Calendar className="w-4 h-4 text-brand-secondary shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-brand-primary">{INTERVIEW_TYPE_LABELS[iv.type as keyof typeof INTERVIEW_TYPE_LABELS]}</p>
                            <p className="text-xs text-muted-foreground">{formatDate(new Date(iv.scheduledAt))} · {iv.durationMins} mins</p>
                            {iv.location && <p className="text-xs text-muted-foreground">{iv.location}</p>}
                            {iv.meetingUrl && (
                              <a href={iv.meetingUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-brand-secondary hover:underline">
                                Join Meeting →
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <p className="text-center text-xs text-muted-foreground mt-8">
          Bookmark this page to track your application status. For enquiries, contact{" "}
          <a href="mailto:talent@telecntrx.payroo.xyz" className="text-brand-secondary hover:underline">talent@telecntrx.payroo.xyz</a>
        </p>
      </div>
    </div>
  );
}

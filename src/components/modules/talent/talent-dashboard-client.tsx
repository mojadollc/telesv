"use client";

import { useState } from "react";
import Link from "next/link";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/shared/empty-state";
import {
  JOB_STATUS_LABELS, JOB_STATUS_COLORS, JOB_CATEGORY_LABELS,
  APPLICATION_STATUS_LABELS, APPLICATION_STATUS_COLORS,
  INTERVIEW_TYPE_LABELS, INTERVIEW_STATUS_COLORS,
} from "@/modules/talent";
import { formatDate } from "@/lib/utils";
import { Briefcase, Users, Calendar, Search, Eye, MapPin, Clock } from "lucide-react";
import { NewJobButton } from "./new-job-button";

export function TalentDashboardClient({ jobs, applications, interviews }: {
  jobs: any[];
  applications: any[];
  interviews: any[];
}) {
  const [jobSearch, setJobSearch] = useState("");
  const [appSearch, setAppSearch] = useState("");
  const [appStatus, setAppStatus] = useState("ALL");

  const filteredJobs = jobs.filter((j) =>
    !jobSearch || j.title.toLowerCase().includes(jobSearch.toLowerCase()) || j.refNumber.includes(jobSearch)
  );

  const filteredApps = applications.filter((a) => {
    const name = `${a.candidate.firstName} ${a.candidate.lastName}`.toLowerCase();
    const matchSearch = !appSearch || name.includes(appSearch.toLowerCase()) || a.candidate.email.includes(appSearch.toLowerCase()) || a.job.title.toLowerCase().includes(appSearch.toLowerCase());
    const matchStatus = appStatus === "ALL" || a.status === appStatus;
    return matchSearch && matchStatus;
  });

  return (
    <Tabs defaultValue="jobs">
      <div className="flex items-center justify-between mb-4">
        <TabsList>
          <TabsTrigger value="jobs"><Briefcase className="w-3.5 h-3.5" /> Jobs ({jobs.length})</TabsTrigger>
          <TabsTrigger value="applications"><Users className="w-3.5 h-3.5" /> Applications ({applications.length})</TabsTrigger>
          <TabsTrigger value="interviews"><Calendar className="w-3.5 h-3.5" /> Upcoming ({interviews.length})</TabsTrigger>
        </TabsList>
        <NewJobButton />
      </div>

      {/* Jobs Tab */}
      <TabsContent value="jobs">
        <div className="card">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search jobs..." value={jobSearch} onChange={(e) => setJobSearch(e.target.value)} className="pl-9" />
          </div>
          {filteredJobs.length === 0 ? (
            <EmptyState icon={Briefcase} title="No jobs found" description="Create your first job posting to start recruiting." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase">Job</th>
                    <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase hidden md:table-cell">Category</th>
                    <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase hidden lg:table-cell">Location</th>
                    <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase">Apps</th>
                    <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase">Status</th>
                    <th className="py-2 px-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredJobs.map((job) => (
                    <tr key={job.id} className="hover:bg-brand-bg/50">
                      <td className="py-2.5 px-3">
                        <p className="font-medium text-brand-primary">{job.title}</p>
                        <p className="text-xs text-muted-foreground font-mono">{job.refNumber}</p>
                      </td>
                      <td className="py-2.5 px-3 hidden md:table-cell">
                        <span className="text-xs text-muted-foreground">{JOB_CATEGORY_LABELS[job.category as keyof typeof JOB_CATEGORY_LABELS]}</span>
                      </td>
                      <td className="py-2.5 px-3 hidden lg:table-cell text-xs text-muted-foreground">
                        {job.location ? <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span> : "—"}
                      </td>
                      <td className="py-2.5 px-3 text-sm font-medium text-brand-primary">{job._count.applications}</td>
                      <td className="py-2.5 px-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${JOB_STATUS_COLORS[job.status as keyof typeof JOB_STATUS_COLORS]}`}>
                          {JOB_STATUS_LABELS[job.status as keyof typeof JOB_STATUS_LABELS]}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <Link href={`/dashboard/jobs/${job.id}`}>
                          <Button variant="ghost" size="icon" className="h-7 w-7"><Eye className="w-3.5 h-3.5" /></Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </TabsContent>

      {/* Applications Tab */}
      <TabsContent value="applications">
        <div className="card">
          <div className="flex gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search applicants..." value={appSearch} onChange={(e) => setAppSearch(e.target.value)} className="pl-9" />
            </div>
            <select
              className="border border-border rounded-md px-3 py-2 text-sm bg-white"
              value={appStatus}
              onChange={(e) => setAppStatus(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              {Object.entries(APPLICATION_STATUS_LABELS).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </div>
          {filteredApps.length === 0 ? (
            <EmptyState icon={Users} title="No applications found" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase">Candidate</th>
                    <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase hidden md:table-cell">Applied For</th>
                    <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase hidden lg:table-cell">Date</th>
                    <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase">Status</th>
                    <th className="py-2 px-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredApps.map((app) => (
                    <tr key={app.id} className="hover:bg-brand-bg/50">
                      <td className="py-2.5 px-3">
                        <p className="font-medium text-brand-primary">{app.candidate.firstName} {app.candidate.lastName}</p>
                        <p className="text-xs text-muted-foreground">{app.candidate.email}</p>
                      </td>
                      <td className="py-2.5 px-3 hidden md:table-cell text-xs text-muted-foreground">{app.job.title}</td>
                      <td className="py-2.5 px-3 hidden lg:table-cell text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatDate(new Date(app.createdAt))}</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${APPLICATION_STATUS_COLORS[app.status as keyof typeof APPLICATION_STATUS_COLORS]}`}>
                          {APPLICATION_STATUS_LABELS[app.status as keyof typeof APPLICATION_STATUS_LABELS]}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <Link href={`/dashboard/jobs/applications/${app.id}`}>
                          <Button variant="ghost" size="icon" className="h-7 w-7"><Eye className="w-3.5 h-3.5" /></Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </TabsContent>

      {/* Interviews Tab */}
      <TabsContent value="interviews">
        <div className="card">
          {interviews.length === 0 ? (
            <EmptyState icon={Calendar} title="No upcoming interviews" description="Schedule interviews from the application detail page." />
          ) : (
            <div className="space-y-3">
              {interviews.map((iv: any) => (
                <div key={iv.id} className="flex items-center justify-between p-4 rounded-xl border border-border bg-brand-bg/50">
                  <div>
                    <p className="font-medium text-brand-primary">
                      {iv.application.candidate.firstName} {iv.application.candidate.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground">{iv.application.job.title} · {INTERVIEW_TYPE_LABELS[iv.type as keyof typeof INTERVIEW_TYPE_LABELS]}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />{formatDate(new Date(iv.scheduledAt))}
                    </p>
                  </div>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${INTERVIEW_STATUS_COLORS[iv.status as keyof typeof INTERVIEW_STATUS_COLORS]}`}>
                    {iv.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </TabsContent>
    </Tabs>
  );
}

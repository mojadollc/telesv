"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/shared/empty-state";
import { APPLICATION_STATUS_LABELS, APPLICATION_STATUS_COLORS, JOB_CATEGORY_LABELS } from "@/modules/talent";
import { formatDate } from "@/lib/utils";
import { Users, Search, Eye, Clock } from "lucide-react";

export function ApplicationsListClient({ applications }: { applications: any[] }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [jobFilter, setJobFilter] = useState("ALL");

  const jobs = [...new Map(applications.map((a) => [a.job.id, a.job])).values()];

  const filtered = applications.filter((a) => {
    const name = `${a.candidate.firstName} ${a.candidate.lastName}`.toLowerCase();
    const matchSearch = !search || name.includes(search.toLowerCase()) || a.candidate.email.includes(search.toLowerCase()) ||
      a.candidate.skills?.some((s: string) => s.toLowerCase().includes(search.toLowerCase())) ||
      a.candidate.currentTitle?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = status === "ALL" || a.status === status;
    const matchJob = jobFilter === "ALL" || a.job.id === jobFilter;
    return matchSearch && matchStatus && matchJob;
  });

  return (
    <div className="card">
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search by name, email, skill, title..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <select className="border border-border rounded-md px-3 py-2 text-sm bg-white" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="ALL">All Statuses</option>
          {Object.entries(APPLICATION_STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select className="border border-border rounded-md px-3 py-2 text-sm bg-white" value={jobFilter} onChange={(e) => setJobFilter(e.target.value)}>
          <option value="ALL">All Jobs</option>
          {jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
        </select>
      </div>

      <p className="text-xs text-muted-foreground mb-3">{filtered.length} application{filtered.length !== 1 ? "s" : ""}</p>

      {filtered.length === 0 ? (
        <EmptyState icon={Users} title="No applications found" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase">Candidate</th>
                <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase hidden md:table-cell">Applied For</th>
                <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase hidden lg:table-cell">Experience</th>
                <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase hidden lg:table-cell">Date</th>
                <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase">Status</th>
                <th className="py-2 px-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((app) => (
                <tr key={app.id} className="hover:bg-brand-bg/50">
                  <td className="py-2.5 px-3">
                    <p className="font-medium text-brand-primary">{app.candidate.firstName} {app.candidate.lastName}</p>
                    <p className="text-xs text-muted-foreground">{app.candidate.email}</p>
                    {app.candidate.currentTitle && <p className="text-xs text-muted-foreground">{app.candidate.currentTitle}</p>}
                  </td>
                  <td className="py-2.5 px-3 hidden md:table-cell text-xs text-muted-foreground">{app.job.title}</td>
                  <td className="py-2.5 px-3 hidden lg:table-cell text-xs text-muted-foreground">
                    {app.candidate.experienceYears != null ? `${app.candidate.experienceYears} yrs` : "—"}
                  </td>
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
  );
}

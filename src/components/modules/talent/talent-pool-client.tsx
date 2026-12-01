"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/shared/empty-state";
import { APPLICATION_STATUS_COLORS, APPLICATION_STATUS_LABELS } from "@/modules/talent";
import { Users, Search, Eye, MapPin, Briefcase } from "lucide-react";

export function TalentPoolClient({ candidates }: { candidates: any[] }) {
  const [search, setSearch] = useState("");
  const [skillFilter, setSkillFilter] = useState("");
  const [expFilter, setExpFilter] = useState("ALL");

  const filtered = candidates.filter((c) => {
    const name = `${c.firstName} ${c.lastName}`.toLowerCase();
    const matchSearch = !search || name.includes(search.toLowerCase()) || c.email.includes(search.toLowerCase()) ||
      c.currentTitle?.toLowerCase().includes(search.toLowerCase()) ||
      c.currentCompany?.toLowerCase().includes(search.toLowerCase());
    const matchSkill = !skillFilter || c.skills?.some((s: string) => s.toLowerCase().includes(skillFilter.toLowerCase()));
    const matchExp = expFilter === "ALL" ||
      (expFilter === "0-2" && (c.experienceYears ?? 0) <= 2) ||
      (expFilter === "3-5" && c.experienceYears >= 3 && c.experienceYears <= 5) ||
      (expFilter === "6+" && c.experienceYears >= 6);
    return matchSearch && matchSkill && matchExp;
  });

  return (
    <div className="card">
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search by name, email, title, company..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Input placeholder="Filter by skill..." value={skillFilter} onChange={(e) => setSkillFilter(e.target.value)} className="w-44" />
        <select className="border border-border rounded-md px-3 py-2 text-sm bg-white" value={expFilter} onChange={(e) => setExpFilter(e.target.value)}>
          <option value="ALL">All Experience</option>
          <option value="0-2">0–2 years</option>
          <option value="3-5">3–5 years</option>
          <option value="6+">6+ years</option>
        </select>
      </div>

      <p className="text-xs text-muted-foreground mb-3">{filtered.length} candidate{filtered.length !== 1 ? "s" : ""}</p>

      {filtered.length === 0 ? (
        <EmptyState icon={Users} title="No candidates found" />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((c) => {
            const latestApp = c.applications?.[0];
            return (
              <div key={c.id} className="p-4 rounded-xl border border-border bg-brand-bg/50 hover:shadow-sm transition-shadow">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-brand-primary text-sm">{c.firstName} {c.lastName}</p>
                    <p className="text-xs text-muted-foreground">{c.email}</p>
                  </div>
                  <span className="text-xs text-muted-foreground font-mono">{c.refNumber}</span>
                </div>
                {c.currentTitle && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
                    <Briefcase className="w-3 h-3" />{c.currentTitle}{c.currentCompany ? ` @ ${c.currentCompany}` : ""}
                  </p>
                )}
                {c.location && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mb-2">
                    <MapPin className="w-3 h-3" />{c.location}
                  </p>
                )}
                {c.experienceYears != null && (
                  <p className="text-xs text-muted-foreground mb-2">{c.experienceYears} years experience</p>
                )}
                {c.skills?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {c.skills.slice(0, 4).map((s: string) => (
                      <span key={s} className="px-1.5 py-0.5 bg-white rounded text-[10px] border border-border text-muted-foreground">{s}</span>
                    ))}
                    {c.skills.length > 4 && <span className="text-[10px] text-muted-foreground">+{c.skills.length - 4}</span>}
                  </div>
                )}
                {latestApp && (
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-medium ${APPLICATION_STATUS_COLORS[latestApp.status as keyof typeof APPLICATION_STATUS_COLORS]}`}>
                      {APPLICATION_STATUS_LABELS[latestApp.status as keyof typeof APPLICATION_STATUS_LABELS]}
                    </span>
                    <Link href={`/dashboard/jobs/applications/${latestApp.id}`}>
                      <Button variant="ghost" size="icon" className="h-6 w-6"><Eye className="w-3 h-3" /></Button>
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

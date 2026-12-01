import { NextRequest, NextResponse } from "next/server";
import { getApiSession } from "@/lib/session";
import { apiUnauthorized, apiForbidden } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { can } from "@/lib/rbac";
import { subDays, startOfDay, format } from "date-fns";

function toCSV(rows: Record<string, unknown>[]): string {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const lines = [
    headers.join(","),
    ...rows.map((r) =>
      headers.map((h) => {
        const v = r[h];
        const s = v == null ? "" : String(v);
        return s.includes(",") || s.includes('"') || s.includes("\n") ? `"${s.replace(/"/g, '""')}"` : s;
      }).join(",")
    ),
  ];
  return lines.join("\n");
}

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return apiUnauthorized();
  if (!can(session.role, "analytics:export")) return apiForbidden();

  const sp = req.nextUrl.searchParams;
  const type = sp.get("type") ?? "leads";
  const days = parseInt(sp.get("days") ?? "30");
  const from = startOfDay(subDays(new Date(), days));
  const orgId = session.organizationId;

  let rows: Record<string, unknown>[] = [];
  let filename = `${type}-export-${format(new Date(), "yyyy-MM-dd")}.csv`;

  if (type === "leads") {
    const leads = await prisma.lead.findMany({
      where: { organizationId: orgId, createdAt: { gte: from } },
      select: { refNumber: true, firstName: true, lastName: true, email: true, company: true, source: true, status: true, priority: true, dealValue: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    });
    rows = leads.map((l) => ({ ...l, createdAt: format(l.createdAt, "yyyy-MM-dd") }));
  } else if (type === "appointments") {
    const apts = await prisma.appointment.findMany({
      where: { organizationId: orgId, createdAt: { gte: from } },
      select: { refNumber: true, bookerName: true, bookerEmail: true, bookerCompany: true, bookingType: true, status: true, startTime: true, endTime: true, createdAt: true },
      orderBy: { startTime: "desc" },
    });
    rows = apts.map((a) => ({ ...a, startTime: format(a.startTime, "yyyy-MM-dd HH:mm"), endTime: format(a.endTime, "yyyy-MM-dd HH:mm"), createdAt: format(a.createdAt, "yyyy-MM-dd") }));
  } else if (type === "applications") {
    const apps = await prisma.application.findMany({
      where: { job: { organizationId: orgId }, createdAt: { gte: from } },
      select: { refNumber: true, status: true, createdAt: true, candidate: { select: { firstName: true, lastName: true, email: true } }, job: { select: { title: true, refNumber: true } } },
      orderBy: { createdAt: "desc" },
    });
    rows = apps.map((a) => ({
      refNumber: a.refNumber,
      candidateName: `${a.candidate.firstName} ${a.candidate.lastName}`,
      email: a.candidate.email,
      job: a.job.title,
      jobRef: a.job.refNumber,
      status: a.status,
      createdAt: format(a.createdAt, "yyyy-MM-dd"),
    }));
  } else if (type === "activities") {
    const acts = await prisma.agentActivity.findMany({
      where: { campaign: { organizationId: orgId }, recordedAt: { gte: from } },
      select: { recordedAt: true, outcome: true, durationMins: true, agent: { select: { firstName: true, lastName: true } }, campaign: { select: { name: true } }, activityType: { select: { name: true } } },
      orderBy: { recordedAt: "desc" },
      take: 5000,
    });
    rows = acts.map((a) => ({
      agent: `${a.agent.firstName} ${a.agent.lastName}`,
      campaign: a.campaign.name,
      activityType: a.activityType.name,
      outcome: a.outcome ?? "",
      durationMins: a.durationMins ?? "",
      recordedAt: format(a.recordedAt, "yyyy-MM-dd HH:mm"),
    }));
  } else if (type === "employees") {
    const emps = await prisma.employee.findMany({
      select: { refNumber: true, firstName: true, lastName: true, email: true, status: true, employmentType: true, workMode: true, startDate: true, department: { select: { name: true } }, position: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
    });
    rows = emps.map((e) => ({
      refNumber: e.refNumber,
      firstName: e.firstName,
      lastName: e.lastName,
      email: e.email,
      department: e.department?.name ?? "",
      position: e.position?.title ?? "",
      status: e.status,
      employmentType: e.employmentType,
      workMode: e.workMode,
      startDate: e.startDate ? format(e.startDate, "yyyy-MM-dd") : "",
    }));
  }

  const csv = toCSV(rows);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}

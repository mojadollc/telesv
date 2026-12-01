import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "applications:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search");
  const skills = searchParams.get("skills");
  const experience = searchParams.get("experience");
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = parseInt(searchParams.get("limit") ?? "20");

  const where: any = {};

  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: "insensitive" } },
      { lastName: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      { currentTitle: { contains: search, mode: "insensitive" } },
      { currentCompany: { contains: search, mode: "insensitive" } },
      { summary: { contains: search, mode: "insensitive" } },
    ];
  }
  if (skills) {
    const skillList = skills.split(",").map((s) => s.trim()).filter(Boolean);
    where.skills = { hasSome: skillList };
  }
  if (experience) {
    const [min, max] = experience.split("-").map(Number);
    where.experienceYears = { gte: min, ...(max ? { lte: max } : {}) };
  }

  // Only return candidates who have applied to this org's jobs
  where.applications = { some: { job: { organizationId: session.organizationId } } };

  const [candidates, total] = await Promise.all([
    prisma.candidate.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true, refNumber: true, firstName: true, lastName: true,
        email: true, phone: true, currentTitle: true, currentCompany: true,
        experienceYears: true, skills: true, location: true, languages: true,
        linkedinUrl: true, createdAt: true,
        // resumeUrl excluded from list — only accessible in detail view
        _count: { select: { applications: true } },
        applications: {
          where: { job: { organizationId: session.organizationId } },
          select: { id: true, refNumber: true, status: true, job: { select: { title: true } } },
          orderBy: { createdAt: "desc" },
          take: 3,
        },
      },
    }),
    prisma.candidate.count({ where }),
  ]);

  return NextResponse.json({ candidates, total, page, limit });
}

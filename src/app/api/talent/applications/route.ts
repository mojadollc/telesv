import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { applicationSchema } from "@/lib/validations/talent";
import { generateCandidateRef, generateApplicationRef } from "@/modules/talent";
import { sendApplicationConfirmation } from "@/lib/email/mailer";
import { APP } from "@/config/constants";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "applications:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const jobId = searchParams.get("jobId");
  const search = searchParams.get("search");
  const skills = searchParams.get("skills");
  const experience = searchParams.get("experience");
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = parseInt(searchParams.get("limit") ?? "20");

  const where: any = { job: { organizationId: session.organizationId } };
  if (status) where.status = status;
  if (jobId) where.jobId = jobId;
  if (search) {
    where.candidate = {
      OR: [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { currentTitle: { contains: search, mode: "insensitive" } },
        { currentCompany: { contains: search, mode: "insensitive" } },
      ],
    };
  }
  if (skills) {
    const skillList = skills.split(",").map((s) => s.trim()).filter(Boolean);
    where.candidate = { ...where.candidate, skills: { hasSome: skillList } };
  }
  if (experience) {
    const [min, max] = experience.split("-").map(Number);
    where.candidate = {
      ...where.candidate,
      experienceYears: { gte: min, ...(max ? { lte: max } : {}) },
    };
  }

  const [applications, total] = await Promise.all([
    prisma.application.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        candidate: {
          select: {
            id: true, refNumber: true, firstName: true, lastName: true,
            email: true, phone: true, currentTitle: true, currentCompany: true,
            experienceYears: true, skills: true, location: true,
            // resumeUrl intentionally excluded from list — only in detail
          },
        },
        job: { select: { id: true, title: true, refNumber: true, category: true } },
        _count: { select: { interviews: true, notes: true } },
      },
    }),
    prisma.application.count({ where }),
  ]);

  return NextResponse.json({ applications, total, page, limit });
}

export async function POST(req: NextRequest) {
  // Public application — no auth required
  const body = await req.json();
  const parsed = applicationSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const data = parsed.data;

  // Verify job exists and is open
  const job = await prisma.job.findFirst({
    where: { id: data.jobId, published: true, status: { in: ["PUBLISHED"] } },
  });
  if (!job) return NextResponse.json({ error: "Job not found or no longer accepting applications" }, { status: 404 });

  // Check closing date
  if (job.closingDate && new Date() > job.closingDate) {
    return NextResponse.json({ error: "This position is no longer accepting applications" }, { status: 409 });
  }

  // Upsert candidate (one profile per email)
  let candidate = await prisma.candidate.findUnique({ where: { email: data.email } });

  if (!candidate) {
    const refNumber = await generateCandidateRef(prisma);
    candidate = await prisma.candidate.create({
      data: {
        refNumber,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        location: data.location,
        currentTitle: data.currentTitle,
        currentCompany: data.currentCompany,
        experienceYears: data.experienceYears,
        skills: data.skills,
        education: data.education as any,
        languages: data.languages,
        linkedinUrl: data.linkedinUrl || null,
        portfolioUrl: data.portfolioUrl || null,
        resumeUrl: data.resumeUrl || null,
        resumeName: data.resumeName,
        resumeSize: data.resumeSize,
        summary: data.summary,
        consentGiven: data.consentGiven,
        consentAt: new Date(),
      },
    });
  } else {
    // Update profile with latest info, preserve existing resume if not provided
    await prisma.candidate.update({
      where: { id: candidate.id },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone ?? candidate.phone,
        location: data.location ?? candidate.location,
        currentTitle: data.currentTitle ?? candidate.currentTitle,
        currentCompany: data.currentCompany ?? candidate.currentCompany,
        experienceYears: data.experienceYears ?? candidate.experienceYears,
        skills: data.skills.length > 0 ? data.skills : candidate.skills,
        education: data.education.length > 0 ? (data.education as any) : candidate.education,
        languages: data.languages.length > 0 ? data.languages : candidate.languages,
        linkedinUrl: data.linkedinUrl || candidate.linkedinUrl,
        portfolioUrl: data.portfolioUrl || candidate.portfolioUrl,
        resumeUrl: data.resumeUrl || candidate.resumeUrl,
        resumeName: data.resumeName ?? candidate.resumeName,
        resumeSize: data.resumeSize ?? candidate.resumeSize,
        summary: data.summary ?? candidate.summary,
        consentGiven: true,
        consentAt: candidate.consentAt ?? new Date(),
      },
    });
  }

  // Prevent duplicate application to same job
  const existing = await prisma.application.findFirst({
    where: { jobId: data.jobId, candidateId: candidate.id, status: { notIn: ["WITHDRAWN"] } },
  });
  if (existing) {
    return NextResponse.json({ error: "You have already applied for this position" }, { status: 409 });
  }

  const refNumber = await generateApplicationRef(prisma);
  const application = await prisma.application.create({
    data: {
      refNumber,
      jobId: data.jobId,
      candidateId: candidate.id,
      coverLetter: data.coverLetter,
      status: "SUBMITTED",
    },
  });

  // Send confirmation email (non-blocking)
  const statusUrl = `${APP.url}/8star-talent/application/${candidate.accessToken}`;
  sendApplicationConfirmation(
    candidate.email,
    `${candidate.firstName} ${candidate.lastName}`,
    job.title,
    application.refNumber,
    statusUrl
  ).catch(() => {});

  return NextResponse.json({
    application: { id: application.id, refNumber: application.refNumber, status: application.status },
    candidate: { refNumber: candidate.refNumber, accessToken: candidate.accessToken },
    statusUrl,
  }, { status: 201 });
}

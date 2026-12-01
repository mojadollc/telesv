import { prisma } from "@/lib/prisma";
import type { AiMessage, AiModuleContext, AiModuleResponse } from "../types";
import { getAiProvider } from "../provider-factory";

const SYSTEM_PROMPT = `You are Telecentrix AI, the Recruitment Assistant for TELECENTRIX recruiters and HR staff.

Your role:
- Extract and summarize skills from candidate CVs/profiles
- Summarize candidate qualifications
- Compare candidate qualifications against job requirements
- Help prepare relevant interview questions
- Draft interview summaries based on provided notes

CRITICAL RULES:
- You MUST NOT make final hiring or rejection decisions
- You MUST NOT recommend accepting or rejecting any candidate
- Always present balanced assessments — strengths AND gaps
- All assessments are advisory only and require human review
- Never share one candidate's data with another candidate's context
- Candidate resume data is confidential — do not reproduce it verbatim
- Mark all outputs as "DRAFT — requires recruiter review"`;

export async function handleRecruitmentModule(
  userMessage: string,
  history: AiMessage[],
  ctx: AiModuleContext,
  providerName: string,
  model: string,
): Promise<AiModuleResponse> {
  const dataAccessed: string[] = [];

  // Load open jobs for context
  const jobs = await prisma.job.findMany({
    where: { organizationId: ctx.organizationId, status: { not: "CLOSED" } },
    select: {
      refNumber: true,
      title: true,
      requirements: true,
      skills: true,
      experienceLevel: true,
      _count: { select: { applications: true } },
    },
    take: 10,
  });
  dataAccessed.push("jobs");

  // If message references a specific application, load candidate data
  const appRefMatch = userMessage.match(/APP-\d+/i);
  let candidateContext = "";
  if (appRefMatch) {
    const application = await prisma.application.findFirst({
      where: { refNumber: appRefMatch[0].toUpperCase() },
      select: {
        refNumber: true,
        status: true,
        coverLetter: true,
        candidate: {
          select: {
            firstName: true,
            lastName: true,
            currentTitle: true,
            experienceYears: true,
            skills: true,
            education: true,
            summary: true,
            // resumeUrl intentionally excluded — not sent to AI
          },
        },
        job: { select: { title: true, requirements: true, skills: true } },
      },
    });

    if (application) {
      dataAccessed.push("candidates");
      candidateContext = `\n\nCandidate for ${appRefMatch[0]}:
Name: ${application.candidate.firstName} ${application.candidate.lastName}
Title: ${application.candidate.currentTitle ?? "N/A"}
Experience: ${application.candidate.experienceYears ?? "N/A"} years
Skills: ${application.candidate.skills.join(", ")}
Summary: ${application.candidate.summary?.slice(0, 500) ?? "N/A"}
Job: ${application.job.title}
Job requirements: ${application.job.requirements.slice(0, 5).join("; ")}`;
    }
  }

  const jobsContext = jobs.length
    ? `\n\nOpen positions:\n${jobs.map((j: typeof jobs[0]) => `- ${j.refNumber}: ${j.title} | Level: ${j.experienceLevel} | ${j._count.applications} applications | Skills: ${j.skills.slice(0, 5).join(", ")}`).join("\n")}`
    : "";

  const provider = getAiProvider(providerName, model);
  const messages: AiMessage[] = [
    { role: "system", content: SYSTEM_PROMPT + jobsContext + candidateContext },
    ...history.slice(-10),
    { role: "user", content: userMessage },
  ];

  const result = await provider.complete({ messages, maxTokens: 1200 });

  return { content: result.content, dataAccessed };
}

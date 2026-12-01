import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { onboardingTaskSchema, onboardingTaskCompleteSchema, onboardingStepSchema } from "@/lib/validations/employees";
import { ONBOARDING_STEPS_ORDERED } from "@/modules/employees";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "employees:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const tasks = await prisma.onboardingTask.findMany({
    where: { employeeId: params.id },
    orderBy: [{ step: "asc" }, { sortOrder: "asc" }],
  });

  return NextResponse.json(tasks);
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "onboarding:manage")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();

  if (body.action === "advance_step") {
    const parsed = onboardingStepSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    const { step } = parsed.data;
    const currentIdx = ONBOARDING_STEPS_ORDERED.indexOf(step as any);
    const nextStep = ONBOARDING_STEPS_ORDERED[currentIdx + 1];

    const employee = await prisma.employee.update({
      where: { id: params.id },
      data: {
        onboardingStep: step as any,
        onboardingDone: step === "ACTIVE",
        ...(step === "ACTIVE" ? { status: "ACTIVE" } : {}),
      },
    });

    if (step === "ACTIVE") {
      await prisma.employeeStatusHistory.create({
        data: {
          employeeId: params.id,
          fromStatus: "ONBOARDING",
          toStatus: "ACTIVE",
          reason: "Onboarding completed",
          changedBy: session.userId,
        },
      });
    }

    return NextResponse.json({ employee, nextStep });
  }

  const parsed = onboardingTaskSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const data = parsed.data;

  const task = await prisma.onboardingTask.create({
    data: {
      employeeId: params.id,
      title: data.title,
      description: data.description,
      step: data.step as any,
      required: data.required,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      sortOrder: data.sortOrder,
    },
  });

  return NextResponse.json(task, { status: 201 });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "onboarding:manage")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = onboardingTaskCompleteSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { completed } = parsed.data;
  const taskId = body.taskId as string;

  const task = await prisma.onboardingTask.update({
    where: { id: taskId },
    data: {
      completed,
      completedAt: completed ? new Date() : null,
      completedBy: completed ? session.userId : null,
    },
  });

  return NextResponse.json(task);
}

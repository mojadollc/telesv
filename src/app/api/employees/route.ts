import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { employeeSchema } from "@/lib/validations/employees";
import { generateEmpRef, DEFAULT_ONBOARDING_TASKS } from "@/modules/employees";
import { sendOnboardingWelcome } from "@/lib/email/mailer";
import { APP } from "@/config/constants";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "employees:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const departmentId = searchParams.get("departmentId");
  const search = searchParams.get("search");
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = parseInt(searchParams.get("limit") ?? "20");

  const where: any = { /* organizationId scoped below */ };
  if (status) where.status = status;
  if (departmentId) where.departmentId = departmentId;
  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: "insensitive" } },
      { lastName: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      { refNumber: { contains: search, mode: "insensitive" } },
    ];
  }

  // Org isolation — employees are not linked to organizationId directly;
  // they are scoped via the User record or department. We scope by
  // checking that the employee's userId belongs to this org, OR by
  // filtering via department which is org-global (single-tenant ops model).
  // For multi-tenant safety we additionally restrict to employees whose
  // linked userId is in this org, falling back to all when userId is null.
  const orgUsers = await prisma.user.findMany({
    where: { organizationId: session.organizationId },
    select: { id: true },
  });
  const orgUserIds = orgUsers.map((u: { id: string }) => u.id);
  where.OR = [
    ...(where.OR ?? []),
    // employees with no linked user are considered org-owned (single-tenant)
  ];
  // Primary org scope: userId must be in this org OR userId is null (unlinked employee)
  where.AND = [{ OR: [{ userId: { in: orgUserIds } }, { userId: null }] }];

  const [employees, total] = await Promise.all([
    prisma.employee.findMany({
      where,
      include: {
        department: { select: { id: true, name: true } },
        position: { select: { id: true, title: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.employee.count({ where }),
  ]);

  return NextResponse.json({ employees, total, page, limit });
}

export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "employees:create")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = employeeSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const data = parsed.data;

  const count = await prisma.employee.count();
  const refNumber = generateEmpRef(count + 1);

  const employee = await prisma.$transaction(async (tx) => {
    const emp = await tx.employee.create({
      data: {
        refNumber,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
        gender: data.gender,
        nationality: data.nationality,
        address: data.address as any,
        departmentId: data.departmentId,
        positionId: data.positionId,
        managerId: data.managerId,
        teamId: data.teamId,
        employmentType: data.employmentType as any,
        workMode: data.workMode as any,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        probationEnd: data.probationEnd ? new Date(data.probationEnd) : undefined,
        status: data.status as any,
        applicationId: data.applicationId,
        createdById: session.userId,
      },
    });

    await tx.onboardingTask.createMany({
      data: DEFAULT_ONBOARDING_TASKS.map((t, i) => ({
        employeeId: emp.id,
        title: t.title,
        step: t.step as any,
        required: t.required,
        sortOrder: i,
      })),
    });

    await tx.employeeStatusHistory.create({
      data: {
        employeeId: emp.id,
        toStatus: emp.status,
        reason: "Employee record created",
        changedBy: session.userId,
      },
    });

    return emp;
  });

  try {
    const position = body.positionTitle ?? "Team Member";
    const startDate = data.startDate
      ? new Date(data.startDate).toLocaleDateString("en-AU", { dateStyle: "long" })
      : "TBD";
    await sendOnboardingWelcome(
      employee.email,
      `${employee.firstName} ${employee.lastName}`,
      employee.refNumber,
      position,
      startDate,
      `${APP.url}/dashboard/employees/${employee.id}`
    );
  } catch {}

  return NextResponse.json(employee, { status: 201 });
}

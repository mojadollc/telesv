import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { EmployeeDetailClient } from "@/components/modules/employees/employee-detail-client";
import { EMPLOYEE_STATUS_LABELS } from "@/modules/employees";

export default async function EmployeeDetailPage({ params }: { params: { id: string } }) {
  await requirePermission("employees:read");

  const employee = await prisma.employee.findUnique({
    where: { id: params.id },
    include: {
      department: true,
      position: true,
      documents: { where: { confidential: false }, orderBy: { createdAt: "desc" } },
      onboardingTasks: { orderBy: [{ sortOrder: "asc" }] },
      trainingRecords: { orderBy: { createdAt: "desc" } },
      skills: { orderBy: { skill: "asc" } },
      emergencyContacts: { orderBy: { primary: "desc" } },
      statusHistory: { orderBy: { createdAt: "desc" }, take: 20 },
      leaves: { orderBy: { createdAt: "desc" }, take: 10 },
    },
  });

  if (!employee) notFound();

  const departments = await prisma.department.findMany({ where: { active: true }, orderBy: { name: "asc" } });
  const positions = await prisma.position.findMany({ where: { active: true }, orderBy: { title: "asc" } });
  const managers = await prisma.employee.findMany({
    where: { status: "ACTIVE", NOT: { id: params.id } },
    select: { id: true, firstName: true, lastName: true, refNumber: true },
    orderBy: { firstName: "asc" },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${employee.firstName} ${employee.lastName}`}
        subtitle={`${employee.refNumber} · ${EMPLOYEE_STATUS_LABELS[employee.status]}`}
        backHref="/dashboard/employees"
      />
      <EmployeeDetailClient
        employee={employee as any}
        departments={departments}
        positions={positions}
        managers={managers}
      />
    </div>
  );
}

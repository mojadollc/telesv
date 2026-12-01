import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { DepartmentsClient } from "@/components/modules/employees/departments-client";

export default async function DepartmentsPage() {
  await requirePermission("employees:read");

  const departments = await prisma.department.findMany({
    include: {
      _count: { select: { employees: true, positions: true } },
      positions: { where: { active: true }, orderBy: { title: "asc" } },
    },
    orderBy: { name: "asc" },
  });

  const employees = await prisma.employee.findMany({
    where: { status: "ACTIVE" },
    select: { id: true, firstName: true, lastName: true, refNumber: true },
    orderBy: { firstName: "asc" },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Departments & Positions"
        subtitle="Manage organisational structure"
        backHref="/dashboard/employees"
      />
      <DepartmentsClient departments={departments as any} employees={employees} />
    </div>
  );
}

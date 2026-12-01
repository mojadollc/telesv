import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { EmployeeDirectoryClient } from "@/components/modules/employees/employee-directory-client";

export default async function EmployeeDirectoryPage() {
  await requirePermission("employees:read");

  const employees = await prisma.employee.findMany({
    where: { status: { in: ["ACTIVE", "PROBATIONARY"] } },
    include: {
      department: { select: { name: true } },
      position: { select: { title: true } },
    },
    orderBy: [{ department: { name: "asc" } }, { firstName: "asc" }],
  });

  const departments = await prisma.department.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employee Directory"
        subtitle="Active team members across all departments"
        backHref="/dashboard/employees"
      />
      <EmployeeDirectoryClient employees={employees as any} departments={departments} />
    </div>
  );
}

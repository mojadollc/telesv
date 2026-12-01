import { requirePermission } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { EmployeesDashboardClient } from "@/components/modules/employees/employees-dashboard-client";
import { NewEmployeeButton } from "@/components/modules/employees/new-employee-button";

export default async function EmployeesPage() {
  await requirePermission("employees:read");

  const [stats, employees, departments] = await Promise.all([
    prisma.employee.groupBy({ by: ["status"], _count: true }),
    prisma.employee.findMany({
      include: {
        department: { select: { name: true } },
        position: { select: { title: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.department.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);

  const statusMap = Object.fromEntries(stats.map((s) => [s.status, s._count]));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employee Management"
        subtitle="Manage your workforce, onboarding, and HR records"
        actions={<NewEmployeeButton departments={departments} />}
      />
      <EmployeesDashboardClient
        employees={employees as any}
        statusMap={statusMap}
        departments={departments}
      />
    </div>
  );
}

"use client";

import { useState } from "react";
import { StatCard } from "@/components/shared/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Users, UserCheck, Clock, UserX, Building2 } from "lucide-react";
import Link from "next/link";
import { EMPLOYEE_STATUS_LABELS, EMPLOYEE_STATUS_COLORS } from "@/modules/employees";
import { EmployeeStatus } from "@prisma/client";

interface Props {
  employees: any[];
  statusMap: Record<string, number>;
  departments: any[];
}

export function EmployeesDashboardClient({ employees, statusMap, departments }: Props) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [deptFilter, setDeptFilter] = useState("");

  const total = Object.values(statusMap).reduce((a, b) => a + b, 0);
  const active = statusMap["ACTIVE"] ?? 0;
  const onboarding = (statusMap["ONBOARDING"] ?? 0) + (statusMap["PRE_EMPLOYMENT"] ?? 0);
  const onLeave = statusMap["ON_LEAVE"] ?? 0;

  const filtered = employees.filter((e) => {
    const name = `${e.firstName} ${e.lastName} ${e.refNumber} ${e.email}`.toLowerCase();
    if (search && !name.includes(search.toLowerCase())) return false;
    if (statusFilter && e.status !== statusFilter) return false;
    if (deptFilter && e.departmentId !== deptFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Employees" value={total} icon={Users} color="blue" />
        <StatCard title="Active" value={active} icon={UserCheck} color="green" />
        <StatCard title="Onboarding" value={onboarding} icon={Clock} color="amber" />
        <StatCard title="On Leave" value={onLeave} icon={UserX} color="purple" />
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { href: "/dashboard/employees/onboarding", label: "Onboarding Pipeline", icon: Clock },
          { href: "/dashboard/employees/directory", label: "Employee Directory", icon: Users },
          { href: "/dashboard/employees/departments", label: "Departments", icon: Building2 },
          { href: "/dashboard/employees?tab=leaves", label: "Leave Requests", icon: UserX },
        ].map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-100 hover:border-brand-secondary hover:shadow-sm transition-all"
          >
            <link.icon className="w-5 h-5 text-brand-secondary shrink-0" />
            <span className="text-sm font-medium text-gray-700">{link.label}</span>
          </Link>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 p-4">
        <div className="flex flex-wrap gap-3 mb-4">
          <input
            type="text"
            placeholder="Search employees..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 min-w-48 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-secondary/30"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none"
          >
            <option value="">All Statuses</option>
            {Object.entries(EMPLOYEE_STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none"
          >
            <option value="">All Departments</option>
            {departments.map((d: any) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={Users} title="No employees found" description="Try adjusting your filters." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Employee</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Department</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Position</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Start Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((emp) => (
                  <tr key={emp.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-3">
                      <Link href={`/dashboard/employees/${emp.id}`} className="hover:text-brand-secondary">
                        <p className="font-medium text-gray-900">{emp.firstName} {emp.lastName}</p>
                        <p className="text-xs text-gray-400 font-mono">{emp.refNumber}</p>
                      </Link>
                    </td>
                    <td className="py-3 px-3 text-gray-600">{emp.department?.name ?? "—"}</td>
                    <td className="py-3 px-3 text-gray-600">{emp.position?.title ?? "—"}</td>
                    <td className="py-3 px-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${EMPLOYEE_STATUS_COLORS[emp.status as EmployeeStatus]}`}>
                        {EMPLOYEE_STATUS_LABELS[emp.status as EmployeeStatus]}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-gray-500 text-xs">
                      {emp.startDate ? new Date(emp.startDate).toLocaleDateString("en-AU") : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

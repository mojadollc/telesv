"use client";

import { useState } from "react";
import { Users } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import Link from "next/link";
import { getInitials } from "@/lib/utils";

interface Props {
  employees: any[];
  departments: any[];
}

export function EmployeeDirectoryClient({ employees, departments }: Props) {
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("");

  const filtered = employees.filter((e) => {
    const name = `${e.firstName} ${e.lastName} ${e.email}`.toLowerCase();
    if (search && !name.includes(search.toLowerCase())) return false;
    if (deptFilter && e.departmentId !== deptFilter) return false;
    return true;
  });

  // Group by department
  const grouped = filtered.reduce((acc: any, emp) => {
    const key = emp.department?.name ?? "No Department";
    if (!acc[key]) acc[key] = [];
    acc[key].push(emp);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-48 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-secondary/30 bg-white"
        />
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none bg-white"
        >
          <option value="">All Departments</option>
          {departments.map((d: any) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Users} title="No employees found" />
      ) : (
        Object.entries(grouped).map(([dept, emps]: [string, any]) => (
          <div key={dept}>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">{dept} ({(emps as any[]).length})</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {(emps as any[]).map((emp) => (
                <Link
                  key={emp.id}
                  href={`/dashboard/employees/${emp.id}`}
                  className="bg-white rounded-xl border border-gray-100 p-4 hover:border-brand-secondary hover:shadow-sm transition-all flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-full bg-brand-secondary flex items-center justify-center text-white text-sm font-bold shrink-0">
                    {getInitials(`${emp.firstName} ${emp.lastName}`)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900 truncate">{emp.firstName} {emp.lastName}</p>
                    <p className="text-xs text-gray-400 truncate">{emp.position?.title ?? "—"}</p>
                    <p className="text-xs text-gray-300 font-mono">{emp.refNumber}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

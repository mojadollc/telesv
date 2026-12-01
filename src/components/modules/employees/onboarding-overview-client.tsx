"use client";

import Link from "next/link";
import { ONBOARDING_STEP_LABELS, EMPLOYEE_STATUS_LABELS, EMPLOYEE_STATUS_COLORS, getOnboardingProgress } from "@/modules/employees";
import { EmployeeStatus, OnboardingStep } from "@prisma/client";
import { CheckCircle2, Clock } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";

interface Props {
  employees: any[];
}

export function OnboardingOverviewClient({ employees }: Props) {
  if (employees.length === 0) {
    return <EmptyState icon={Clock} title="No employees in onboarding" description="All employees have completed onboarding or none have been added yet." />;
  }

  return (
    <div className="space-y-4">
      {employees.map((emp) => {
        const progress = getOnboardingProgress(emp.onboardingStep as OnboardingStep);
        const completedTasks = emp.onboardingTasks.filter((t: any) => t.completed).length;
        const totalTasks = emp.onboardingTasks.length;

        return (
          <Link
            key={emp.id}
            href={`/dashboard/employees/${emp.id}?tab=onboarding`}
            className="block bg-white rounded-xl border border-gray-100 p-5 hover:border-brand-secondary hover:shadow-sm transition-all"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-semibold text-gray-900">{emp.firstName} {emp.lastName}</p>
                  <span className="text-xs font-mono text-gray-400">{emp.refNumber}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${EMPLOYEE_STATUS_COLORS[emp.status as EmployeeStatus]}`}>
                    {EMPLOYEE_STATUS_LABELS[emp.status as EmployeeStatus]}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mb-3">
                  {emp.department?.name ?? "No department"} · {emp.position?.title ?? "No position"}
                </p>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-brand-secondary rounded-full transition-all" style={{ width: `${progress}%` }} />
                  </div>
                  <span className="text-xs font-semibold text-brand-secondary w-10 text-right">{progress}%</span>
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  Step: {ONBOARDING_STEP_LABELS[emp.onboardingStep as OnboardingStep]} · {completedTasks}/{totalTasks} tasks done
                </p>
              </div>
              <div className="text-right shrink-0">
                {emp.startDate && (
                  <p className="text-xs text-gray-400">Start: {new Date(emp.startDate).toLocaleDateString("en-AU")}</p>
                )}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

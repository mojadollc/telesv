"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  EMPLOYEE_STATUS_LABELS, EMPLOYEE_STATUS_COLORS, ONBOARDING_STEP_LABELS,
  ONBOARDING_STEPS_ORDERED, getOnboardingProgress, TRAINING_STATUS_LABELS, DOC_CATEGORY_LABELS,
} from "@/modules/employees";
import { EmployeeStatus, OnboardingStep } from "@prisma/client";
import { CheckCircle2, Circle, FileText, Plus, ChevronRight, AlertTriangle } from "lucide-react";

interface Props {
  employee: any;
  departments: any[];
  positions: any[];
  managers: any[];
}

export function EmployeeDetailClient({ employee, departments, positions, managers }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  async function changeStatus(status: string, reason?: string) {
    setSaving(true);
    try {
      const res = await fetch(`/api/employees/${employee.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, reason }),
      });
      if (!res.ok) throw new Error();
      toast({ title: "Status updated" });
      router.refresh();
    } catch {
      toast({ title: "Error", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  async function toggleTask(taskId: string, completed: boolean) {
    await fetch(`/api/employees/${employee.id}/onboarding`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId, completed }),
    });
    router.refresh();
  }

  async function advanceStep(step: OnboardingStep) {
    const res = await fetch(`/api/employees/${employee.id}/onboarding`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "advance_step", step }),
    });
    if (res.ok) {
      toast({ title: "Onboarding step advanced" });
      router.refresh();
    }
  }

  const progress = getOnboardingProgress(employee.onboardingStep);
  const tasksByStep = employee.onboardingTasks.reduce((acc: any, t: any) => {
    if (!acc[t.step]) acc[t.step] = [];
    acc[t.step].push(t);
    return acc;
  }, {});

  const expiringDocs = employee.documents.filter((d: any) => {
    if (!d.expiryDate) return false;
    const days = (new Date(d.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
    return days <= 30;
  });

  return (
    <div className="space-y-4">
      {/* Status bar */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 flex flex-wrap items-center gap-4">
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${EMPLOYEE_STATUS_COLORS[employee.status as EmployeeStatus]}`}>
          {EMPLOYEE_STATUS_LABELS[employee.status as EmployeeStatus]}
        </span>
        <span className="text-sm text-gray-500">{employee.department?.name ?? "No department"} · {employee.position?.title ?? "No position"}</span>
        <div className="ml-auto flex gap-2 flex-wrap">
          {employee.status === "ONBOARDING" && (
            <Button size="sm" variant="outline" onClick={() => changeStatus("ACTIVE", "Onboarding completed")} disabled={saving}>
              Mark Active
            </Button>
          )}
          {employee.status === "ACTIVE" && (
            <Button size="sm" variant="outline" onClick={() => changeStatus("ON_LEAVE", "Leave approved")} disabled={saving}>
              Set On Leave
            </Button>
          )}
          {(employee.status === "ACTIVE" || employee.status === "PROBATIONARY") && (
            <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => changeStatus("RESIGNED", "Voluntary resignation")} disabled={saving}>
              Resign
            </Button>
          )}
        </div>
      </div>

      {/* Expiry warning */}
      {expiringDocs.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-800">{expiringDocs.length} document(s) expiring within 30 days</p>
            <p className="text-xs text-amber-600 mt-0.5">{expiringDocs.map((d: any) => d.name).join(", ")}</p>
          </div>
        </div>
      )}

      <Tabs defaultValue="profile">
        <TabsList className="bg-white border border-gray-100 rounded-xl p-1 flex-wrap h-auto gap-1">
          {["profile", "onboarding", "documents", "training", "skills", "emergency", "history"].map((tab) => (
            <TabsTrigger key={tab} value={tab} className="capitalize text-xs">
              {tab === "emergency" ? "Emergency" : tab}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile">
          <div className="bg-white rounded-xl border border-gray-100 p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <Section title="Personal Information">
              <Field label="Full Name" value={`${employee.firstName} ${employee.lastName}`} />
              <Field label="Email" value={employee.email} />
              <Field label="Phone" value={employee.phone} />
              <Field label="Date of Birth" value={employee.dateOfBirth ? new Date(employee.dateOfBirth).toLocaleDateString("en-AU") : null} />
              <Field label="Gender" value={employee.gender} />
              <Field label="Nationality" value={employee.nationality} />
            </Section>
            <Section title="Employment Information">
              <Field label="Employee ID" value={employee.refNumber} mono />
              <Field label="Department" value={employee.department?.name} />
              <Field label="Position" value={employee.position?.title} />
              <Field label="Employment Type" value={employee.employmentType?.replace(/_/g, " ")} />
              <Field label="Work Mode" value={employee.workMode?.replace(/_/g, " ")} />
              <Field label="Start Date" value={employee.startDate ? new Date(employee.startDate).toLocaleDateString("en-AU") : null} />
              <Field label="Probation End" value={employee.probationEnd ? new Date(employee.probationEnd).toLocaleDateString("en-AU") : null} />
            </Section>
          </div>
        </TabsContent>

        {/* Onboarding Tab */}
        <TabsContent value="onboarding">
          <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-6">
            {/* Progress bar */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-gray-700">Onboarding Progress</p>
                <p className="text-sm font-semibold text-brand-secondary">{progress}%</p>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-brand-secondary rounded-full transition-all" style={{ width: `${progress}%` }} />
              </div>
              <p className="text-xs text-gray-500 mt-1">Current step: {ONBOARDING_STEP_LABELS[employee.onboardingStep as OnboardingStep]}</p>
            </div>

            {/* Steps */}
            <div className="space-y-4">
              {ONBOARDING_STEPS_ORDERED.map((step, idx) => {
                const stepIdx = ONBOARDING_STEPS_ORDERED.indexOf(employee.onboardingStep as OnboardingStep);
                const isPast = idx < stepIdx;
                const isCurrent = idx === stepIdx;
                const tasks = tasksByStep[step] ?? [];
                const allDone = tasks.length > 0 && tasks.every((t: any) => t.completed);

                return (
                  <div key={step} className={`border rounded-xl p-4 ${isCurrent ? "border-brand-secondary bg-blue-50/30" : isPast ? "border-green-200 bg-green-50/20" : "border-gray-100"}`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {isPast || (isCurrent && allDone) ? (
                          <CheckCircle2 className="w-5 h-5 text-green-500" />
                        ) : (
                          <Circle className={`w-5 h-5 ${isCurrent ? "text-brand-secondary" : "text-gray-300"}`} />
                        )}
                        <span className={`text-sm font-medium ${isCurrent ? "text-brand-primary" : isPast ? "text-green-700" : "text-gray-400"}`}>
                          {ONBOARDING_STEP_LABELS[step]}
                        </span>
                      </div>
                      {isCurrent && allDone && idx < ONBOARDING_STEPS_ORDERED.length - 1 && (
                        <Button size="sm" onClick={() => advanceStep(ONBOARDING_STEPS_ORDERED[idx + 1])}>
                          Advance <ChevronRight className="w-3 h-3 ml-1" />
                        </Button>
                      )}
                    </div>
                    {tasks.length > 0 && (
                      <ul className="space-y-1.5 ml-7">
                        {tasks.map((task: any) => (
                          <li key={task.id} className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={task.completed}
                              onChange={(e) => toggleTask(task.id, e.target.checked)}
                              className="rounded"
                            />
                            <span className={`text-sm ${task.completed ? "line-through text-gray-400" : "text-gray-700"}`}>
                              {task.title}
                              {task.required && !task.completed && <span className="text-red-400 ml-1">*</span>}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </TabsContent>

        {/* Documents Tab */}
        <TabsContent value="documents">
          <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-700">{employee.documents.length} document(s)</p>
            </div>
            {employee.documents.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">No documents uploaded yet.</p>
            ) : (
              <div className="space-y-2">
                {employee.documents.map((doc: any) => (
                  <div key={doc.id} className="flex items-center gap-3 p-3 border border-gray-100 rounded-lg hover:bg-gray-50">
                    <FileText className="w-4 h-4 text-gray-400 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{doc.name}</p>
                      <p className="text-xs text-gray-400">{DOC_CATEGORY_LABELS[doc.category as keyof typeof DOC_CATEGORY_LABELS]}</p>
                    </div>
                    {doc.expiryDate && (
                      <span className={`text-xs px-2 py-0.5 rounded-full ${new Date(doc.expiryDate) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-600"}`}>
                        Exp: {new Date(doc.expiryDate).toLocaleDateString("en-AU")}
                      </span>
                    )}
                    <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-xs text-brand-secondary hover:underline">View</a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Training Tab */}
        <TabsContent value="training">
          <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-3">
            {employee.trainingRecords.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">No training records yet.</p>
            ) : (
              employee.trainingRecords.map((rec: any) => (
                <div key={rec.id} className="flex items-center gap-3 p-3 border border-gray-100 rounded-lg">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800">{rec.title}</p>
                    <p className="text-xs text-gray-400">{rec.provider ?? "Internal"} · {rec.category}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    rec.status === "COMPLETED" ? "bg-green-100 text-green-700" :
                    rec.status === "IN_PROGRESS" ? "bg-blue-100 text-blue-700" :
                    rec.status === "EXPIRED" ? "bg-red-100 text-red-700" :
                    "bg-gray-100 text-gray-600"
                  }`}>
                    {TRAINING_STATUS_LABELS[rec.status as keyof typeof TRAINING_STATUS_LABELS]}
                  </span>
                  {rec.score != null && <span className="text-xs text-gray-500">{rec.score}%</span>}
                </div>
              ))
            )}
          </div>
        </TabsContent>

        {/* Skills Tab */}
        <TabsContent value="skills">
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            {employee.skills.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">No skills recorded yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {employee.skills.map((s: any) => (
                  <span key={s.id} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm">
                    {s.skill}
                    <span className="text-xs text-blue-400">· {s.level.toLowerCase()}</span>
                    {s.verified && <CheckCircle2 className="w-3 h-3 text-green-500" />}
                  </span>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Emergency Contacts Tab */}
        <TabsContent value="emergency">
          <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-3">
            {employee.emergencyContacts.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">No emergency contacts recorded.</p>
            ) : (
              employee.emergencyContacts.map((c: any) => (
                <div key={c.id} className="p-4 border border-gray-100 rounded-xl">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium text-gray-900">{c.name}</p>
                    {c.primary && <span className="text-xs bg-brand-secondary/10 text-brand-secondary px-2 py-0.5 rounded-full">Primary</span>}
                  </div>
                  <p className="text-sm text-gray-500">{c.relationship} · {c.phone}</p>
                  {c.email && <p className="text-sm text-gray-400">{c.email}</p>}
                </div>
              ))
            )}
          </div>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history">
          <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-3">
            {employee.statusHistory.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">No status history.</p>
            ) : (
              <div className="relative pl-6 border-l-2 border-gray-100 space-y-4">
                {employee.statusHistory.map((h: any) => (
                  <div key={h.id} className="relative">
                    <div className="absolute -left-[25px] w-3 h-3 rounded-full bg-brand-secondary border-2 border-white" />
                    <p className="text-sm font-medium text-gray-800">
                      {h.fromStatus ? `${EMPLOYEE_STATUS_LABELS[h.fromStatus as EmployeeStatus]} → ` : ""}
                      {EMPLOYEE_STATUS_LABELS[h.toStatus as EmployeeStatus]}
                    </p>
                    {h.reason && <p className="text-xs text-gray-500">{h.reason}</p>}
                    <p className="text-xs text-gray-400">{new Date(h.createdAt).toLocaleString("en-AU")}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-900 mb-3 pb-2 border-b border-gray-100">{title}</h3>
      <dl className="space-y-2">{children}</dl>
    </div>
  );
}

function Field({ label, value, mono }: { label: string; value?: string | null; mono?: boolean }) {
  return (
    <div className="flex gap-2">
      <dt className="text-xs text-gray-400 w-32 shrink-0 pt-0.5">{label}</dt>
      <dd className={`text-sm text-gray-800 ${mono ? "font-mono" : ""}`}>{value ?? "—"}</dd>
    </div>
  );
}

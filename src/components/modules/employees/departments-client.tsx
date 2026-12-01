"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Building2, Plus, Users, Briefcase } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Props {
  departments: any[];
  employees: any[];
}

export function DepartmentsClient({ departments, employees }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/employees/departments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(fd.entries())),
      });
      if (!res.ok) throw new Error();
      toast({ title: "Department created" });
      setShowForm(false);
      router.refresh();
    } catch {
      toast({ title: "Error", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={() => setShowForm(true)} className="gap-2">
          <Plus className="w-4 h-4" /> New Department
        </Button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">New Department</h3>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Name *</label>
              <input name="name" required className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-secondary/30" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Code *</label>
              <input name="code" required placeholder="e.g. OPS" className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-secondary/30" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
              <input name="description" className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-secondary/30" />
            </div>
            <div className="md:col-span-3 flex gap-3">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit" disabled={loading}>{loading ? "Creating..." : "Create"}</Button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {departments.map((dept: any) => (
          <div key={dept.id} className="bg-white rounded-xl border border-gray-100 p-5 space-y-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-secondary/10 flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-brand-secondary" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{dept.name}</p>
                  <p className="text-xs font-mono text-gray-400">{dept.code}</p>
                </div>
              </div>
            </div>
            {dept.description && <p className="text-sm text-gray-500">{dept.description}</p>}
            <div className="flex gap-4 pt-1 border-t border-gray-50">
              <div className="flex items-center gap-1.5 text-sm text-gray-500">
                <Users className="w-3.5 h-3.5" />
                <span>{dept._count.employees} employees</span>
              </div>
              <div className="flex items-center gap-1.5 text-sm text-gray-500">
                <Briefcase className="w-3.5 h-3.5" />
                <span>{dept._count.positions} positions</span>
              </div>
            </div>
            {dept.positions.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {dept.positions.slice(0, 4).map((p: any) => (
                  <span key={p.id} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{p.title}</span>
                ))}
                {dept.positions.length > 4 && (
                  <span className="text-xs text-gray-400">+{dept.positions.length - 4} more</span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

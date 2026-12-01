"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Pagination } from "@/components/shared/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { ExternalLink, ToggleLeft, ToggleRight } from "lucide-react";
import { PricingType } from "@prisma/client";
import { PRICING_LABELS } from "@/modules/services";

const STATUS_COLORS: Record<string, string> = {
  NEW: "bg-blue-100 text-blue-700",
  CONTACTED: "bg-yellow-100 text-yellow-700",
  QUALIFIED: "bg-purple-100 text-purple-700",
  PROPOSAL_SENT: "bg-orange-100 text-orange-700",
  CLOSED_WON: "bg-green-100 text-green-700",
  CLOSED_LOST: "bg-red-100 text-red-700",
};

const INQUIRY_STATUSES = ["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL_SENT", "CLOSED_WON", "CLOSED_LOST"];

interface Props {
  tab: string;
  services: any[];
  categories: any[];
  inquiries: any[];
  servicesTotal: number;
  inquiriesTotal: number;
  page: number;
  pageSize: number;
  search: string;
  categoryFilter: string;
}

export function ServicesAdminTable({
  tab, services, categories, inquiries,
  servicesTotal, inquiriesTotal, page, pageSize, search, categoryFilter,
}: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [updating, setUpdating] = useState<string | null>(null);

  async function toggleServiceStatus(id: string, active: boolean) {
    setUpdating(id);
    try {
      await fetch(`/api/services/admin/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !active }),
      });
      router.refresh();
    } catch {
      toast({ title: "Error", description: "Failed to update service", variant: "destructive" });
    } finally {
      setUpdating(null);
    }
  }

  async function updateInquiryStatus(id: string, status: string) {
    setUpdating(id);
    try {
      await fetch(`/api/services/inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      router.refresh();
    } catch {
      toast({ title: "Error", description: "Failed to update inquiry", variant: "destructive" });
    } finally {
      setUpdating(null);
    }
  }

  function buildUrl(params: Record<string, string>) {
    const p = new URLSearchParams({ tab, ...(search && { search }), ...(categoryFilter && { category: categoryFilter }), page: String(page), ...params });
    return `/dashboard/services?${p.toString()}`;
  }

  if (tab === "services") {
    return (
      <div>
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <SearchInput
            placeholder="Search services..."
            paramName="search"
          />
          <select
            value={categoryFilter}
            onChange={(e) => router.push(buildUrl({ category: e.target.value, page: "1" }))}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="">All Categories</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div className="bg-white rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-brand-bg border-b border-border">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Service</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Category</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Pricing</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Packages</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Inquiries</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {services.map((svc) => (
                <tr key={svc.id} className="hover:bg-brand-bg/50 transition-colors">
                  <td className="px-4 py-3 font-medium text-brand-primary">{svc.name}</td>
                  <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{svc.category?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell text-xs">
                    {PRICING_LABELS[svc.pricingType as PricingType]}
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <span className="text-xs bg-brand-bg px-2 py-0.5 rounded-full">{svc._count?.packages ?? 0}</span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <span className="text-xs bg-brand-bg px-2 py-0.5 rounded-full">{svc._count?.inquiries ?? 0}</span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleServiceStatus(svc.id, svc.active)}
                      disabled={updating === svc.id}
                      className="flex items-center gap-1.5 text-xs"
                    >
                      {svc.active
                        ? <><ToggleRight className="w-5 h-5 text-green-500" /><span className="text-green-600">Active</span></>
                        : <><ToggleLeft className="w-5 h-5 text-muted-foreground" /><span className="text-muted-foreground">Inactive</span></>
                      }
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/services/${svc.slug}`} target="_blank">
                      <Button variant="ghost" size="icon" title="View public page">
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {services.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">No services found.</div>
          )}
        </div>

        <Pagination
          total={servicesTotal}
          page={page}
          pageSize={pageSize}
          onPageChange={(p) => router.push(buildUrl({ page: String(p) }))}
        />
      </div>
    );
  }

  if (tab === "inquiries") {
    return (
      <div>
        <div className="mb-4">
          <SearchInput
            placeholder="Search by company or email..."
            paramName="search"
          />
        </div>

        <div className="bg-white rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-brand-bg border-b border-border">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Company</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Contact</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Service</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Industry</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {inquiries.map((inq) => (
                <tr key={inq.id} className="hover:bg-brand-bg/50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-brand-primary">{inq.companyName}</p>
                    <p className="text-xs text-muted-foreground">{inq.email}</p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                    <p>{inq.contactPerson}</p>
                    <p className="text-xs">{inq.phone}</p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell text-xs">
                    {inq.service?.name ?? inq.serviceRequested ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell text-xs">{inq.industry ?? "—"}</td>
                  <td className="px-4 py-3">
                    <select
                      value={inq.status}
                      onChange={(e) => updateInquiryStatus(inq.id, e.target.value)}
                      disabled={updating === inq.id}
                      className={`text-xs font-medium px-2 py-1 rounded-full border-0 cursor-pointer ${STATUS_COLORS[inq.status] ?? "bg-gray-100 text-gray-700"}`}
                    >
                      {INQUIRY_STATUSES.map((s) => (
                        <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground hidden md:table-cell">
                    {new Date(inq.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {inquiries.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">No inquiries yet.</div>
          )}
        </div>

        <Pagination
          total={inquiriesTotal}
          page={page}
          pageSize={pageSize}
          onPageChange={(p) => router.push(buildUrl({ page: String(p) }))}
        />
      </div>
    );
  }

  // Categories tab
  return (
    <div className="bg-white rounded-xl border border-border overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-brand-bg border-b border-border">
          <tr>
            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Category</th>
            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Slug</th>
            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Order</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {categories.map((cat) => (
            <tr key={cat.id} className="hover:bg-brand-bg/50 transition-colors">
              <td className="px-4 py-3 font-medium text-brand-primary">{cat.name}</td>
              <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{cat.slug}</td>
              <td className="px-4 py-3">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cat.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                  {cat.active ? "Active" : "Inactive"}
                </span>
              </td>
              <td className="px-4 py-3 text-muted-foreground">{cat.sortOrder}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

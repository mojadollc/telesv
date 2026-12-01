"use client";

import { useState, useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

interface AuditLog {
  id: string;
  userId: string;
  module: string;
  action: string;
  dataAccessed: string[];
  flagged: boolean;
  flagReason?: string;
  ip?: string;
  createdAt: string;
}

export function AiAuditLogTable() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page) });
    if (flaggedOnly) params.set("flagged", "true");
    const res = await fetch(`/api/ai/history?${params}`);
    if (res.ok) {
      const data = await res.json();
      setLogs(data.logs);
      setTotal(data.total);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, [page, flaggedOnly]); // eslint-disable-line

  const MODULE_COLORS: Record<string, string> = {
    PUBLIC: "bg-blue-100 text-blue-700",
    SALES: "bg-green-100 text-green-700",
    CLIENT: "bg-purple-100 text-purple-700",
    RECRUITMENT: "bg-orange-100 text-orange-700",
    MANAGEMENT: "bg-brand-primary/10 text-brand-primary",
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{total} entries</span>
          <button
            onClick={() => setFlaggedOnly(!flaggedOnly)}
            className={cn(
              "flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border transition-colors",
              flaggedOnly
                ? "bg-amber-100 border-amber-300 text-amber-700"
                : "border-border text-muted-foreground hover:border-amber-300",
            )}
          >
            <AlertTriangle className="w-3 h-3" />
            Flagged only
          </button>
        </div>
        <Button variant="ghost" size="sm" onClick={load} disabled={loading}>
          <RefreshCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} />
        </Button>
      </div>

      <div className="rounded-lg border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Time</th>
              <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Module</th>
              <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Action</th>
              <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Data accessed</th>
              <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">IP</th>
              <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Flag</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {logs.map((log) => (
              <tr key={log.id} className={cn("hover:bg-muted/30", log.flagged && "bg-amber-50")}>
                <td className="px-4 py-2.5 text-muted-foreground whitespace-nowrap">
                  {format(new Date(log.createdAt), "dd MMM HH:mm")}
                </td>
                <td className="px-4 py-2.5">
                  <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", MODULE_COLORS[log.module] ?? "bg-muted text-muted-foreground")}>
                    {log.module}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-muted-foreground">{log.action}</td>
                <td className="px-4 py-2.5">
                  <div className="flex flex-wrap gap-1">
                    {log.dataAccessed.map((d) => (
                      <Badge key={d} variant="outline" className="text-[10px] h-4">
                        {d}
                      </Badge>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-2.5 text-muted-foreground text-xs">{log.ip ?? "—"}</td>
                <td className="px-4 py-2.5">
                  {log.flagged && (
                    <span title={log.flagReason} className="flex items-center gap-1 text-amber-600 text-xs">
                      <AlertTriangle className="w-3 h-3" />
                      Flagged
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {!loading && logs.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground text-sm">
                  No audit logs found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {total > 50 && (
        <div className="flex justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <Button variant="outline" size="sm" disabled={page * 50 >= total} onClick={() => setPage(page + 1)}>
            Next
          </Button>
        </div>
      )}
    </div>
  );
}

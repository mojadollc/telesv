"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/shared/pagination";

interface LogEntry {
  id: string;
  eventType: string;
  channel: string;
  status: string;
  userId: string | null;
  email: string | null;
  attempts: number;
  lastError: string | null;
  sentAt: string | null;
  createdAt: string;
}

const STATUS_COLORS: Record<string, string> = {
  SENT: "bg-emerald-100 text-emerald-700",
  FAILED: "bg-red-100 text-red-700",
  PENDING: "bg-amber-100 text-amber-700",
  SKIPPED: "bg-gray-100 text-gray-600",
};

export function NotificationHistoryClient() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const pageSize = 20;

  useEffect(() => {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (status) params.set("status", status);
    fetch(`/api/notifications/history?${params}`)
      .then((r) => r.json())
      .then((r) => {
        if (r.success) { setLogs(r.data.logs); setTotal(r.data.meta.total); }
      });
  }, [page, status]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="SENT">Sent</option>
          <option value="FAILED">Failed</option>
          <option value="PENDING">Pending</option>
          <option value="SKIPPED">Skipped</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-brand-bg/50">
              <tr className="border-b text-left text-muted-foreground">
                <th className="px-4 py-3 font-medium">Event</th>
                <th className="px-4 py-3 font-medium">Channel</th>
                <th className="px-4 py-3 font-medium">Recipient</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Attempts</th>
                <th className="px-4 py-3 font-medium">Sent At</th>
                <th className="px-4 py-3 font-medium">Error</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b last:border-0 hover:bg-brand-bg/30">
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{log.eventType}</td>
                  <td className="px-4 py-3">{log.channel}</td>
                  <td className="px-4 py-3 text-xs">{log.email ?? log.userId ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[log.status] ?? "bg-gray-100 text-gray-600"}`}>
                      {log.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">{log.attempts}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {log.sentAt ? format(new Date(log.sentAt), "dd MMM HH:mm") : "—"}
                  </td>
                  <td className="px-4 py-3 text-xs text-red-500 max-w-[200px] truncate" title={log.lastError ?? ""}>
                    {log.lastError ?? "—"}
                  </td>
                </tr>
              ))}
              {!logs.length && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">No logs found</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination total={total} page={page} pageSize={pageSize} onPageChange={setPage} />
      </div>
    </div>
  );
}

import { cn } from "@/lib/utils";

interface Column<T> {
  key: string;
  label: string;
  render?: (row: T) => React.ReactNode;
  className?: string;
  mobileHide?: boolean; // hide column on mobile
}

interface ResponsiveTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyField: keyof T;
  emptyMessage?: string;
  cardMode?: boolean; // stack as cards on mobile
  className?: string;
}

export function ResponsiveTable<T extends Record<string, unknown>>({
  columns, data, keyField, emptyMessage = "No records found", cardMode = false, className,
}: ResponsiveTableProps<T>) {
  const visibleCols = columns;
  const mobileCols  = columns.filter((c) => !c.mobileHide);

  return (
    <div className={cn("w-full", className)}>
      {/* Desktop table */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-muted-foreground">
              {visibleCols.map((col) => (
                <th key={col.key} className={cn("pb-2.5 font-medium pr-4 whitespace-nowrap", col.className)}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={String(row[keyField])} className="border-b last:border-0 hover:bg-brand-bg/40 transition-colors">
                {visibleCols.map((col) => (
                  <td key={col.key} className={cn("py-3 pr-4", col.className)}>
                    {col.render ? col.render(row) : String(row[col.key] ?? "—")}
                  </td>
                ))}
              </tr>
            ))}
            {!data.length && (
              <tr>
                <td colSpan={visibleCols.length} className="py-8 text-center text-muted-foreground">
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="sm:hidden space-y-3">
        {data.map((row) => (
          <div key={String(row[keyField])} className="bg-white rounded-xl border border-border p-4 shadow-sm">
            {mobileCols.map((col, i) => (
              <div key={col.key} className={cn("flex items-start justify-between gap-3", i > 0 && "mt-2.5 pt-2.5 border-t border-border/50")}>
                <span className="text-xs font-medium text-muted-foreground shrink-0 w-28">{col.label}</span>
                <span className="text-sm text-right">
                  {col.render ? col.render(row) : String(row[col.key] ?? "—")}
                </span>
              </div>
            ))}
          </div>
        ))}
        {!data.length && (
          <div className="py-8 text-center text-muted-foreground text-sm">{emptyMessage}</div>
        )}
      </div>
    </div>
  );
}

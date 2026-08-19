import type { ReactNode } from "react";

import { EmptyState } from "@/components/dashboard/empty-state";

export type DataTableColumn<T> = {
  key: string;
  header: string;
  className?: string;
  render: (row: T) => ReactNode;
};

export function DataTable<T>({
  rows,
  columns,
  rowKey,
  minWidth = 820,
}: {
  rows: T[];
  columns: DataTableColumn<T>[];
  rowKey: (row: T) => string | number;
  minWidth?: number;
}) {
  if (!rows.length) return <EmptyState message="Filtrelere uygun kayıt bulunamadı." />;

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left" style={{ minWidth }}>
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50">
            {columns.map((column) => (
              <th key={column.key} className={`px-5 py-3 text-xs font-semibold uppercase text-slate-500 ${column.className ?? ""}`}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={rowKey(row)} className="bg-white hover:bg-slate-50/70">
              {columns.map((column) => (
                <td key={column.key} className={`px-5 py-3.5 text-sm text-slate-600 ${column.className ?? ""}`}>
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

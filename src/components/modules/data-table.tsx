import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { EmptyState } from "@/components/dashboard/empty-state";
import type { SearchParamRecord } from "@/lib/modules/query";
import { queryString } from "@/lib/modules/query";
import type { SortOrder } from "@/lib/modules/sorting";

export type DataTableColumn<T> = {
  key: string;
  header: string;
  className?: string;
  sortKey?: string;
  render: (row: T) => ReactNode;
};

type TableSorting = {
  basePath: string;
  params: SearchParamRecord;
  sort: string;
  order: SortOrder;
};

export function DataTable<T>({
  rows,
  columns,
  rowKey,
  minWidth = 820,
  sorting,
}: {
  rows: T[];
  columns: DataTableColumn<T>[];
  rowKey: (row: T) => string | number;
  minWidth?: number;
  sorting?: TableSorting;
}) {
  if (!rows.length) return <EmptyState message="Filtrelere uygun kayıt bulunamadı." />;

  return (
    <div className="overflow-x-auto overscroll-x-contain">
      <table className="w-full border-collapse text-left" style={{ minWidth }}>
        <caption className="sr-only">Filtrelenen veri kayıtları</caption>
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/90">
            {columns.map((column) => {
              const active = Boolean(sorting && column.sortKey === sorting.sort);
              const nextOrder: SortOrder = active && sorting?.order === "asc" ? "desc" : "asc";
              const Icon = active ? (sorting?.order === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;
              return (
                <th
                  key={column.key}
                  aria-sort={active ? (sorting?.order === "asc" ? "ascending" : "descending") : undefined}
                  className={`whitespace-nowrap px-5 py-3.5 text-[11px] font-semibold uppercase text-slate-500 ${active ? "bg-blue-50/70 text-blue-800" : ""} ${column.className ?? ""}`}
                >
                  {sorting && column.sortKey ? (
                    <Link
                      href={`${sorting.basePath}?${queryString(sorting.params, { sort: column.sortKey, order: nextOrder, page: 1 })}`}
                      className={`inline-flex items-center gap-1.5 rounded-sm outline-none hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-blue-500 ${active ? "text-blue-700" : ""}`}
                    >
                      {column.header}
                      <Icon className="size-3.5" aria-hidden="true" />
                    </Link>
                  ) : column.header}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={rowKey(row)} className="bg-white transition-colors hover:bg-blue-50/35">
              {columns.map((column) => (
                <td key={column.key} className={`max-w-sm px-5 py-4 text-sm leading-5 text-slate-600 ${column.className ?? ""}`}>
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

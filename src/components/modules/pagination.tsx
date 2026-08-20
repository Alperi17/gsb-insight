import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

import type { SearchParamRecord } from "@/lib/modules/query";
import { queryString } from "@/lib/modules/query";
import type { PaginationMeta } from "@/lib/modules/types";

export function Pagination({ basePath, params, pagination }: { basePath: string; params: SearchParamRecord; pagination: PaginationMeta }) {
  const { page, total, totalPages } = pagination;
  if (!total) return null;

  const link = (target: number) => `${basePath}?${queryString(params, { page: target })}`;
  const shared = "flex h-9 items-center gap-1 rounded-md border border-slate-300 px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-blue-500";
  const firstRecord = (page - 1) * pagination.pageSize + 1;
  const lastRecord = Math.min(page * pagination.pageSize, total);
  const pages = Array.from(new Set([1, page - 1, page, page + 1, totalPages].filter((item) => item >= 1 && item <= totalPages))).sort((a, b) => a - b);

  return (
    <nav aria-label="Sayfalama" className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50/40 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-500"><span className="font-semibold text-slate-800">{firstRecord}-{lastRecord}</span> / {total} kayıt</p>
      <div className="flex items-center gap-2">
        {page > 1 ? <Link href={link(page - 1)} aria-label="Önceki sayfa" className={`${shared} text-slate-600 hover:bg-white`}><ChevronLeft className="size-4" />Önceki</Link> : <span aria-disabled="true" className={`${shared} cursor-not-allowed border-slate-200 text-slate-300`}><ChevronLeft className="size-4" />Önceki</span>}
        <div className="hidden items-center gap-1 md:flex">{pages.map((item, index) => <span key={item} className="contents">{index > 0 && item - pages[index - 1] > 1 ? <span className="px-1 text-slate-400">…</span> : null}<Link href={link(item)} aria-current={item === page ? "page" : undefined} aria-label={`${item}. sayfa`} className={`grid size-9 place-items-center rounded-md text-sm font-medium ${item === page ? "bg-blue-700 text-white" : "text-slate-600 hover:bg-white"}`}>{item}</Link></span>)}</div>
        {page < totalPages ? <Link href={link(page + 1)} aria-label="Sonraki sayfa" className={`${shared} text-slate-600 hover:bg-white`}>Sonraki<ChevronRight className="size-4" /></Link> : <span aria-disabled="true" className={`${shared} cursor-not-allowed border-slate-200 text-slate-300`}>Sonraki<ChevronRight className="size-4" /></span>}
      </div>
    </nav>
  );
}

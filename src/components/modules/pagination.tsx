import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

import type { SearchParamRecord } from "@/lib/modules/query";
import { queryString } from "@/lib/modules/query";
import type { PaginationMeta } from "@/lib/modules/types";

export function Pagination({ basePath, params, pagination }: { basePath: string; params: SearchParamRecord; pagination: PaginationMeta }) {
  const { page, total, totalPages } = pagination;
  if (!total) return null;

  const link = (target: number) => `${basePath}?${queryString(params, { page: target })}`;
  const shared = "flex h-9 items-center gap-1 rounded-md border border-slate-200 px-3 text-sm font-medium";

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-500"><span className="font-medium text-slate-700">{total}</span> kayıt · Sayfa {page}/{totalPages}</p>
      <div className="flex items-center gap-2">
        {page > 1 ? <Link href={link(page - 1)} className={`${shared} text-slate-600 hover:bg-slate-50`}><ChevronLeft className="size-4" />Önceki</Link> : <span className={`${shared} cursor-not-allowed text-slate-300`}><ChevronLeft className="size-4" />Önceki</span>}
        {page < totalPages ? <Link href={link(page + 1)} className={`${shared} text-slate-600 hover:bg-slate-50`}>Sonraki<ChevronRight className="size-4" /></Link> : <span className={`${shared} cursor-not-allowed text-slate-300`}>Sonraki<ChevronRight className="size-4" /></span>}
      </div>
    </div>
  );
}

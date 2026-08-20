import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { ProvenanceBadge } from "@/components/analytics/provenance-badge";
import type { AnalyticsProvenance } from "@/lib/analytics/types";

export function ChartPanel({
  title,
  description,
  children,
  className = "",
  detailHref,
  provenance,
  sourceLabel,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  className?: string;
  detailHref?: string;
  provenance?: AnalyticsProvenance;
  sourceLabel?: string;
}) {
  return (
    <section className={`overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_1px_2px_rgb(15_23_42_/_0.03)] ${className}`}>
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-950">{title}</h2>
          <p className="mt-1 text-sm text-slate-500">{description}</p>
          {sourceLabel ? <p className="mt-2 text-[11px] font-medium text-slate-400">Kaynak: {sourceLabel}</p> : null}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          {provenance ? <ProvenanceBadge provenance={provenance} /> : null}
          {detailHref ? (
          <Link href={detailHref} className="flex shrink-0 items-center gap-1 rounded-sm text-xs font-medium text-blue-700 outline-none hover:text-blue-900 focus-visible:ring-2 focus-visible:ring-blue-500">
            Detaya git
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
          ) : null}
        </div>
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

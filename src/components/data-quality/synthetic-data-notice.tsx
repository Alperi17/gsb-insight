import { FlaskConical } from "lucide-react";

import { DataSourceBadge } from "@/components/data-quality/data-source-badge";

export function SyntheticDataNotice({ title = "Sentetik Analiz Verisi", children }: { title?: string; children: React.ReactNode }) {
  return (
    <div className="border-l-4 border-amber-500 bg-amber-50/70 px-4 py-4 sm:px-5">
      <div className="flex items-start gap-3">
        <FlaskConical className="mt-0.5 size-5 shrink-0 text-amber-700" aria-hidden="true" />
        <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><p className="text-sm font-semibold text-slate-900">{title}</p><DataSourceBadge provenance="synthetic" label="Sentetik analiz verisi" /></div><div className="mt-1 text-sm leading-6 text-slate-600">{children}</div></div>
      </div>
    </div>
  );
}

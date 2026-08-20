import { Activity, BedDouble, Building2, Dumbbell, UsersRound } from "lucide-react";

import { formatAnalyticsValue } from "@/lib/analytics/format";
import type { DistrictMetrics } from "@/lib/analytics/types";

export function DistrictSummaryCard({ data }: { data: DistrictMetrics }) {
  const metrics = [
    { label: "Tesis", value: data.facilities.total, icon: Building2 },
    { label: "Yurt kapasitesi", value: data.dormitories.capacity, icon: BedDouble },
    { label: "Etkinlik", value: data.events.total, icon: Activity },
    { label: "Etkinlik katılımcısı", value: data.events.participants, icon: UsersRound },
    { label: "Sporcu", value: data.sportBranches.athletes, icon: Dumbbell },
  ];
  return (
    <article className="rounded-lg border border-slate-200 border-t-blue-600 bg-white p-5 shadow-[0_1px_2px_rgb(15_23_42_/_0.03)]">
      <h2 className="text-base font-semibold text-slate-950">{data.district}</h2>
      <div className="mt-4 divide-y divide-slate-100">
        {metrics.map((item) => <div key={item.label} className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0"><span className="flex items-center gap-2 text-xs text-slate-500"><item.icon className="size-3.5 text-blue-700" aria-hidden="true" />{item.label}</span><strong className="text-sm tabular-nums text-slate-900">{formatAnalyticsValue(item.value, "number")}</strong></div>)}
      </div>
    </article>
  );
}

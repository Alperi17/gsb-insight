import {
  BedDouble,
  Building2,
  CalendarDays,
  CircleGauge,
  MonitorCheck,
  Users,
  UserRoundCheck,
  UsersRound,
} from "lucide-react";

import type { DashboardKpi, DashboardKpiId } from "@/lib/dashboard/types";

const numberFormatter = new Intl.NumberFormat("tr-TR");
const percentFormatter = new Intl.NumberFormat("tr-TR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const icons: Record<DashboardKpiId, typeof Building2> = {
  facilities: Building2,
  youthCenters: UsersRound,
  dormitories: BedDouble,
  events: CalendarDays,
  personnel: UserRoundCheck,
  occupancyRate: CircleGauge,
  openTickets: MonitorCheck,
  participants: Users,
};

const provenanceLabels = {
  real: "Gerçek veri",
  synthetic: "Sentetik veri",
  mixed: "Karma veri",
} as const;

const provenanceStyles = {
  real: "bg-blue-50 text-blue-700",
  synthetic: "bg-slate-100 text-slate-600",
  mixed: "bg-amber-50 text-amber-700",
} as const;

function formatValue(kpi: DashboardKpi) {
  return kpi.format === "percent"
    ? `%${percentFormatter.format(kpi.value)}`
    : numberFormatter.format(kpi.value);
}

export function KpiGrid({ kpis }: { kpis: DashboardKpi[] }) {
  return (
    <section aria-label="Temel göstergeler" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map((kpi, index) => {
        const Icon = icons[kpi.id];
        const accent = index === 6 ? "bg-red-600" : "bg-blue-700";

        return (
          <article key={kpi.id} className="relative min-h-36 overflow-hidden rounded-lg border border-slate-200 bg-white p-5">
            <span className={`absolute inset-y-0 left-0 w-1 ${accent}`} aria-hidden="true" />
            <div className="flex items-start justify-between gap-3">
              <span className="grid size-10 place-items-center rounded-lg bg-slate-100 text-slate-700">
                <Icon className="size-5" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span className={`rounded px-2 py-1 text-[11px] font-medium ${provenanceStyles[kpi.provenance]}`}>
                {provenanceLabels[kpi.provenance]}
              </span>
            </div>
            <p className="mt-4 text-2xl font-semibold tabular-nums text-slate-950">{formatValue(kpi)}</p>
            <p className="mt-1 text-sm text-slate-500">{kpi.label}</p>
          </article>
        );
      })}
    </section>
  );
}

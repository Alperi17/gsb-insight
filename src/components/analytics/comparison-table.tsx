import { formatAnalyticsValue } from "@/lib/analytics/format";
import type { ComparisonSection } from "@/lib/analytics/types";
import { ProvenanceBadge } from "@/components/analytics/provenance-badge";

export function ComparisonTable({ districts, sections }: { districts: string[]; sections: ComparisonSection[] }) {
  return (
    <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="border-b border-slate-100 px-5 py-4 sm:px-6"><h2 className="text-base font-semibold text-slate-950">Karşılaştırma Tablosu</h2><p className="mt-1 text-sm text-slate-500">Seçilen ilçelerin tüm analitik metrikleri aynı görünümde.</p></div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left" style={{ minWidth: 300 + districts.length * 150 }}>
          <thead><tr className="border-b border-slate-200 bg-slate-50"><th className="sticky left-0 z-10 min-w-72 bg-slate-50 px-5 py-3 text-xs font-semibold uppercase text-slate-500">Metrik</th>{districts.map((district) => <th key={district} className="min-w-36 px-5 py-3 text-right text-xs font-semibold uppercase text-slate-500">{district}</th>)}</tr></thead>
          <tbody>
            {sections.map((section) => <SectionRows key={section.key} section={section} districts={districts} />)}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function SectionRows({ section, districts }: { section: ComparisonSection; districts: string[] }) {
  return <><tr><th colSpan={districts.length + 1} className="border-y border-slate-200 bg-slate-50 px-5 py-2.5 text-xs font-semibold uppercase text-slate-700">{section.label}</th></tr>{section.metrics.map((metric) => <tr key={metric.key} className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/60"><th className="sticky left-0 bg-white px-5 py-3 font-normal"><div className="flex min-w-0 items-center gap-3"><span className="min-w-0 flex-1 text-sm text-slate-700">{metric.label}</span><ProvenanceBadge provenance={metric.provenance} /></div></th>{districts.map((district) => <td key={district} className={`px-5 py-3 text-right text-sm font-medium tabular-nums ${metric.values[district] === null ? "text-slate-400" : "text-slate-900"}`}>{formatAnalyticsValue(metric.values[district] ?? null, metric.format)}</td>)}</tr>)}</>;
}

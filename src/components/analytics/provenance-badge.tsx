import type { AnalyticsProvenance } from "@/lib/analytics/types";

const styles: Record<AnalyticsProvenance, string> = {
  real: "bg-blue-50 text-blue-700",
  synthetic: "bg-slate-100 text-slate-600",
  mixed: "bg-amber-50 text-amber-700",
  unavailable: "bg-red-50 text-red-700",
};
const labels: Record<AnalyticsProvenance, string> = { real: "Gerçek", synthetic: "Sentetik", mixed: "Karma hesap", unavailable: "İlçe verisi yok" };

export function ProvenanceBadge({ provenance }: { provenance: AnalyticsProvenance }) {
  return <span className={`inline-flex rounded px-2 py-1 text-[11px] font-medium ${styles[provenance]}`}>{labels[provenance]}</span>;
}

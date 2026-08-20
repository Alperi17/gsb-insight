import type { DataQualityProvenance } from "@/lib/data-quality/types";

const labels: Record<DataQualityProvenance, string> = { real: "Gerçek", synthetic: "Sentetik", mixed: "Karma", calculated: "Hesaplanan" };
const styles: Record<DataQualityProvenance, string> = {
  real: "bg-blue-50 text-blue-700",
  synthetic: "bg-slate-100 text-slate-600",
  mixed: "bg-amber-50 text-amber-700",
  calculated: "bg-emerald-50 text-emerald-700",
};

export function DataSourceBadge({ provenance, label }: { provenance: DataQualityProvenance; label?: string }) {
  return <span className={`inline-flex rounded px-2 py-1 text-[11px] font-semibold uppercase ${styles[provenance]}`}>{label ?? labels[provenance]}</span>;
}

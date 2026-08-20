import { Calculator, Database, FlaskConical, Layers3 } from "lucide-react";

import type { DataQualityProvenance } from "@/lib/data-quality/types";

const labels: Record<DataQualityProvenance, string> = { real: "Gerçek", synthetic: "Sentetik", mixed: "Karma", calculated: "Hesaplanan" };
const styles: Record<DataQualityProvenance, string> = {
  real: "bg-blue-50 text-blue-700",
  synthetic: "bg-slate-100 text-slate-600",
  mixed: "bg-amber-50 text-amber-700",
  calculated: "bg-emerald-50 text-emerald-700",
};
const icons = { real: Database, synthetic: FlaskConical, mixed: Layers3, calculated: Calculator };

export function DataSourceBadge({ provenance, label }: { provenance: DataQualityProvenance; label?: string }) {
  const Icon = icons[provenance];
  return <span className={`inline-flex items-center gap-1.5 rounded px-2 py-1 text-[11px] font-semibold uppercase ${styles[provenance]}`}><Icon className="size-3" aria-hidden="true" />{label ?? labels[provenance]}</span>;
}

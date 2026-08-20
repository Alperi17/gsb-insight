import type { AnalyticsProvenance } from "@/lib/analytics/types";
import { DataSourceBadge } from "@/components/data-quality/data-source-badge";

export function ProvenanceBadge({ provenance }: { provenance: AnalyticsProvenance }) {
  if (provenance === "unavailable") return <span className="inline-flex rounded bg-red-50 px-2 py-1 text-[11px] font-semibold text-red-700">İlçe verisi yok</span>;
  return <DataSourceBadge provenance={provenance} label={provenance === "mixed" ? "Karma hesap" : undefined} />;
}

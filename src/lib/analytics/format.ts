import type { AnalyticsFormat } from "@/lib/analytics/types";

const numberFormatter = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 });

export function formatAnalyticsValue(value: number | null, format: AnalyticsFormat) {
  if (value === null) return "—";
  if (format === "percent") return `%${numberFormatter.format(value)}`;
  if (format === "hours") return `${numberFormatter.format(value)} saat`;
  return numberFormatter.format(value);
}

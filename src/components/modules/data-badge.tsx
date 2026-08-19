export function DataBadge({ synthetic, label }: { synthetic: boolean; label?: string }) {
  return <span className={`rounded px-2 py-1 text-xs font-medium ${synthetic ? "bg-slate-100 text-slate-600" : "bg-blue-50 text-blue-700"}`}>{label ?? (synthetic ? "Sentetik" : "Gerçek")}</span>;
}

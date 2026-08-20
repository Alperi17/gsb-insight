import { Database, FlaskConical } from "lucide-react";

export function DataBadge({ synthetic, label }: { synthetic: boolean; label?: string }) {
  const Icon = synthetic ? FlaskConical : Database;
  return <span className={`inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs font-medium ${synthetic ? "bg-slate-100 text-slate-600" : "bg-blue-50 text-blue-700"}`}><Icon className="size-3.5" aria-hidden="true" />{label ?? (synthetic ? "Sentetik" : "Gerçek")}</span>;
}

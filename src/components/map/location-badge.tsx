import { CircleCheck, CircleHelp, MapPin } from "lucide-react";

import type { LocationAccuracy } from "@/lib/map/types";

const styles = {
  exact: "bg-emerald-50 text-emerald-700",
  district: "bg-amber-50 text-amber-800",
  unresolved: "bg-slate-100 text-slate-600",
};

export function LocationBadge({ accuracy, label }: { accuracy: LocationAccuracy; label: string }) {
  const Icon = accuracy === "exact" ? CircleCheck : accuracy === "district" ? MapPin : CircleHelp;
  return <span className={`inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs font-medium ${styles[accuracy]}`}><Icon className="size-3.5" aria-hidden="true" />{label}</span>;
}

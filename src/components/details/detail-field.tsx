import type { ReactNode } from "react";

export function DetailField({ label, value }: { label: string; value: ReactNode }) {
  const empty = value === null || value === undefined || value === "";
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold uppercase text-slate-400">{label}</dt>
      <dd className={`mt-1.5 break-words text-sm ${empty ? "text-slate-400" : "font-medium text-slate-800"}`}>
        {empty ? "Kayıt yok" : value}
      </dd>
    </div>
  );
}

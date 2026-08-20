import type { LucideIcon } from "lucide-react";

export function DetailStat({ label, value, Icon, tone = "blue" }: { label: string; value: string; Icon: LucideIcon; tone?: "blue" | "red" | "slate" }) {
  const tones = {
    blue: "bg-blue-50 text-blue-700",
    red: "bg-red-50 text-red-700",
    slate: "bg-slate-100 text-slate-600",
  };
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgb(15_23_42_/_0.03)]">
      <span className={`grid size-9 place-items-center rounded-md ${tones[tone]}`}><Icon className="size-4" aria-hidden="true" /></span>
      <p className="mt-4 text-xs font-semibold uppercase text-slate-400">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums text-slate-950">{value}</p>
    </div>
  );
}

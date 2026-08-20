import { DataSourceBadge } from "@/components/data-quality/data-source-badge";
import type { DataQualityGroup } from "@/lib/data-quality/types";

const number = new Intl.NumberFormat("tr-TR");
const date = new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeZone: "Europe/Istanbul" });

export function DataQualityTable({ groups }: { groups: DataQualityGroup[] }) {
  return (
    <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_1px_2px_rgb(15_23_42_/_0.03)]">
      <div className="border-b border-slate-100 px-5 py-4 sm:px-6"><h2 className="text-base font-semibold text-slate-950">Veri Grubu Envanteri</h2><p className="mt-1 text-sm text-slate-500">Kayıt adedi, kaynak, veri niteliği ve kapsama ilişkin güncel görünüm.</p></div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] border-collapse text-left text-sm">
          <thead><tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500"><th className="px-5 py-3">Veri grubu</th><th className="px-5 py-3 text-right">Kayıt</th><th className="px-5 py-3">Nitelik</th><th className="px-5 py-3">Kaynak</th><th className="px-5 py-3">Son güncelleme</th><th className="px-5 py-3">Kapsam ve açıklama</th></tr></thead>
          <tbody>{groups.map((group) => <tr key={group.key} className="border-b border-slate-100 align-top last:border-b-0 hover:bg-blue-50/30"><th className="px-5 py-4 font-semibold text-slate-900">{group.label}</th><td className="px-5 py-4 text-right font-semibold tabular-nums text-slate-900">{number.format(group.count)}</td><td className="px-5 py-4"><DataSourceBadge provenance={group.provenance} /></td><td className="max-w-60 px-5 py-4 text-xs leading-5 text-slate-600">{group.sources.join("; ")}</td><td className="whitespace-nowrap px-5 py-4 text-xs text-slate-600">{group.lastUpdated ? date.format(new Date(group.lastUpdated)) : "—"}</td><td className="max-w-sm px-5 py-4"><p className="text-xs leading-5 text-slate-700">{group.description}</p><p className="mt-1 text-xs leading-5 text-slate-400">{group.coverage}</p></td></tr>)}</tbody>
        </table>
      </div>
    </section>
  );
}

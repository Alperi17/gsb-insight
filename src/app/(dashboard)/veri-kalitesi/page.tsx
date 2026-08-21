import { Calculator, Database, Layers3, ShieldCheck, TestTube2 } from "lucide-react";
import type { Metadata } from "next";
import { connection } from "next/server";

import { DataQualityTable } from "@/components/data-quality/data-quality-table";
import { DataSourceBadge } from "@/components/data-quality/data-source-badge";
import { SyntheticDataNotice } from "@/components/data-quality/synthetic-data-notice";
import { getDataQuality } from "@/lib/data-quality/service";

export const metadata: Metadata = { title: "Veri Kalitesi Merkezi" };

const number = new Intl.NumberFormat("tr-TR");

export default async function DataQualityPage() {
  await connection();
  const quality = await getDataQuality();
  const kpis = [
    { key: "groups", label: "Toplam veri grubu", value: quality.summary.totalGroups, icon: Layers3, color: "text-blue-700 bg-blue-50" },
    { key: "records", label: "Toplam kayıt", value: quality.summary.totalRecords, icon: Database, color: "text-slate-700 bg-slate-100" },
    { key: "real", label: "Gerçek veri kayıtları", value: quality.summary.realRecords, icon: ShieldCheck, color: "text-emerald-700 bg-emerald-50" },
    { key: "synthetic", label: "Sentetik veri kayıtları", value: quality.summary.syntheticRecords, icon: TestTube2, color: "text-amber-700 bg-amber-50" },
    { key: "calculated", label: "Hesaplanan metrik türü", value: quality.summary.calculatedMetricTypes, icon: Calculator, color: "text-red-700 bg-red-50" },
  ];

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header className="border-b border-slate-200 pb-5"><p className="text-sm font-medium text-blue-700">Veri Yönetişimi</p><h1 className="mt-1 text-2xl font-semibold text-slate-950 sm:text-3xl">Veri Kalitesi Merkezi</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">Uygulamadaki gerçek, sentetik ve servis katmanında hesaplanan verilerin kaynağını ve kapsamını tek görünümde izleyin.</p></header>

      <section aria-label="Veri kaynağı özeti" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {kpis.map((item) => { const Icon = item.icon; return <article key={item.key} className="rounded-lg border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgb(15_23_42_/_0.03)]"><div className={`grid size-9 place-items-center rounded-md ${item.color}`}><Icon className="size-4.5" aria-hidden="true" /></div><p className="mt-4 text-xs font-medium text-slate-500">{item.label}</p><p className="mt-1 text-2xl font-semibold tabular-nums text-slate-950">{number.format(item.value)}</p></article>; })}
      </section>

      <div className="rounded-md border border-blue-200 bg-blue-50/60 px-4 py-3 text-xs leading-5 text-slate-600"><strong className="text-blue-900">Sayım yöntemi:</strong> Toplam kayıt, yedi ana veri grubundaki satırları bir kez sayar. Karma grupların gerçek referansları ve sentetik alt bileşenleri ayrıca ikinci kez eklenmez. Hesaplanan metrikler kayıt değil, uygulamada türetilen metrik türleridir.</div>

      <DataQualityTable groups={quality.groups} />

      <section className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><h2 className="text-base font-semibold text-slate-950">Hesaplanan Metrikler</h2><DataSourceBadge provenance="calculated" /></div><ul className="mt-4 divide-y divide-slate-100">{quality.calculatedMetrics.map((metric) => <li key={metric} className="py-3 text-sm text-slate-700 first:pt-0 last:pb-0">{metric}</li>)}</ul><p className="mt-4 text-xs leading-5 text-slate-500">Bu değerler veritabanında ayrı alan olarak tutulmaz; servis katmanında mevcut kayıtlardan hesaplanır.</p></div>
        <SyntheticDataNotice title="Bilgi İşlem İlçe Kırılımı">Mevcut 32 sentetik destek kaydında ilçe alanı yoktur. Analiz ekranındaki ilçe dağılımı, kayıtları değiştirmeden sabit seed ile deterministik olarak oluşturulur ve gerçek kurum verisi olarak sunulmaz.</SyntheticDataNotice>
      </section>
    </div>
  );
}

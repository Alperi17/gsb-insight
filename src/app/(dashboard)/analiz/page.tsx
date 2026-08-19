import { CircleCheck, Info, Lightbulb } from "lucide-react";
import { connection } from "next/server";

import { AnalyticsCharts } from "@/components/analytics/analytics-charts";
import { ComparisonTable } from "@/components/analytics/comparison-table";
import { DistrictSelector } from "@/components/analytics/district-selector";
import { DistrictSummaryCard } from "@/components/analytics/district-summary-card";
import { PdfReportButton } from "@/components/analytics/pdf-report-button";
import { ProvenanceBadge } from "@/components/analytics/provenance-badge";
import { formatAnalyticsValue } from "@/lib/analytics/format";
import { getDistrictAnalytics } from "@/lib/analytics/service";
import type { SearchParamRecord } from "@/lib/modules/query";
import { firstParam } from "@/lib/modules/query";

const dateFormatter = new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Istanbul" });

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<SearchParamRecord> }) {
  await connection();
  const params = await searchParams;
  const analytics = await getDistrictAnalytics(firstParam(params.districts) || undefined);

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div><p className="text-sm font-medium text-blue-700">İlçe Karşılaştırması</p><h1 className="mt-1 text-2xl font-semibold text-slate-950 sm:text-3xl">GSB Insight Analitik Merkezi</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">Çanakkale genelindeki tesis, yurt, etkinlik, spor ve destek verilerini karşılaştırmalı olarak inceleyin.</p></div>
        <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:items-end"><PdfReportButton districts={analytics.selectedDistricts} /><div className="flex items-center justify-center gap-2 text-xs text-slate-500 sm:justify-end"><CircleCheck className="size-4 text-emerald-600" aria-hidden="true" /><span>Son hesaplama: {dateFormatter.format(new Date(analytics.generatedAt))}</span></div></div>
      </header>

      <DistrictSelector key={analytics.selectedDistricts.join("|")} availableDistricts={analytics.availableDistricts} selectedDistricts={analytics.selectedDistricts} />

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-slate-200 py-3 text-xs text-slate-500"><span className="font-medium text-slate-700">Veri niteliği</span><span className="flex items-center gap-2"><span className="size-2 rounded-full bg-blue-600" />Gerçek kayıt</span><span className="flex items-center gap-2"><span className="size-2 rounded-full bg-slate-400" />Deterministik sentetik kayıt</span><span className="flex items-center gap-2"><span className="size-2 rounded-full bg-amber-500" />Gerçek + sentetik hesaplama</span></div>

      <section aria-labelledby="district-summaries"><h2 id="district-summaries" className="mb-3 text-base font-semibold text-slate-950">İlçe Özetleri</h2><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{analytics.districts.map((district) => <DistrictSummaryCard key={district.district} data={district} />)}</div></section>

      <ComparisonTable districts={analytics.selectedDistricts} sections={analytics.comparisonSections} />

      <section className="rounded-lg border border-red-200 bg-red-50/60 p-5 sm:p-6"><div className="flex items-start gap-3"><Info className="mt-0.5 size-5 shrink-0 text-red-700" aria-hidden="true" /><div><div className="flex flex-wrap items-center gap-2"><h2 className="text-sm font-semibold text-slate-900">Bilgi İşlem İlçe Kırılımı</h2><ProvenanceBadge provenance="unavailable" /><ProvenanceBadge provenance="synthetic" /></div><p className="mt-2 text-sm leading-6 text-slate-600">{analytics.supportTickets.reason}</p><div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-600"><span>İl geneli: <strong>{formatAnalyticsValue(analytics.supportTickets.provinceTotals.total, "number")}</strong> talep</span><span>Açık: <strong>{formatAnalyticsValue(analytics.supportTickets.provinceTotals.open, "number")}</strong></span><span>Tamamlanan: <strong>{formatAnalyticsValue(analytics.supportTickets.provinceTotals.completed, "number")}</strong></span><span>Ort. çözüm: <strong>{formatAnalyticsValue(analytics.supportTickets.provinceTotals.averageResolutionHours, "hours")}</strong></span></div></div></div></section>

      {analytics.insights.length ? <section className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6"><div className="flex items-center gap-2"><Lightbulb className="size-5 text-amber-600" aria-hidden="true" /><h2 className="text-base font-semibold text-slate-950">Öne Çıkanlar</h2></div><div className="mt-4 divide-y divide-slate-100">{analytics.insights.map((insight) => <div key={insight.key} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm leading-6 text-slate-700">{insight.text}</p><ProvenanceBadge provenance={insight.provenance} /></div>)}</div></section> : null}

      <AnalyticsCharts charts={analytics.charts} />
    </div>
  );
}

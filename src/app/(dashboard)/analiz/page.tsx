import { CircleCheck, Lightbulb } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

export const metadata: Metadata = { title: "İlçe Analiz Merkezi" };

import { AnalyticsCharts } from "@/components/analytics/analytics-charts";
import { AnalyticsOverviewPanel } from "@/components/analytics/analytics-overview";
import { ComparisonTable } from "@/components/analytics/comparison-table";
import { DistrictSelector } from "@/components/analytics/district-selector";
import { DistrictSummaryCard } from "@/components/analytics/district-summary-card";
import { PdfReportButton } from "@/components/analytics/pdf-report-button";
import { ProvenanceBadge } from "@/components/analytics/provenance-badge";
import { SyntheticDataNotice } from "@/components/data-quality/synthetic-data-notice";
import { formatAnalyticsValue } from "@/lib/analytics/format";
import { getDistrictAnalytics } from "@/lib/analytics/service";
import { getAnalyticsOverview } from "@/lib/analytics/overview-service";
import type { SearchParamRecord } from "@/lib/modules/query";
import { firstParam } from "@/lib/modules/query";

const dateFormatter = new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Istanbul" });

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<SearchParamRecord> }) {
  await connection();
  const params = await searchParams;
  const [analytics, overview] = await Promise.all([
    getDistrictAnalytics(firstParam(params.districts) || undefined),
    getAnalyticsOverview(),
  ]);

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 md:flex-row md:items-end">
        <div><p className="text-sm font-medium text-blue-700">İlçe Karşılaştırması</p><h1 className="mt-1 text-2xl font-semibold text-slate-950 sm:text-3xl">GSB Insight Analitik Merkezi</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">Çanakkale genelindeki tesis, yurt, etkinlik, spor ve destek verilerini karşılaştırmalı olarak inceleyin.</p></div>
        <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:items-end"><PdfReportButton districts={analytics.selectedDistricts} /><div className="flex items-center justify-center gap-2 text-xs text-slate-500 sm:justify-end"><CircleCheck className="size-4 text-emerald-600" aria-hidden="true" /><span>Son hesaplama: {dateFormatter.format(new Date(analytics.generatedAt))}</span></div></div>
      </header>

      <DistrictSelector key={analytics.selectedDistricts.join("|")} availableDistricts={analytics.availableDistricts} selectedDistricts={analytics.selectedDistricts} />

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-md border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500"><span className="font-medium text-slate-700">Veri niteliği</span><span className="flex items-center gap-2"><span className="size-2 rounded-full bg-blue-600" />Gerçek kayıt</span><span className="flex items-center gap-2"><span className="size-2 rounded-full bg-slate-400" />Deterministik sentetik kayıt</span><span className="flex items-center gap-2"><span className="size-2 rounded-full bg-amber-500" />Gerçek + sentetik hesaplama</span></div>

      <section aria-labelledby="district-summaries"><h2 id="district-summaries" className="mb-3 text-base font-semibold text-slate-950">İlçe Özetleri</h2><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{analytics.districts.map((district) => <DistrictSummaryCard key={district.district} data={district} />)}</div></section>

      <ComparisonTable districts={analytics.selectedDistricts} sections={analytics.comparisonSections} />

      <AnalyticsOverviewPanel overview={overview} />

      <section className="rounded-lg border border-amber-200 bg-white p-5 shadow-[0_1px_2px_rgb(15_23_42_/_0.03)] sm:p-6">
        <div className="flex items-center gap-2"><Lightbulb className="size-5 text-amber-600" aria-hidden="true" /><div><h2 className="text-base font-semibold text-slate-950">İl Geneli Öne Çıkanlar</h2><p className="mt-1 text-xs text-slate-500">Yalnızca mevcut kayıtlardan deterministik olarak hesaplanan bulgular.</p></div></div>
        <div className="mt-4 grid gap-2 md:grid-cols-2">{overview.insights.map((insight) => <Link key={insight.key} href={insight.href} className="flex min-h-16 items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50/60 px-4 py-3 hover:border-blue-300 hover:bg-blue-50"><p className="text-sm leading-6 text-slate-700">{insight.text}</p><ProvenanceBadge provenance={insight.provenance} /></Link>)}</div>
      </section>

      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white"><div className="border-b border-slate-100 px-5 py-4 sm:px-6"><h2 className="text-base font-semibold text-slate-950">Bilgi İşlem İlçe Kırılımı</h2><p className="mt-1 text-sm text-slate-500">Mevcut il geneli kayıtları ile sentetik analiz dağılımı birbirinden ayrı gösterilir.</p></div><SyntheticDataNotice><p>{analytics.supportTickets.reason}</p></SyntheticDataNotice><div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[0.8fr_1.2fr]"><div><p className="text-xs font-semibold uppercase text-slate-500">Mevcut il geneli kayıtları</p><p className="mt-2 text-3xl font-semibold tabular-nums text-slate-950">{formatAnalyticsValue(analytics.supportTickets.provinceTotals.total, "number")}</p><div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-600"><span>Açık <strong className="block text-sm text-slate-900">{formatAnalyticsValue(analytics.supportTickets.provinceTotals.open, "number")}</strong></span><span>Tamamlanan <strong className="block text-sm text-slate-900">{formatAnalyticsValue(analytics.supportTickets.provinceTotals.completed, "number")}</strong></span><span className="col-span-2">Ort. çözüm <strong className="ml-1 text-slate-900">{formatAnalyticsValue(analytics.supportTickets.provinceTotals.averageResolutionHours, "hours")}</strong></span></div></div><div><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-semibold uppercase text-slate-500">Seçilen ilçelerin sentetik dağılımı</p><span className="text-xs text-slate-500">Tüm ilçeler toplamı: <strong className="text-slate-900">{analytics.supportTickets.syntheticDistrictTotal}</strong></span></div><div className="mt-4 space-y-3">{analytics.supportTickets.selectedDistrictBreakdown.map((item) => <div key={item.district} className="grid grid-cols-[5rem_1fr_2rem] items-center gap-3"><span className="truncate text-xs font-medium text-slate-700">{item.district}</span><div className="h-2 overflow-hidden rounded bg-slate-100"><div className="h-full rounded bg-amber-500" style={{ width: `${item.total / Math.max(...analytics.supportTickets.districtBreakdown.map((district) => district.total), 1) * 100}%` }} /></div><strong className="text-right text-xs tabular-nums text-slate-900">{item.total}</strong></div>)}</div></div></div></section>

      {analytics.insights.length ? <section className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6"><div className="flex items-center gap-2"><Lightbulb className="size-5 text-amber-600" aria-hidden="true" /><h2 className="text-base font-semibold text-slate-950">Öne Çıkanlar</h2></div><div className="mt-4 divide-y divide-slate-100">{analytics.insights.map((insight) => <div key={insight.key} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm leading-6 text-slate-700">{insight.text}</p><ProvenanceBadge provenance={insight.provenance} /></div>)}</div></section> : null}

      <AnalyticsCharts charts={analytics.charts} />
    </div>
  );
}

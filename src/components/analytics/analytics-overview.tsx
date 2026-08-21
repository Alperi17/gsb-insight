"use client";

import { ArrowUpRight, Info } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { ProvenanceBadge } from "@/components/analytics/provenance-badge";
import { useThemeMode } from "@/components/theme/theme-toggle";
import type { AnalyticsOverview, OverviewChartItem, OverviewValue } from "@/lib/analytics/overview-types";

type TabKey = "facilities" | "dormitories" | "events" | "sports" | "personnel" | "support";

const tabs: Array<{ key: TabKey; label: string }> = [
  { key: "facilities", label: "Tesisler" },
  { key: "dormitories", label: "Yurtlar" },
  { key: "events", label: "Etkinlikler" },
  { key: "sports", label: "Spor" },
  { key: "personnel", label: "Personel" },
  { key: "support", label: "Bilgi İşlem" },
];

const formatter = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 });

function formatMetric(metric: OverviewValue) {
  if (metric.format === "percent") return `%${formatter.format(metric.value)}`;
  if (metric.format === "hours") return `${formatter.format(metric.value)} saat`;
  return formatter.format(metric.value);
}

function MetricGrid({ metrics }: { metrics: OverviewValue[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => (
        <div key={metric.label} className="min-h-28 border-l-2 border-blue-700 bg-slate-50 px-4 py-3">
          <div className="flex items-start justify-between gap-2"><p className="text-xs font-medium text-slate-500">{metric.label}</p><ProvenanceBadge provenance={metric.provenance} /></div>
          <p className="mt-3 text-2xl font-semibold tabular-nums text-slate-950">{formatMetric(metric)}</p>
        </div>
      ))}
    </div>
  );
}

function OverviewBarChart({ data, valueLabel, secondaryLabel, color = "#2563eb", height = 300 }: { data: OverviewChartItem[]; valueLabel: string; secondaryLabel?: string; color?: string; height?: number }) {
  const router = useRouter();
  const dark = useThemeMode() === "dark";
  const grid = dark ? "#334155" : "#e2e8f0";
  const tick = dark ? "#cbd5e1" : "#64748b";
  const tooltipStyle = { backgroundColor: dark ? "#111a2b" : "#ffffff", color: dark ? "#e2e8f0" : "#0f172a", border: `1px solid ${grid}`, borderRadius: 6, fontSize: 12 };
  function openDetail(entry: unknown) {
    const candidate = entry as OverviewChartItem & { payload?: OverviewChartItem };
    const item = candidate.payload ?? candidate;
    if (item.href) router.push(item.href);
  }
  return (
    <div className="min-w-0" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 18, bottom: 4, left: 4 }}>
          <CartesianGrid stroke={grid} strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" allowDecimals={false} tick={{ fill: tick, fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis dataKey="name" type="category" width={112} tick={{ fill: tick, fontSize: 11 }} tickFormatter={(value) => String(value).length > 18 ? `${String(value).slice(0, 17)}…` : String(value)} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={tooltipStyle} formatter={(value, name) => [formatter.format(Number(value)), String(name)]} />
          {secondaryLabel ? <Legend iconType="circle" iconSize={8} wrapperStyle={{ color: tick, fontSize: 12 }} /> : null}
          <Bar dataKey="value" name={valueLabel} fill={color} radius={[0, 3, 3, 0]} maxBarSize={20} cursor={data.some((item) => item.href) ? "pointer" : "default"} onClick={openDetail} />
          {secondaryLabel ? <Bar dataKey="secondaryValue" name={secondaryLabel} fill="#0f766e" radius={[0, 3, 3, 0]} maxBarSize={20} cursor="pointer" onClick={openDetail} /> : null}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function Panel({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return <section className="min-w-0 border border-slate-200 bg-white"><div className="border-b border-slate-100 px-4 py-3"><h3 className="text-sm font-semibold text-slate-950">{title}</h3><p className="mt-1 text-xs leading-5 text-slate-500">{description}</p></div><div className="p-3 sm:p-4">{children}</div></section>;
}

function RankedList({ items, valueLabel, valueFormat = "number" }: { items: Array<{ name: string; value: number; href?: string }>; valueLabel: string; valueFormat?: "number" | "percent" }) {
  return <div className="divide-y divide-slate-100">{items.slice(0, 6).map((item, index) => <div key={`${item.name}-${index}`} className="flex min-h-11 items-center justify-between gap-3 py-2"><span className="min-w-0 truncate text-xs text-slate-600">{item.href ? <Link href={item.href} className="hover:text-blue-700">{item.name}</Link> : item.name}</span><strong className="shrink-0 text-xs tabular-nums text-slate-900">{valueFormat === "percent" ? "%" : ""}{formatter.format(item.value)} {valueLabel}</strong></div>)}</div>;
}

export function AnalyticsOverviewPanel({ overview }: { overview: AnalyticsOverview }) {
  const [active, setActive] = useState<TabKey>("facilities");
  const activeProvenance = overview[active].provenance;
  return (
    <section aria-labelledby="module-analytics" className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-4 py-5 sm:px-6">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start"><div><p className="text-sm font-medium text-blue-700">İl Geneli</p><h2 id="module-analytics" className="mt-1 text-xl font-semibold text-slate-950">Modül Analitikleri</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">Mevcut kayıtlardan hesaplanan dağılımlar, oranlar ve sıralamalar. Tarihsel trend üretilmemiştir.</p></div><ProvenanceBadge provenance={activeProvenance} /></div>
        <div className="mt-5 overflow-x-auto pb-1"><div className="flex min-w-max gap-1" role="tablist" aria-label="Analitik modülleri">{tabs.map((tab) => <button key={tab.key} type="button" role="tab" aria-selected={active === tab.key} onClick={() => setActive(tab.key)} className={`h-9 rounded-md px-3 text-sm font-medium ${active === tab.key ? "bg-blue-700 text-white" : "text-slate-600 hover:bg-slate-100"}`}>{tab.label}</button>)}</div></div>
      </div>

      <div className="space-y-4 bg-slate-50/70 p-4 sm:p-6">
        {active === "facilities" ? <><MetricGrid metrics={overview.facilities.metrics} /><div className="grid gap-4 xl:grid-cols-2"><Panel title="İlçelere göre tesis yoğunluğu" description="Grafik çubukları filtreli tesis listesine gider."><OverviewBarChart data={overview.facilities.byDistrict} valueLabel="Tesis" /></Panel><Panel title="Tesis türü dağılımı" description="Gerçek Excel kayıtlarındaki tesis türleri."><OverviewBarChart data={overview.facilities.byType.slice(0, 10)} valueLabel="Tesis" color="#0f766e" /></Panel><Panel title="Mülkiyet ve yapım dönemi" description="Eksik alanlar Belirtilmemiş olarak ayrılmıştır."><div className="grid gap-4 sm:grid-cols-2"><RankedList items={overview.facilities.byOwnership} valueLabel="tesis" /><RankedList items={overview.facilities.byConstructionPeriod} valueLabel="tesis" /></div></Panel><Panel title="İlçe çeşitliliği ve öne çıkan türler" description="Farklı tesis türü sayısı ve tür bazındaki lider ilçeler."><div className="grid gap-4 sm:grid-cols-2"><RankedList items={overview.facilities.districtDiversity} valueLabel="tür" /><div className="divide-y divide-slate-100">{overview.facilities.typeLeaders.map((item) => <Link key={item.type} href={item.href} className="flex min-h-11 items-center justify-between gap-3 py-2 text-xs hover:text-blue-700"><span className="truncate">{item.type} · {item.district}</span><strong>{item.total} tesis</strong></Link>)}</div></div></Panel></div></> : null}

        {active === "dormitories" ? <><MetricGrid metrics={overview.dormitories.metrics} /><div className="grid gap-4 xl:grid-cols-2"><Panel title="İlçelere göre kapasite ve doluluk" description="Kapasite gerçek, güncel doluluk deterministik sentetiktir."><OverviewBarChart data={overview.dormitories.byDistrict} valueLabel="Kapasite" secondaryLabel="Güncel doluluk" /></Panel><Panel title="Cinsiyete göre kapasite" description="Yurtların gerçek toplam kapasite dağılımı."><OverviewBarChart data={overview.dormitories.byGender} valueLabel="Kapasite" color="#dc2626" height={260} /></Panel><Panel title="En yüksek doluluk oranları" description="Hesaplanan oran, veritabanında saklanmaz."><RankedList items={overview.dormitories.highestOccupancy.map((item) => ({ name: `${item.name} · ${item.district}`, value: item.occupancyRate, href: item.href }))} valueLabel="" valueFormat="percent" /></Panel><Panel title="En fazla boş kapasite" description="Toplam kapasite eksi sentetik güncel doluluk."><RankedList items={overview.dormitories.mostEmptyCapacity.map((item) => ({ name: `${item.name} · ${item.district}`, value: item.emptyCapacity, href: item.href }))} valueLabel="kişi" /></Panel></div></> : null}

        {active === "events" ? <><MetricGrid metrics={overview.events.metrics} /><div className="grid gap-4 xl:grid-cols-2"><Panel title="Etkinlik türü dağılımı" description="Kategorilere göre etkinlik sayısı."><OverviewBarChart data={overview.events.byCategory} valueLabel="Etkinlik" /></Panel><Panel title="Kategori bazında katılımcı yoğunluğu" description="Katılımcı toplamı deterministik sentetik kayıtlardan hesaplanır."><OverviewBarChart data={overview.events.participantsByCategory} valueLabel="Katılımcı" color="#dc2626" /></Panel><Panel title="Mekân kapsamı" description="Kaynak verinin desteklemediği ilişki üretilmedi."><div className="flex gap-3 bg-amber-50 p-4 text-sm leading-6 text-amber-900"><Info className="mt-0.5 size-5 shrink-0" /><p>{overview.events.venueBreakdownNote}</p></div></Panel></div></> : null}

        {active === "sports" ? <><MetricGrid metrics={overview.sports.metrics} /><div className="grid gap-4 xl:grid-cols-2"><Panel title="Yaş gruplarına göre sporcu" description="Yaş kırılımları deterministik sentetiktir."><OverviewBarChart data={overview.sports.byAgeGroup} valueLabel="Sporcu" color="#dc2626" height={260} /></Panel><Panel title="Branşlara göre sporcu" description="Branş isimleri gerçek, sporcu metrikleri sentetiktir."><OverviewBarChart data={overview.sports.byBranch.slice(0, 10)} valueLabel="Sporcu" /></Panel><Panel title="Tesis başına branş çeşitliliği" description="Tesise bağlı farklı branşların mevcut snapshot sayısı." ><RankedList items={overview.sports.facilityDiversity} valueLabel="branş" /></Panel></div></> : null}

        {active === "personnel" ? <><MetricGrid metrics={overview.personnel.metrics} /><div className="grid gap-4 lg:grid-cols-3"><Panel title="Birim dağılımı" description="Toplulaştırılmış personel sayıları."><RankedList items={overview.personnel.byDepartment} valueLabel="kişi" /></Panel><Panel title="Unvan dağılımı" description="Kişisel isim içermez."><RankedList items={overview.personnel.byTitle} valueLabel="kişi" /></Panel><Panel title="İlçe dağılımı" description="Deterministik sentetik personel kırılımı."><RankedList items={overview.personnel.byDistrict} valueLabel="kişi" /></Panel></div></> : null}

        {active === "support" ? <><MetricGrid metrics={overview.support.metrics} /><div className="flex gap-3 bg-amber-50 p-4 text-sm leading-6 text-amber-900"><Info className="mt-0.5 size-5 shrink-0" /><p>{overview.support.districtBreakdownNote}</p></div><div className="grid gap-4 xl:grid-cols-2"><Panel title="Kategori dağılımı" description="32 deterministik sentetik destek kaydı."><OverviewBarChart data={overview.support.byCategory} valueLabel="Talep" color="#dc2626" /></Panel><Panel title="Öncelik dağılımı" description="Grafik çubukları filtreli talep listesine gider."><OverviewBarChart data={overview.support.byPriority} valueLabel="Talep" color="#f59e0b" height={260} /></Panel><Panel title="Birim bazında talep yoğunluğu" description="Tarihsel trend yerine mevcut kayıt yükü gösterilir."><RankedList items={overview.support.byUnit} valueLabel="talep" /></Panel><Panel title="En uzun çözüm süreleri" description="Çözüm süresi servis katmanında hesaplanır."><div className="divide-y divide-slate-100">{overview.support.longestResolutions.map((item) => <Link key={item.code} href={item.href} className="flex min-h-11 items-center justify-between gap-3 py-2 text-xs hover:text-blue-700"><span className="truncate">{item.code} · {item.category}</span><strong>{formatter.format(item.resolutionHours)} saat</strong></Link>)}</div></Panel></div></> : null}
      </div>
      <div className="flex items-center justify-end border-t border-slate-100 px-4 py-3 sm:px-6"><Link href={active === "facilities" ? "/tesisler" : active === "dormitories" ? "/yurtlar" : active === "events" ? "/etkinlikler" : active === "sports" ? "/spor-branslari" : active === "personnel" ? "/personel" : "/bilgi-islem"} className="flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900">Kayıtları incele <ArrowUpRight className="size-3.5" /></Link></div>
    </section>
  );
}

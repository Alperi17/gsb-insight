import type { Metadata } from "next";

import { ChartPanel } from "@/components/dashboard/chart-panel";
import { DataBadge } from "@/components/modules/data-badge";
import { DataTable, type DataTableColumn } from "@/components/modules/data-table";
import { FilterBar } from "@/components/modules/filter-bar";
import { ModuleHeader } from "@/components/modules/module-header";
import { Pagination } from "@/components/modules/pagination";
import { SimpleBarChart } from "@/components/modules/simple-bar-chart";
import { getEvents, parseEventQuery, type EventRow } from "@/lib/events/service";
import type { SearchParamRecord } from "@/lib/modules/query";
import { queryString } from "@/lib/modules/query";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Etkinlikler" };
const date = new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Istanbul" });
const number = new Intl.NumberFormat("tr-TR");
const columns: DataTableColumn<EventRow>[] = [
  { key: "event", header: "Etkinlik", sortKey: "title", render: row => <div><p className="font-medium text-slate-900">{row.title}</p><p className="text-xs text-slate-400">{row.code} · {row.district}</p></div> },
  { key: "category", header: "Tür", sortKey: "category", render: row => row.category },
  { key: "date", header: "Başlangıç / Bitiş", sortKey: "startDate", render: row => <div className="whitespace-nowrap text-xs"><p>{date.format(new Date(row.startDate))}</p><p className="mt-1 text-slate-400">{row.endDate ? date.format(new Date(row.endDate)) : "—"}</p></div> },
  { key: "capacity", header: "Kontenjan", sortKey: "capacity", className: "tabular-nums", render: row => number.format(row.capacity) },
  { key: "participants", header: "Katılımcı", sortKey: "participantCount", className: "tabular-nums", render: row => number.format(row.participantCount) },
  { key: "rate", header: "Katılım", sortKey: "participationRate", render: row => `%${row.participationRate.toLocaleString("tr-TR")}` },
  { key: "status", header: "Durum", sortKey: "status", render: row => row.status },
  { key: "source", header: "Veri", render: row => <DataBadge synthetic={row.isSynthetic} /> },
];
export default async function EventsPage({ searchParams }: { searchParams: Promise<SearchParamRecord> }) { const params=await searchParams;const q=parseEventQuery(params);const data=await getEvents(q);return <div className="mx-auto max-w-[1600px] space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"><ModuleHeader title="Etkinlikler" description="Planlanan ve tamamlanan faaliyetlerin katılım görünümü." count={data.pagination.total} provenance="synthetic" exportHref={`/api/events/export?${queryString(params,{page:undefined,pageSize:undefined})}`} /><FilterBar action="/etkinlikler" search={q.search} preservedParams={{sort:q.sort,order:q.sort?q.order:""}} fields={[{name:"district",label:"Tüm ilçeler",value:q.district,options:data.filters.districts},{name:"category",label:"Tüm etkinlik türleri",value:q.category,options:data.filters.categories},{name:"dateFrom",label:"Başlangıç tarihi",value:q.dateFrom,type:"date"},{name:"dateTo",label:"Bitiş tarihi",value:q.dateTo,type:"date"}]} /><ChartPanel title="Türlere göre katılımcı" description="Filtrelenen etkinliklerde toplam katılımcı sayısı"><SimpleBarChart data={data.chart} color="#0f766e" /></ChartPanel><section className="overflow-hidden rounded-lg border border-slate-200 bg-white"><DataTable rows={data.items} columns={columns} rowKey={x=>x.id} minWidth={1120} sorting={{basePath:"/etkinlikler",params,sort:q.sort,order:q.order}}/><Pagination basePath="/etkinlikler" params={params} pagination={data.pagination}/></section></div>; }

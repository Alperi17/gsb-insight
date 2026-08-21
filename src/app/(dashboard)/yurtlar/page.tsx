import { ChartPanel } from "@/components/dashboard/chart-panel";
import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { DataTable, type DataTableColumn } from "@/components/modules/data-table";
import { FilterBar } from "@/components/modules/filter-bar";
import { ModuleHeader } from "@/components/modules/module-header";
import { Pagination } from "@/components/modules/pagination";
import { SimpleBarChart } from "@/components/modules/simple-bar-chart";
import { getDormitories, parseDormitoryQuery } from "@/lib/dormitories/service";
import type { DormitoryRow } from "@/lib/dormitories/types";
import type { SearchParamRecord } from "@/lib/modules/query";
import { createReturnPath, queryString } from "@/lib/modules/query";

export const metadata: Metadata = { title: "Yurt İstatistikleri" };

export const dynamic = "force-dynamic";
const number = new Intl.NumberFormat("tr-TR");
function createColumns(returnPath: string): DataTableColumn<DormitoryRow>[] { return [
  { key: "name", header: "Yurt", sortKey: "name", render: (row) => <div><p className="font-medium text-slate-900">{row.name}</p><p className="text-xs text-slate-400">{row.district} · {row.gender}</p></div> },
  { key: "capacity", header: "Kapasite", sortKey: "capacity", className: "tabular-nums", render: (row) => number.format(row.capacity) },
  { key: "occupancy", header: "Güncel doluluk", sortKey: "currentOccupancy", className: "tabular-nums", render: (row) => number.format(row.currentOccupancy) },
  { key: "empty", header: "Boş kapasite", sortKey: "emptyCapacity", className: "tabular-nums", render: (row) => number.format(row.emptyCapacity) },
  { key: "rate", header: "Doluluk oranı", sortKey: "occupancyRate", render: (row) => <div className="min-w-28"><div className="flex justify-between text-xs"><span className="font-medium text-slate-700">%{row.occupancyRate.toLocaleString("tr-TR")}</span></div><div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-blue-600" style={{ width: `${row.occupancyRate}%` }} /></div></div> },
  { key: "source", header: "Veri", render: () => <div className="space-y-1"><span className="block w-fit rounded bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">Kapasite: gerçek</span><span className="block w-fit rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">Doluluk: sentetik</span></div> },
  { key: "detail", header: "", className: "w-24", render: (row) => <Link href={`/yurtlar/${row.id}?returnTo=${encodeURIComponent(returnPath)}`} className="inline-flex items-center gap-1.5 font-medium text-blue-700 hover:text-blue-900">Detay<ArrowUpRight className="size-3.5" aria-hidden="true" /></Link> },
]; }

export default async function DormitoriesPage({ searchParams }: { searchParams: Promise<SearchParamRecord> }) {
  const params = await searchParams;
  const query = parseDormitoryQuery(params);
  const data = await getDormitories(query);
  const columns = createColumns(createReturnPath("/yurtlar", params));
  return <div className="mx-auto max-w-[1600px] space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
    <ModuleHeader title="Yurtlar" description="Gerçek kapasite kayıtları ve deterministik güncel doluluk görünümü." count={data.pagination.total} provenance="mixed" exportHref={`/api/dormitories/export?${queryString(params, { page: undefined, pageSize: undefined })}`} />
    <FilterBar action="/yurtlar" search={query.search} preservedParams={{ sort: query.sort, order: query.sort ? query.order : "" }} fields={[
      { name: "district", label: "Tüm ilçeler", value: query.district, options: data.filters.districts },
      { name: "gender", label: "Tüm cinsiyetler", value: query.gender, options: data.filters.genders },
    ]} />
    <ChartPanel title="Yurt doluluk oranları" description="Seçili yurtların kapasite kullanım yüzdesi"><SimpleBarChart data={data.chart} suffix="%" decimals /></ChartPanel>
    <section className="overflow-hidden rounded-lg border border-slate-200 bg-white"><DataTable rows={data.items} columns={columns} rowKey={(row) => row.id} minWidth={900} sorting={{ basePath: "/yurtlar", params, sort: query.sort, order: query.order }} /><Pagination basePath="/yurtlar" params={params} pagination={data.pagination} /></section>
  </div>;
}

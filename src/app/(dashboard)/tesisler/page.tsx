import { ChartPanel } from "@/components/dashboard/chart-panel";
import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { DataTable, type DataTableColumn } from "@/components/modules/data-table";
import { FilterBar } from "@/components/modules/filter-bar";
import { ModuleHeader } from "@/components/modules/module-header";
import { Pagination } from "@/components/modules/pagination";
import { SimpleBarChart } from "@/components/modules/simple-bar-chart";
import { getFacilities, parseFacilityQuery } from "@/lib/facilities/service";
import type { FacilityRow } from "@/lib/facilities/types";
import type { SearchParamRecord } from "@/lib/modules/query";
import { createReturnPath, queryString } from "@/lib/modules/query";

export const metadata: Metadata = { title: "Spor Tesisleri" };

export const dynamic = "force-dynamic";

function createColumns(returnPath: string): DataTableColumn<FacilityRow>[] { return [
  { key: "sequence", header: "No", sortKey: "sequenceNumber", className: "w-16 tabular-nums", render: (row) => row.sequenceNumber },
  { key: "name", header: "Tesis", sortKey: "name", render: (row) => <div><p className="font-medium text-slate-900">{row.name}</p><p className="mt-0.5 text-xs text-slate-400">{row.operatingInstitution ?? "İşleten kurum belirtilmemiş"}</p></div> },
  { key: "district", header: "İlçe", sortKey: "district", render: (row) => row.district },
  { key: "type", header: "Tesis türü", sortKey: "facilityType", render: (row) => row.facilityType },
  { key: "year", header: "Yapım yılı", sortKey: "constructionYear", className: "tabular-nums", render: (row) => row.constructionYear ?? "—" },
  { key: "ownership", header: "Mülkiyet", sortKey: "ownership", render: (row) => row.ownership ?? "—" },
  { key: "source", header: "Veri", render: (row) => <span className="rounded bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">{row.isSynthetic ? "Sentetik" : "Gerçek"}</span> },
  { key: "detail", header: "", className: "w-24", render: (row) => <Link href={`/tesisler/${row.id}?returnTo=${encodeURIComponent(returnPath)}`} className="inline-flex items-center gap-1.5 font-medium text-blue-700 hover:text-blue-900">Detay<ArrowUpRight className="size-3.5" aria-hidden="true" /></Link> },
]; }

export default async function FacilitiesPage({ searchParams }: { searchParams: Promise<SearchParamRecord> }) {
  const params = await searchParams;
  const query = parseFacilityQuery(params);
  const data = await getFacilities(query);
  const exportQuery = queryString(params, { page: undefined, pageSize: undefined });
  const columns = createColumns(createReturnPath("/tesisler", params));

  return <div className="mx-auto max-w-[1600px] space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
    <ModuleHeader title="Spor Tesisleri" description="Çanakkale genelindeki spor tesislerinin gerçek Excel kayıtları." count={data.pagination.total} provenance="real" exportHref={`/api/facilities/export?${exportQuery}`} />
    <FilterBar action="/tesisler" search={query.search} preservedParams={{ sort: query.sort, order: query.sort ? query.order : "" }} fields={[
      { name: "district", label: "Tüm ilçeler", value: query.district, options: data.filters.districts },
      { name: "type", label: "Tüm tesis türleri", value: query.type, options: data.filters.types },
      { name: "ownership", label: "Tüm mülkiyetler", value: query.ownership, options: data.filters.ownerships },
      { name: "yearFrom", label: "İlk yıl", value: query.yearFrom?.toString() ?? "", type: "number", min: data.filters.minimumYear ?? undefined, max: data.filters.maximumYear ?? undefined },
      { name: "yearTo", label: "Son yıl", value: query.yearTo?.toString() ?? "", type: "number", min: data.filters.minimumYear ?? undefined, max: data.filters.maximumYear ?? undefined },
    ]} />
    <ChartPanel title="İlçelere göre tesis dağılımı" description="Seçili filtrelerle eşleşen gerçek tesis kayıtları"><SimpleBarChart data={data.chart} /></ChartPanel>
    <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <DataTable rows={data.items} columns={columns} rowKey={(row) => row.id} minWidth={1050} sorting={{ basePath: "/tesisler", params, sort: query.sort, order: query.order }} />
      <Pagination basePath="/tesisler" params={params} pagination={data.pagination} />
    </section>
  </div>;
}

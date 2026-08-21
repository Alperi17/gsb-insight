import { CircleCheck } from "lucide-react";
import type { Metadata } from "next";

import { DashboardCharts } from "@/components/dashboard/dashboard-charts";
import { KpiGrid } from "@/components/dashboard/kpi-grid";
import { getDashboardData } from "@/lib/dashboard/service";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Dashboard" };

const dateFormatter = new Intl.DateTimeFormat("tr-TR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Istanbul",
});

export default async function DashboardPage() {
  const dashboard = await getDashboardData();

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-medium text-blue-700">Çanakkale İl Geneli</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950 sm:text-3xl">Yönetim Özeti</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-500">
            Tesis, yurt, etkinlik, personel ve destek verilerinin güncel görünümü.
          </p>
        </div>
        <div className="flex w-fit items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
          <CircleCheck className="size-4 text-emerald-600" aria-hidden="true" />
          <span>Son hesaplama: {dateFormatter.format(new Date(dashboard.generatedAt))}</span>
        </div>
      </div>

      <KpiGrid kpis={dashboard.kpis} />

      <div className="my-6 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-md border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500">
        <span className="font-medium text-slate-700">Veri kaynağı</span>
        <span className="flex items-center gap-2"><span className="size-2 rounded-full bg-blue-600" />Gerçek kayıt</span>
        <span className="flex items-center gap-2"><span className="size-2 rounded-full bg-slate-400" />Deterministik sentetik kayıt</span>
        <span className="flex items-center gap-2"><span className="size-2 rounded-full bg-amber-500" />Gerçek + sentetik hesaplama</span>
      </div>

      <DashboardCharts charts={dashboard.charts} />
    </div>
  );
}

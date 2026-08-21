"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useRouter } from "next/navigation";

import { ChartPanel } from "@/components/dashboard/chart-panel";
import { EmptyState } from "@/components/dashboard/empty-state";
import { useThemeMode } from "@/components/theme/theme-toggle";
import type { DashboardCharts } from "@/lib/dashboard/types";

const integerFormatter = new Intl.NumberFormat("tr-TR");
const statusColors = ["#dc2626", "#f59e0b", "#2563eb", "#64748b"];
function shorten(value: string, limit: number) {
  return value.length > limit ? `${value.slice(0, limit - 1)}…` : value;
}

export function DashboardCharts({ charts }: { charts: DashboardCharts }) {
  const router = useRouter();
  const dark = useThemeMode() === "dark";
  const gridColor = dark ? "#334155" : "#e2e8f0";
  const tickColor = dark ? "#cbd5e1" : "#64748b";
  const tooltipStyle = { backgroundColor: dark ? "#111a2b" : "#ffffff", color: dark ? "#e2e8f0" : "#0f172a", border: `1px solid ${gridColor}`, borderRadius: 6, boxShadow: "0 8px 24px rgb(15 23 42 / 0.16)", fontSize: 12 };
  const hasFacilityData = charts.facilitiesByDistrict.length > 0 || charts.facilitiesByType.length > 0;
  const hasTicketData = charts.ticketsByStatus.length > 0 || charts.ticketsByCategory.length > 0;
  function openDetail(entry: unknown) {
    const candidate = entry as { href?: string; payload?: { href?: string } };
    const href = candidate.payload?.href ?? candidate.href;
    if (href) router.push(href);
  }

  return (
    <div className="grid min-w-0 gap-4 xl:grid-cols-2">
      <ChartPanel title="Tesis dağılımı" description="İlçelere göre kayıtlı spor tesisi sayısı" detailHref="/tesisler" provenance="real" sourceLabel="Tesisler.xlsx">
        {hasFacilityData ? (
          <div className="h-[360px] min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.facilitiesByDistrict} layout="vertical" margin={{ top: 4, right: 20, bottom: 4, left: 4 }}>
                <CartesianGrid stroke={gridColor} strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fill: tickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" width={82} tick={{ fill: tickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} formatter={(value) => [integerFormatter.format(Number(value)), "Tesis"]} />
                <Bar dataKey="value" name="Tesis" fill="#2563eb" radius={[0, 3, 3, 0]} maxBarSize={18} cursor="pointer" onClick={openDetail} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : <EmptyState />}
      </ChartPanel>

      <ChartPanel title="Tesis türleri" description="En yoğun tesis türleri ve diğer kayıtlar" provenance="real" sourceLabel="Tesisler.xlsx">
        {charts.facilitiesByType.length ? (
          <div className="h-[360px] min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.facilitiesByType} layout="vertical" margin={{ top: 4, right: 20, bottom: 4, left: 4 }}>
                <CartesianGrid stroke={gridColor} strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fill: tickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" width={128} tickFormatter={(value) => shorten(String(value), 20)} tick={{ fill: tickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} formatter={(value) => [integerFormatter.format(Number(value)), "Tesis"]} />
                <Bar dataKey="value" name="Tesis" fill="#0f766e" radius={[0, 3, 3, 0]} maxBarSize={22} cursor="pointer" onClick={openDetail} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : <EmptyState />}
      </ChartPanel>

      <ChartPanel title="Yurt doluluk oranları" description="Gerçek kapasite ve sentetik güncel doluluk karşılaştırması" className="xl:col-span-2" detailHref="/yurtlar?sort=occupancyRate&order=desc" provenance="mixed" sourceLabel="Kurum kapasitesi + deterministik doluluk">
        {charts.dormitoryOccupancy.length ? (
          <div className="h-[430px] min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.dormitoryOccupancy} layout="vertical" margin={{ top: 4, right: 24, bottom: 4, left: 4 }}>
                <CartesianGrid stroke={gridColor} strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fill: tickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" width={166} tickFormatter={(value) => shorten(String(value), 25)} tick={{ fill: tickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value, name, item) => {
                    const payload = item.payload;
                    return [`%${Number(value).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} · ${integerFormatter.format(payload.currentOccupancy)} / ${integerFormatter.format(payload.capacity)}`, name];
                  }}
                />
                <Bar dataKey="occupancyRate" name="Doluluk" fill="#2563eb" radius={[0, 3, 3, 0]} maxBarSize={18} cursor="pointer" onClick={openDetail} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : <EmptyState message="Yurt doluluk kaydı bulunamadı." />}
      </ChartPanel>

      <ChartPanel title="BT talepleri durumu" description="Taleplerin işlem aşamalarına göre dağılımı" detailHref="/bilgi-islem" provenance="synthetic" sourceLabel="Deterministik seed">
        {hasTicketData ? (
          <div className="h-[320px] min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={charts.ticketsByStatus} dataKey="value" nameKey="name" innerRadius={62} outerRadius={96} paddingAngle={2} cursor="pointer" onClick={openDetail}>
                  {charts.ticketsByStatus.map((entry, index) => <Cell key={entry.name} fill={statusColors[index % statusColors.length]} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} formatter={(value) => [integerFormatter.format(Number(value)), "Talep"]} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: tickColor }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : <EmptyState />}
      </ChartPanel>

      <ChartPanel title="BT talep kategorileri" description="Destek yükünün talep türlerine göre görünümü" provenance="synthetic" sourceLabel="Deterministik seed">
        {charts.ticketsByCategory.length ? (
          <div className="h-[320px] min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.ticketsByCategory} margin={{ top: 12, right: 12, bottom: 12, left: 0 }}>
                <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: tickColor, fontSize: 11 }} axisLine={false} tickLine={false} interval={0} />
                <YAxis allowDecimals={false} tick={{ fill: tickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} formatter={(value) => [integerFormatter.format(Number(value)), "Talep"]} />
                <Bar dataKey="value" name="Talep" fill="#dc2626" radius={[3, 3, 0, 0]} maxBarSize={54} cursor="pointer" onClick={openDetail} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : <EmptyState />}
      </ChartPanel>
    </div>
  );
}

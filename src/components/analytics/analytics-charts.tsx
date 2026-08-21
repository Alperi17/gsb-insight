"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useRouter } from "next/navigation";

import { ChartPanel } from "@/components/dashboard/chart-panel";
import { useThemeMode } from "@/components/theme/theme-toggle";
import type { AnalyticsCharts as AnalyticsChartsData } from "@/lib/analytics/types";

const integer = new Intl.NumberFormat("tr-TR");
export function AnalyticsCharts({ charts }: { charts: AnalyticsChartsData }) {
  const router = useRouter();
  const dark = useThemeMode() === "dark";
  const palette = { grid: dark ? "#334155" : "#e2e8f0", tick: dark ? "#cbd5e1" : "#64748b", surface: dark ? "#111a2b" : "#ffffff", foreground: dark ? "#e2e8f0" : "#0f172a" };
  function openDetail(entry: unknown) {
    const candidate = entry as { href?: string; payload?: { href?: string } };
    const href = candidate.payload?.href ?? candidate.href;
    if (href) router.push(href);
  }
  return (
    <div className="grid min-w-0 gap-4 xl:grid-cols-2">
      <ChartPanel title="İlçelere göre tesis sayısı" description="Gerçek tesis kayıtlarının seçilen ilçelere dağılımı" provenance="real" sourceLabel="Tesisler.xlsx">
        <SingleBar data={charts.facilities} dataKey="total" name="Tesis" color="#2563eb" onOpen={openDetail} palette={palette} />
      </ChartPanel>
      <ChartPanel title="Etkinlik katılımcıları" description="Deterministik sentetik etkinlik katılımcı toplamı" provenance="synthetic" sourceLabel="Deterministik seed">
        <SingleBar data={charts.events} dataKey="participants" name="Katılımcı" color="#dc2626" onOpen={openDetail} palette={palette} />
      </ChartPanel>
      <ChartPanel title="Yurt kapasitesi ve doluluk" description="Gerçek kapasite ile sentetik güncel doluluk" className="xl:col-span-2" provenance="mixed" sourceLabel="Kurum kapasitesi + deterministik doluluk">
        <GroupedBar data={charts.dormitories} bars={[{ key: "capacity", name: "Kapasite", color: "#2563eb" }, { key: "currentOccupancy", name: "Güncel doluluk", color: "#0f766e" }]} onOpen={openDetail} palette={palette} />
      </ChartPanel>
      <ChartPanel title="Spor branşı ve antrenör" description="Tesise bağlı branş çeşitliliği ve anonim antrenör toplamı" provenance="mixed" sourceLabel="Gerçek branş + sentetik sporcu snapshot">
        <GroupedBar data={charts.sportBranches} bars={[{ key: "diversity", name: "Branş", color: "#2563eb" }, { key: "coaches", name: "Antrenör", color: "#f59e0b" }]} onOpen={openDetail} palette={palette} />
      </ChartPanel>
      <ChartPanel title="Personel dağılımı" description="Sentetik toplulaştırılmış personel sayısı" provenance="synthetic" sourceLabel="Deterministik seed">
        <SingleBar data={charts.personnel} dataKey="total" name="Personel" color="#64748b" onOpen={openDetail} palette={palette} />
      </ChartPanel>
    </div>
  );
}

type ChartPalette = { grid: string; tick: string; surface: string; foreground: string };

function SingleBar({ data, dataKey, name, color, onOpen, palette }: { data: Array<{ district: string } & Record<string, number | string>>; dataKey: string; name: string; color: string; onOpen: (entry: unknown) => void; palette: ChartPalette }) {
  const axis = { fill: palette.tick, fontSize: 11 };
  const tooltipStyle = { backgroundColor: palette.surface, color: palette.foreground, border: `1px solid ${palette.grid}`, borderRadius: 6, fontSize: 12 };
  return <div className="h-[300px] min-w-0"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ top: 12, right: 12, bottom: 4, left: 0 }}><CartesianGrid stroke={palette.grid} strokeDasharray="3 3" vertical={false} /><XAxis dataKey="district" tick={axis} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={axis} axisLine={false} tickLine={false} /><Tooltip contentStyle={tooltipStyle} formatter={(value) => [integer.format(Number(value)), name]} /><Bar dataKey={dataKey} name={name} fill={color} radius={[3, 3, 0, 0]} maxBarSize={54} cursor="pointer" onClick={onOpen} /></BarChart></ResponsiveContainer></div>;
}

function GroupedBar({ data, bars, onOpen, palette }: { data: Array<{ district: string } & Record<string, number | string>>; bars: Array<{ key: string; name: string; color: string }>; onOpen: (entry: unknown) => void; palette: ChartPalette }) {
  const axis = { fill: palette.tick, fontSize: 11 };
  const tooltipStyle = { backgroundColor: palette.surface, color: palette.foreground, border: `1px solid ${palette.grid}`, borderRadius: 6, fontSize: 12 };
  return <div className="h-[320px] min-w-0"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ top: 12, right: 12, bottom: 4, left: 0 }}><CartesianGrid stroke={palette.grid} strokeDasharray="3 3" vertical={false} /><XAxis dataKey="district" tick={axis} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={axis} axisLine={false} tickLine={false} /><Tooltip contentStyle={tooltipStyle} formatter={(value, name) => [integer.format(Number(value)), String(name)]} /><Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: palette.tick }} />{bars.map((bar) => <Bar key={bar.key} dataKey={bar.key} name={bar.name} fill={bar.color} radius={[3, 3, 0, 0]} maxBarSize={44} cursor="pointer" onClick={onOpen} />)}</BarChart></ResponsiveContainer></div>;
}

"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { ChartPanel } from "@/components/dashboard/chart-panel";
import type { AnalyticsCharts as AnalyticsChartsData } from "@/lib/analytics/types";

const integer = new Intl.NumberFormat("tr-TR");
const tooltipStyle = { border: "1px solid #e2e8f0", borderRadius: 6, boxShadow: "0 8px 24px rgb(15 23 42 / 0.08)", fontSize: 12 };
const axis = { fill: "#64748b", fontSize: 11 };

export function AnalyticsCharts({ charts }: { charts: AnalyticsChartsData }) {
  return (
    <div className="grid min-w-0 gap-4 xl:grid-cols-2">
      <ChartPanel title="İlçelere göre tesis sayısı" description="Gerçek tesis kayıtlarının seçilen ilçelere dağılımı">
        <SingleBar data={charts.facilities} dataKey="total" name="Tesis" color="#2563eb" />
      </ChartPanel>
      <ChartPanel title="Etkinlik katılımcıları" description="Deterministik sentetik etkinlik katılımcı toplamı">
        <SingleBar data={charts.events} dataKey="participants" name="Katılımcı" color="#dc2626" />
      </ChartPanel>
      <ChartPanel title="Yurt kapasitesi ve doluluk" description="Gerçek kapasite ile sentetik güncel doluluk" className="xl:col-span-2">
        <GroupedBar data={charts.dormitories} bars={[{ key: "capacity", name: "Kapasite", color: "#2563eb" }, { key: "currentOccupancy", name: "Güncel doluluk", color: "#0f766e" }]} />
      </ChartPanel>
      <ChartPanel title="Spor branşı ve antrenör" description="Tesise bağlı branş çeşitliliği ve anonim antrenör toplamı">
        <GroupedBar data={charts.sportBranches} bars={[{ key: "diversity", name: "Branş", color: "#2563eb" }, { key: "coaches", name: "Antrenör", color: "#f59e0b" }]} />
      </ChartPanel>
      <ChartPanel title="Personel dağılımı" description="Sentetik toplulaştırılmış personel sayısı">
        <SingleBar data={charts.personnel} dataKey="total" name="Personel" color="#64748b" />
      </ChartPanel>
    </div>
  );
}

function SingleBar({ data, dataKey, name, color }: { data: Array<{ district: string } & Record<string, number | string>>; dataKey: string; name: string; color: string }) {
  return <div className="h-[300px] min-w-0"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ top: 12, right: 12, bottom: 4, left: 0 }}><CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} /><XAxis dataKey="district" tick={axis} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={axis} axisLine={false} tickLine={false} /><Tooltip contentStyle={tooltipStyle} formatter={(value) => [integer.format(Number(value)), name]} /><Bar dataKey={dataKey} name={name} fill={color} radius={[3, 3, 0, 0]} maxBarSize={54} /></BarChart></ResponsiveContainer></div>;
}

function GroupedBar({ data, bars }: { data: Array<{ district: string } & Record<string, number | string>>; bars: Array<{ key: string; name: string; color: string }> }) {
  return <div className="h-[320px] min-w-0"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ top: 12, right: 12, bottom: 4, left: 0 }}><CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} /><XAxis dataKey="district" tick={axis} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={axis} axisLine={false} tickLine={false} /><Tooltip contentStyle={tooltipStyle} formatter={(value, name) => [integer.format(Number(value)), String(name)]} /><Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: "#475569" }} />{bars.map((bar) => <Bar key={bar.key} dataKey={bar.key} name={bar.name} fill={bar.color} radius={[3, 3, 0, 0]} maxBarSize={44} />)}</BarChart></ResponsiveContainer></div>;
}

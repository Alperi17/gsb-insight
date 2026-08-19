"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { EmptyState } from "@/components/dashboard/empty-state";
import type { NamedValue } from "@/lib/dashboard/types";

export function SimpleBarChart({ data, color = "#2563eb", suffix = "", decimals = false }: { data: NamedValue[]; color?: string; suffix?: string; decimals?: boolean }) {
  if (!data.length) return <EmptyState />;
  return (
    <div className="h-[320px] min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, bottom: 4, left: 4 }}>
          <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" allowDecimals={decimals} unit={suffix} tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis dataKey="name" type="category" width={108} tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ border: "1px solid #e2e8f0", borderRadius: 6, fontSize: 12 }} formatter={(value) => [`${Number(value).toLocaleString("tr-TR")}${suffix}`, "Toplam"]} />
          <Bar dataKey="value" fill={color} radius={[0, 3, 3, 0]} maxBarSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

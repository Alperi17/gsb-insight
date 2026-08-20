"use client";

import dynamic from "next/dynamic";

import type { MapMarker } from "@/lib/map/types";

const ClientMap = dynamic(() => import("@/components/map/map-canvas").then((module) => module.MapCanvas), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center bg-slate-100 text-sm text-slate-500">Harita yükleniyor...</div>,
});

export function MapLoader(props: { items: MapMarker[]; selectedKey?: string; onSelect: (key: string) => void }) {
  return <ClientMap {...props} />;
}

import type { Metadata } from "next";

import { MapExplorer } from "@/components/map/map-explorer";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kurumsal Varlık Haritası" };

export default function MapPage() {
  return <MapExplorer />;
}

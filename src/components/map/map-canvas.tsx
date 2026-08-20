"use client";

import L, { type CircleMarker as LeafletCircleMarker, type Map as LeafletMap } from "leaflet";
import { useEffect, useMemo, useRef } from "react";

import type { MapMarker } from "@/lib/map/types";

const entityColors = {
  facility: "#1d4ed8",
  dormitory: "#dc2626",
  "youth-center": "#0f766e",
};

type MarkerGroup = {
  key: string;
  latitude: number;
  longitude: number;
  entityType: MapMarker["entityType"];
  items: MapMarker[];
};

function groupMarkers(items: MapMarker[]): MarkerGroup[] {
  const groups = new Map<string, MarkerGroup>();
  for (const item of items) {
    if (item.latitude === null || item.longitude === null) continue;
    const key = `${item.latitude.toFixed(6)}:${item.longitude.toFixed(6)}:${item.entityType}`;
    const group = groups.get(key) ?? { key, latitude: item.latitude, longitude: item.longitude, entityType: item.entityType, items: [] };
    group.items.push(item);
    groups.set(key, group);
  }
  const order = { facility: 0, dormitory: 1, "youth-center": 2 };
  return [...groups.values()].sort((a, b) => order[a.entityType] - order[b.entityType]);
}

function createPopupContent(group: MarkerGroup) {
  const container = document.createElement("div");
  container.className = "max-h-72 space-y-3 overflow-y-auto pr-1 text-sm";
  if (group.items.length > 1) {
    const count = document.createElement("p");
    count.className = "font-semibold text-slate-900";
    count.textContent = `Bu konumda ${group.items.length} kayıt`;
    container.append(count);
  }

  for (const item of group.items) {
    const article = document.createElement("article");
    article.className = "border-b border-slate-200 pb-3 last:border-0 last:pb-0";
    const title = document.createElement("p");
    title.className = "pr-5 text-sm font-semibold leading-5 text-slate-950";
    title.textContent = item.name;
    const detail = document.createElement("p");
    detail.className = "mt-0.5 text-xs text-slate-500";
    detail.textContent = item.category;
    const metadata = document.createElement("dl");
    metadata.className = "mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 border-t border-slate-100 pt-3 text-xs leading-5 text-slate-600";
    for (const [label, value] of [
      ["İlçe", item.district],
      ["Adres", item.address ?? "Belirtilmemiş"],
      ["Veri kaynağı", item.dataSource],
      ["Doğrulama", item.verificationMethod],
    ]) {
      const term = document.createElement("dt");
      term.className = "font-medium text-slate-700";
      term.textContent = label;
      const description = document.createElement("dd");
      description.textContent = value;
      metadata.append(term, description);
    }
    const sourceTerm = document.createElement("dt");
    sourceTerm.className = "font-medium text-slate-700";
    sourceTerm.textContent = "Konum kaynağı";
    const sourceDescription = document.createElement("dd");
    if (item.locationSourceUrl) {
      const sourceLink = document.createElement("a");
      sourceLink.className = "font-medium text-blue-700 underline-offset-2 hover:underline";
      sourceLink.href = item.locationSourceUrl;
      sourceLink.target = "_blank";
      sourceLink.rel = "noreferrer";
      sourceLink.textContent = item.locationDetail;
      sourceDescription.append(sourceLink);
    } else {
      sourceDescription.textContent = item.locationDetail;
    }
    metadata.append(sourceTerm, sourceDescription);
    const accuracy = document.createElement("p");
    accuracy.className = `mt-3 inline-flex rounded px-2 py-1 text-xs font-semibold ${item.locationAccuracy === "exact" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`;
    accuracy.textContent = item.locationAccuracy === "exact" ? `✓ ${item.locationLabel}` : `≈ ${item.locationLabel}`;
    const link = document.createElement("a");
    link.className = "mt-3 flex w-fit font-semibold text-blue-700 hover:text-blue-900";
    link.href = item.detailHref;
    link.textContent = "Detayları gör";
    article.append(title, detail, metadata, accuracy, link);
    container.append(article);
  }
  return container;
}

export function MapCanvas({ items, selectedKey, onSelect }: { items: MapMarker[]; selectedKey?: string; onSelect: (key: string) => void }) {
  const groups = useMemo(() => groupMarkers(items), [items]);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const layerRef = useRef(L.layerGroup());
  const markersRef = useRef(new Map<string, LeafletCircleMarker>());
  const onSelectRef = useRef(onSelect);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, { center: [40.05, 26.65], zoom: 9, scrollWheelZoom: true });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    layerRef.current.addTo(map);
    mapRef.current = map;

    const observer = new ResizeObserver(() => map.invalidateSize({ animate: false }));
    observer.observe(containerRef.current);
    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    layerRef.current.clearLayers();
    markersRef.current.clear();

    for (const group of groups) {
      const baseRadius = { facility: 10, dormitory: 7, "youth-center": 4 }[group.entityType];
      const radius = Math.min(baseRadius + 8, baseRadius + Math.log2(group.items.length + 1) * 1.7);
      const exact = group.items.every((item) => item.locationAccuracy === "exact");
      const marker = L.circleMarker([group.latitude, group.longitude], {
        radius,
        color: exact ? "#059669" : "#f59e0b",
        weight: 3,
        dashArray: exact ? undefined : "4 3",
        fillColor: entityColors[group.entityType],
        fillOpacity: 0.92,
      });
      marker.bindPopup(createPopupContent(group), { minWidth: 260, maxWidth: 330 });
      marker.on("click", () => onSelectRef.current(group.items[0].key));
      marker.addTo(layerRef.current);
      for (const item of group.items) markersRef.current.set(item.key, marker);
    }

    if (groups.length === 1) map.setView([groups[0].latitude, groups[0].longitude], 12, { animate: false });
    else if (groups.length > 1) map.fitBounds(groups.map((group) => [group.latitude, group.longitude]), { padding: [28, 28], maxZoom: 12, animate: false });
  }, [groups]);

  useEffect(() => {
    if (!selectedKey) return;
    const marker = markersRef.current.get(selectedKey);
    if (!marker || !mapRef.current) return;
    mapRef.current.setView(marker.getLatLng(), Math.max(mapRef.current.getZoom(), 13), { animate: true });
    marker.openPopup();
  }, [selectedKey]);

  return <div ref={containerRef} className="h-full w-full" role="img" aria-label="GSB konum haritası" />;
}

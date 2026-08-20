"use client";

import { Building2, Filter, LocateFixed, MapPin, Search, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";

import { LocationBadge } from "@/components/map/location-badge";
import { MapLoader } from "@/components/map/map-loader";
import type { MapResponse } from "@/lib/map/types";

type ApiBody = { data: MapResponse };

const entityLabels = { facility: "Spor tesisi", dormitory: "Yurt", "youth-center": "Gençlik merkezi" };
const entityDots = { facility: "bg-blue-700", dormitory: "bg-red-600", "youth-center": "bg-teal-700" };

function SummaryCard({ label, value, tone = "slate" }: { label: string; value: number; tone?: "slate" | "emerald" | "amber" | "red" }) {
  const tones = { slate: "text-slate-950", emerald: "text-emerald-700", amber: "text-amber-700", red: "text-red-700" };
  return <div className="min-w-0 border-l-2 border-slate-200 pl-3"><p className={`text-xl font-semibold tabular-nums ${tones[tone]}`}>{value.toLocaleString("tr-TR")}</p><p className="mt-0.5 truncate text-xs text-slate-500">{label}</p></div>;
}

export function MapExplorer() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const [data, setData] = useState<MapResponse | null>(null);
  const [error, setError] = useState("");
  const [loadedQuery, setLoadedQuery] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedKey, setSelectedKey] = useState<string>();

  useEffect(() => {
    const controller = new AbortController();
    async function fetchMapData() {
      try {
        const response = await fetch(`/api/map${query ? `?${query}` : ""}`, { signal: controller.signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const body = await response.json() as ApiBody;
        setData(body.data);
        setError("");
        setSelectedKey(undefined);
        setLoadedQuery(query);
      } catch (loadError) {
        if (loadError instanceof DOMException && loadError.name === "AbortError") return;
        setError("Harita verileri alınamadı. Lütfen yeniden deneyin.");
        setLoadedQuery(query);
      }
    }
    void fetchMapData();
    return () => controller.abort();
  }, [query, reloadKey]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const params = new URLSearchParams();
    for (const [key, rawValue] of form.entries()) {
      const value = String(rawValue).trim();
      if (value) params.set(key, value);
    }
    router.push(params.size ? `/harita?${params}` : "/harita");
  }

  const type = searchParams.get("type") ?? "";
  const loading = loadedQuery !== query;
  const mappedItems = data?.items.filter((item) => item.latitude !== null && item.longitude !== null) ?? [];

  return (
    <div className="mx-auto max-w-[1600px] space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header className="border-b border-slate-200 pb-5">
        <div className="flex flex-wrap items-center gap-3"><h1 className="text-2xl font-semibold text-slate-950 sm:text-3xl">Harita</h1><span className="rounded bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">Konum görünümü</span></div>
        <p className="mt-2 max-w-3xl text-sm text-slate-500">Spor tesisleri, yurtlar ve gençlik merkezlerini konum doğruluğu açıkça belirtilerek inceleyin.</p>
      </header>

      <form onSubmit={submit} className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 md:grid-cols-2 xl:grid-cols-[minmax(220px,1.4fr)_repeat(3,minmax(150px,1fr))_auto]">
        <label className="relative min-w-0"><span className="sr-only">Ara</span><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" /><input name="search" defaultValue={searchParams.get("search") ?? ""} placeholder="Kayıt ara" className="h-10 w-full rounded-md border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></label>
        <label className="min-w-0"><span className="sr-only">Veri türü</span><select name="type" defaultValue={type} className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700"><option value="">Tüm veri türleri</option>{data?.filters.entityTypes.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
        <label className="min-w-0"><span className="sr-only">İlçe</span><select name="district" defaultValue={searchParams.get("district") ?? ""} className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700"><option value="">Tüm ilçeler</option>{data?.filters.districts.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
        {type === "facility" ? <label className="min-w-0"><span className="sr-only">Tesis türü</span><select name="facilityType" defaultValue={searchParams.get("facilityType") ?? ""} className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700"><option value="">Tüm tesis türleri</option>{data?.filters.facilityTypes.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label> : null}
        {type === "dormitory" ? <label className="min-w-0"><span className="sr-only">Yurt cinsiyeti</span><select name="gender" defaultValue={searchParams.get("gender") ?? ""} className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700"><option value="">Tüm cinsiyetler</option>{data?.filters.genders.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label> : null}
        <div className="flex items-center gap-2"><button type="submit" className="flex h-10 items-center gap-2 rounded-md bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800"><Filter className="size-4" aria-hidden="true" />Filtrele</button><Link href="/harita" className="grid h-10 place-items-center rounded-md border border-slate-200 px-3 text-sm font-medium text-slate-600 hover:bg-slate-50">Temizle</Link></div>
      </form>

      {data ? <section className="grid grid-cols-2 gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgb(15_23_42_/_0.03)] sm:grid-cols-4"><SummaryCard label="Toplam sonuç" value={data.summary.total} /><SummaryCard label="Gerçek koordinat" value={data.summary.exact} tone="emerald" /><SummaryCard label="Yaklaşık koordinat" value={data.summary.approximate} tone="amber" /><SummaryCard label="Konumu bulunamayan" value={data.summary.unavailable} tone="red" /></section> : null}

      {error && !loading ? <div className="flex min-h-60 flex-col items-center justify-center rounded-lg border border-red-200 bg-white p-8 text-center"><TriangleAlert className="size-8 text-red-600" aria-hidden="true" /><p className="mt-3 font-medium text-slate-900">{error}</p><button type="button" onClick={() => { setLoadedQuery(null); setReloadKey((value) => value + 1); }} className="mt-4 rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white">Yeniden dene</button></div> : null}

      {!error && loading && !data ? <div className="grid min-h-[430px] place-items-center rounded-lg border border-slate-200 bg-white text-sm text-slate-500">Konum verileri yükleniyor...</div> : null}

      {!error && data ? (
        <section className="grid grid-cols-1 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_1px_3px_rgb(15_23_42_/_0.05)] xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="relative h-[430px] w-full min-w-0 max-w-full overflow-hidden border-b border-slate-200 sm:h-[520px] xl:h-[650px] xl:border-b-0 xl:border-r">
            {mappedItems.length ? <MapLoader items={mappedItems} selectedKey={selectedKey} onSelect={setSelectedKey} /> : <div className="grid h-full place-items-center bg-slate-50 p-8 text-center"><div><MapPin className="mx-auto size-8 text-slate-400" aria-hidden="true" /><p className="mt-3 font-medium text-slate-800">Haritada gösterilecek konum yok</p><p className="mt-1 text-sm text-slate-500">Filtreleri temizleyerek yeniden deneyin.</p></div></div>}
            {loading ? <div className="pointer-events-none absolute inset-x-0 top-0 h-1 animate-pulse bg-blue-600" /> : null}
          </div>
          <div className="flex min-h-0 flex-col xl:h-[650px]">
            <div className="border-b border-slate-200 px-4 py-3"><div className="flex items-center justify-between gap-3"><div><h2 className="font-semibold text-slate-950">Sonuçlar</h2><p className="text-xs text-slate-500">{data.items.length.toLocaleString("tr-TR")} kayıt</p></div><LocateFixed className="size-5 text-blue-700" aria-hidden="true" /></div></div>
            <div className="max-h-[480px] divide-y divide-slate-100 overflow-y-auto xl:max-h-none xl:flex-1">
              {data.items.map((item) => <button key={item.key} type="button" onClick={() => item.latitude !== null && setSelectedKey(item.key)} className={`block w-full px-4 py-3 text-left outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 ${selectedKey === item.key ? "bg-blue-50 shadow-[inset_3px_0_0_#1d4ed8]" : ""}`}><div className="flex items-start gap-3"><span className={`mt-1.5 size-2.5 shrink-0 rounded-full ${entityDots[item.entityType]}`} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-slate-900">{item.name}</span><span className="mt-0.5 block text-xs text-slate-500">{item.district} · {entityLabels[item.entityType]}</span><span className="mt-2 block"><LocationBadge accuracy={item.locationAccuracy} label={item.locationLabel} /></span></span></div></button>)}
              {!data.items.length ? <div className="grid min-h-48 place-items-center p-6 text-center"><div><Building2 className="mx-auto size-7 text-slate-400" aria-hidden="true" /><p className="mt-2 text-sm font-medium text-slate-700">Filtrelerle eşleşen kayıt bulunamadı.</p></div></div> : null}
            </div>
            <div className="border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-5 text-slate-500">Yaklaşık markerlar gerçek tesis koordinatı değildir; ilgili ilçe merkezini gösterir.</div>
          </div>
        </section>
      ) : null}

      <section className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-md border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500"><span className="font-medium text-slate-700">Marker türleri:</span>{Object.entries(entityLabels).map(([key, label]) => <span key={key} className="flex items-center gap-2"><span className={`size-2.5 rounded-full ${entityDots[key as keyof typeof entityDots]}`} />{label}</span>)}<span className="flex items-center gap-2"><span className="size-3 rounded-full border-2 border-emerald-600" />Exact</span><span className="flex items-center gap-2"><span className="size-3 rounded-full border-2 border-dashed border-amber-500" />District</span><span className="ml-auto">Harita: © OpenStreetMap katkıda bulunanlar</span></section>
    </div>
  );
}

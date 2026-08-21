import { BedDouble, BedSingle, Gauge } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DetailField } from "@/components/details/detail-field";
import { DetailHeader } from "@/components/details/detail-header";
import { DetailSection } from "@/components/details/detail-section";
import { DetailStat } from "@/components/details/detail-stat";
import { DataBadge } from "@/components/modules/data-badge";
import { getDormitoryDetail } from "@/lib/dormitories/service";
import type { SearchParamRecord } from "@/lib/modules/query";
import { safeReturnPath } from "@/lib/modules/query";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Yurt Detayı" };

const numberFormatter = new Intl.NumberFormat("tr-TR");
const dateFormatter = new Intl.DateTimeFormat("tr-TR", { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" });

export default async function DormitoryDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SearchParamRecord> }) {
  const [{ id: rawId }, query] = await Promise.all([params, searchParams]);
  const id = Number(rawId);
  const dormitory = Number.isInteger(id) && id > 0 ? await getDormitoryDetail(id) : null;
  if (!dormitory) notFound();
  const returnPath = safeReturnPath(query.returnTo, "/yurtlar");
  const snapshot = dormitory.snapshots[0];

  return (
    <div className="mx-auto max-w-[1400px] space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <DetailHeader listLabel="Yurtlar" listPath={returnPath} title={dormitory.name} description={`${dormitory.district} · ${dormitory.gender} öğrenci yurdu`} synthetic={dormitory.isSynthetic} />
      <DetailSection title="Yurt Bilgileri" description="Kimlik ve kapasite alanları gerçek veri kaynağından alınır.">
        <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          <DetailField label="Yurt adı" value={dormitory.name} />
          <DetailField label="İlçe" value={dormitory.district} />
          <DetailField label="Cinsiyet" value={dormitory.gender} />
          <DetailField label="Toplam kapasite" value={numberFormatter.format(dormitory.capacity)} />
        </dl>
      </DetailSection>
      {snapshot ? <>
        <div className="grid gap-4 sm:grid-cols-3">
          <DetailStat label="Güncel doluluk" value={numberFormatter.format(snapshot.currentOccupancy)} Icon={BedDouble} />
          <DetailStat label="Boş kapasite" value={numberFormatter.format(snapshot.emptyCapacity)} Icon={BedSingle} tone="slate" />
          <DetailStat label="Doluluk oranı" value={`%${snapshot.occupancyRate.toLocaleString("tr-TR")}`} Icon={Gauge} tone="red" />
        </div>
        <DetailSection title="Kapasite Kullanımı" description={`${dateFormatter.format(new Date(snapshot.snapshotDate))} tarihli tek güncel görünüm. Tarihsel eğilim üretilmez.`}>
          <div className="flex items-center justify-between gap-4 text-sm"><span className="font-medium text-slate-700">Dolu</span><span className="tabular-nums text-slate-500">{numberFormatter.format(snapshot.currentOccupancy)} / {numberFormatter.format(dormitory.capacity)}</span></div>
          <div className="mt-3 h-4 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`Doluluk oranı yüzde ${snapshot.occupancyRate.toLocaleString("tr-TR")}`}><div className="h-full bg-blue-700" style={{ width: `${snapshot.occupancyRate}%` }} /></div>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-500"><DataBadge synthetic={snapshot.isSynthetic} label="Doluluk: sentetik" /><span>Boş kapasite ve oran servis katmanında hesaplanır.</span></div>
        </DetailSection>
      </> : <DetailSection title="Kapasite Kullanımı"><p className="text-sm text-slate-500">Bu yurt için doluluk snapshot kaydı bulunmuyor.</p></DetailSection>}
      <DetailSection title="Veri Kaynağı">
        <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-3"><DetailField label="Kaynak" value={dormitory.source} /><DetailField label="Yurt verisi" value={dormitory.isSynthetic ? "Sentetik" : "Gerçek"} /><DetailField label="Snapshot sayısı" value={dormitory.snapshots.length} /></dl>
      </DetailSection>
    </div>
  );
}

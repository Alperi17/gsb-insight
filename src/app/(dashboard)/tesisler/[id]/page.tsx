import { UsersRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DetailField } from "@/components/details/detail-field";
import { DetailHeader } from "@/components/details/detail-header";
import { DetailSection } from "@/components/details/detail-section";
import { DataBadge } from "@/components/modules/data-badge";
import { getFacilityDetail } from "@/lib/facilities/service";
import type { SearchParamRecord } from "@/lib/modules/query";
import { safeReturnPath } from "@/lib/modules/query";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Tesis Detayı" };

const dateFormatter = new Intl.DateTimeFormat("tr-TR", { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" });
const numberFormatter = new Intl.NumberFormat("tr-TR");
const formatDate = (value: string | null) => value ? dateFormatter.format(new Date(value)) : null;

export default async function FacilityDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SearchParamRecord> }) {
  const [{ id: rawId }, query] = await Promise.all([params, searchParams]);
  const id = Number(rawId);
  const facility = Number.isInteger(id) && id > 0 ? await getFacilityDetail(id) : null;
  if (!facility) notFound();
  const returnPath = safeReturnPath(query.returnTo, "/tesisler");

  return (
    <div className="mx-auto max-w-[1400px] space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <DetailHeader listLabel="Spor Tesisleri" listPath={returnPath} title={facility.name} description={`${facility.district} · ${facility.facilityType} · Kayıt no ${facility.sequenceNumber}`} synthetic={facility.isSynthetic} />
      <div className="grid gap-5 xl:grid-cols-2">
        <DetailSection title="Tesis Bilgileri" description="Excel kaynağında yer alan temel tesis alanları.">
          <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            <DetailField label="Tesis adı" value={facility.name} />
            <DetailField label="İlçe" value={facility.district} />
            <DetailField label="Tesis türü" value={facility.facilityType} />
            <DetailField label="Yapım yılı" value={facility.constructionYear} />
            <div className="sm:col-span-2"><DetailField label="Adres" value={facility.address} /></div>
          </dl>
        </DetailSection>
        <DetailSection title="Mülkiyet ve İşletme">
          <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            <DetailField label="Mülkiyet" value={facility.ownership} />
            <DetailField label="Mal sahibi" value={facility.owner} />
            <DetailField label="Ada" value={facility.blockNumber} />
            <DetailField label="Parsel" value={facility.parcelNumber} />
            <div className="sm:col-span-2"><DetailField label="İşleten kurum" value={facility.operatingInstitution} /></div>
          </dl>
        </DetailSection>
      </div>
      <DetailSection title="Tahsis Bilgileri">
        <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-3">
          <DetailField label="Tahsis başlangıcı" value={formatDate(facility.allocationStartDate)} />
          <DetailField label="Tahsis süresi" value={facility.allocationDuration} />
          <DetailField label="Tahsis bitişi" value={formatDate(facility.allocationEndDate)} />
        </dl>
      </DetailSection>
      <DetailSection title="İlişkili Spor Branşları" description="Yalnızca veritabanında bu tesise bağlanmış branşlar gösterilir.">
        {facility.sportBranches.length ? (
          <div className="divide-y divide-slate-100">
            {facility.sportBranches.map((branch) => (
              <div key={branch.id} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3"><UsersRound className="size-4 text-blue-700" aria-hidden="true" /><Link href={`/spor-branslari?facility=${encodeURIComponent(facility.name)}&search=${encodeURIComponent(branch.name)}`} className="font-medium text-slate-800 hover:text-blue-700">{branch.name}</Link></div>
                <div className="flex items-center gap-3 text-sm text-slate-500"><span>{numberFormatter.format(branch.athleteCount)} sporcu</span><DataBadge synthetic={branch.metricIsSynthetic} /></div>
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-slate-500">Bu tesis için ilişkilendirilmiş spor branşı kaydı bulunmuyor.</p>}
      </DetailSection>
      <DetailSection title="Veri Kaynağı">
        <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2"><DetailField label="Kaynak" value={facility.source} /><DetailField label="Veri niteliği" value={facility.isSynthetic ? "Sentetik" : "Gerçek"} /></dl>
      </DetailSection>
    </div>
  );
}

import type { Metadata } from "next";

import { InfoSection, PublicInfoShell } from "@/components/layout/public-info-shell";

export const metadata: Metadata = {
  title: "Proje Hakkında",
  description: "GSB Insight kurumsal veri analitiği prototipinin amacı, kapsamı, veri yaklaşımı ve teknik altyapısı.",
};

const features = ["Dashboard ve veri modülleri", "İlçe karşılaştırmalı analiz", "Kurumsal varlık haritası", "Veri kalitesi görünümü", "Kontrollü Excel/CSV import", "CSV ve PDF raporlama"];
const technologies = ["Next.js", "TypeScript", "Prisma", "SQLite", "Recharts", "Leaflet"];

export default function AboutPage() {
  return (
    <PublicInfoShell eyebrow="Proje hakkında" title="Kurumsal veriyi anlaşılır kararlara dönüştüren bir prototip" description="GSB Insight, Çanakkale GSB İl Müdürlüğü staj sürecinde geliştirilen bir yönetim bilgi sistemi ve veri analizi platformu prototipidir. Resmî bir Bakanlık ürünü veya production kurum sistemi değildir.">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
          <InfoSection title="Amaç ve yaklaşım"><p>Farklı şubelerde bulunan kurumsal veri gruplarını ortak bir yapıda görüntülemek, filtrelemek, karşılaştırmak ve raporlamak için geliştirilmiştir. Platform, operasyonel kayıtları sade KPI&apos;lar, tablolar ve grafiklerle yönetim bilgi sistemi yaklaşımında sunar.</p></InfoSection>
          <InfoSection title="Platform kapsamı"><ul className="grid gap-2 sm:grid-cols-2">{features.map((feature) => <li key={feature} className="flex items-start gap-2"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-blue-600" />{feature}</li>)}</ul></InfoSection>
          <InfoSection title="Veri kökeni"><p>Gerçek kayıtlar, geliştirme amacıyla deterministik üretilen sentetik kayıtlar ve servis katmanında hesaplanan değerler açıkça ayrılır. Tesis ve yurt temel verileri gerçek kaynaktan gelir; eksik veri grupları kontrollü sentetik veriyle tamamlanır. Doluluk oranı, boş kapasite, katılım oranı ve çözüm süresi gibi türetilmiş değerler veritabanında saklanmaz.</p></InfoSection>
          <InfoSection title="Konum doğruluğu"><p>Haritadaki tesis konumları doğruluk seviyesine göre ayrılır. Güvenilir kamu kaynaklarıyla doğrulanan 18 tesis <strong className="text-slate-900">exact</strong>, yalnızca ilçe merkezi bilinen 62 tesis ise <strong className="text-slate-900">district</strong> olarak gösterilir. Görsel amaçlı rastgele koordinat üretilmez.</p></InfoSection>
          <InfoSection title="Açık kaynak kod"><p>Projenin güvenli yayın kapsamındaki kaynak kodu <a href="https://github.com/Alperi17/gsb-insight" target="_blank" rel="noreferrer" className="font-medium text-blue-700 underline underline-offset-4 hover:text-blue-900">GitHub repository&apos;sinde</a> incelenebilir. Gerçek kaynak Excel, yerel veritabanı, environment dosyaları ve ham geocoding cache repository&apos;ye dahil edilmez.</p></InfoSection>
        </div>
        <aside className="space-y-4">
          <div className="rounded-lg border border-slate-200 bg-white p-5"><p className="text-xs font-semibold uppercase text-slate-400">Doğrulanan kapsam</p><dl className="mt-4 space-y-3 text-sm"><div className="flex justify-between gap-4"><dt className="text-slate-500">Tesis</dt><dd className="font-semibold text-slate-950">80</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Yurt</dt><dd className="font-semibold text-slate-950">11</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Gençlik merkezi</dt><dd className="font-semibold text-slate-950">12</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Yurt kapasitesi</dt><dd className="font-semibold text-slate-950">14.174</dd></div><div className="flex justify-between gap-4 border-t border-slate-100 pt-3"><dt className="text-slate-500">Ana kayıt</dt><dd className="font-semibold text-blue-700">187</dd></div></dl></div>
          <div className="rounded-lg border border-slate-200 bg-white p-5"><p className="text-xs font-semibold uppercase text-slate-400">Temel teknolojiler</p><div className="mt-4 flex flex-wrap gap-2">{technologies.map((technology) => <span key={technology} className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">{technology}</span>)}</div></div>
        </aside>
      </div>
    </PublicInfoShell>
  );
}

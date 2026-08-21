import { BarChart3, Database, ShieldCheck, Upload } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { optionalSession } from "@/lib/auth/dal";

function safeNextPath(value: string | string[] | undefined) {
  const path = Array.isArray(value) ? value[0] : value;
  return path?.startsWith("/") && !path.startsWith("//") ? path : "/";
}

export const metadata: Metadata = { title: "Giriş", description: "GSB Insight kurumsal veri paneli yetkili kullanıcı girişi." };

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (await optionalSession()) redirect("/");
  const params = await searchParams;
  return (
    <main className="relative grid min-h-screen bg-slate-50 lg:grid-cols-[minmax(360px,0.88fr)_minmax(520px,1.12fr)]">
      <ThemeToggle className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6" />
      <section className="hidden border-r border-blue-900 bg-blue-800 px-12 py-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div><div className="flex flex-col items-center text-center"><span className="grid size-28 place-items-center overflow-hidden rounded-lg border border-white/20 bg-white shadow-lg shadow-blue-950/20"><Image src="/gsb-logo.png" alt="Gençlik ve Spor Bakanlığı logosu" width={500} height={354} className="h-full w-full scale-[1.25] object-contain" priority /></span><p className="mt-4 text-xl font-semibold">GSB Insight</p><p className="mt-1 max-w-xs text-sm text-blue-100">Kurumsal Veri Analiz ve Raporlama Platformu</p></div><div className="mt-16 max-w-md"><p className="text-sm font-medium text-blue-200">Kurumsal veri platformu</p><h1 className="mt-3 text-3xl font-semibold leading-tight">Karar süreçleri için güvenilir ve anlaşılır veri görünümü.</h1><p className="mt-4 text-sm leading-6 text-blue-100">Dashboard, analiz ve veri modülleri tek güvenli oturum altında çalışır. Yetkiler kullanıcı rolüne göre uygulanır.</p><div className="mt-8 space-y-3 border-t border-blue-700 pt-6"><p className="flex items-center gap-3 text-sm text-blue-100"><BarChart3 className="size-4 text-white" />Karşılaştırmalı kurumsal analiz</p><p className="flex items-center gap-3 text-sm text-blue-100"><Database className="size-4 text-white" />Kaynağı açık veri envanteri</p><p className="flex items-center gap-3 text-sm text-blue-100"><Upload className="size-4 text-white" />Kontrollü ve doğrulamalı import</p></div></div></div>
        <div className="flex items-center gap-2 border-t border-blue-700 pt-5 text-xs text-blue-200"><ShieldCheck className="size-4" />Session tabanlı rol yetkilendirmesi</div>
      </section>
      <section className="flex min-w-0 items-center justify-center px-4 py-8 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex flex-col items-center text-center lg:hidden"><span className="grid size-24 place-items-center overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"><Image src="/gsb-logo.png" alt="Gençlik ve Spor Bakanlığı logosu" width={500} height={354} className="h-full w-full scale-[1.25] object-contain" priority /></span><p className="mt-3 text-lg font-semibold text-slate-950">GSB Insight</p><p className="mt-1 text-sm text-slate-500">Kurumsal Veri Analiz ve Raporlama Platformu</p></div>
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-lg shadow-slate-950/5 sm:p-8"><div className="flex items-start justify-between gap-4"><div><p className="text-sm font-medium text-blue-700">Yetkili kullanıcı girişi</p><h2 className="mt-1 text-2xl font-semibold text-slate-950">Oturum açın</h2><p className="mt-2 text-sm leading-6 text-slate-500">GSB Insight veri paneline devam etmek için kurumsal erişim bilgilerinizi girin.</p></div><span className="grid size-10 shrink-0 place-items-center rounded-md border border-blue-100 bg-blue-50 text-blue-700"><ShieldCheck className="size-5" /></span></div><LoginForm nextPath={safeNextPath(params.next)} sessionError={params.error === "session"} /></div>
          <p className="mt-4 text-center text-xs text-slate-400">Erişim yetkinizle ilgili sorunlarda sistem yöneticinize başvurun.</p>
          <div className="mt-3 flex justify-center gap-4 text-xs"><Link href="/hakkinda" className="text-slate-500 hover:text-blue-700">Proje hakkında</Link><Link href="/gizlilik" className="text-slate-500 hover:text-blue-700">Veri gizliliği</Link></div>
        </div>
      </section>
    </main>
  );
}

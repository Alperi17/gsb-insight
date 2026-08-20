import { Database, ShieldCheck } from "lucide-react";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { optionalSession } from "@/lib/auth/dal";

function safeNextPath(value: string | string[] | undefined) {
  const path = Array.isArray(value) ? value[0] : value;
  return path?.startsWith("/") && !path.startsWith("//") ? path : "/";
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (await optionalSession()) redirect("/");
  const params = await searchParams;
  return (
    <main className="grid min-h-screen bg-slate-50 lg:grid-cols-[minmax(320px,0.8fr)_minmax(480px,1.2fr)]">
      <section className="hidden border-r border-blue-900 bg-blue-800 px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-md bg-white text-sm font-bold text-blue-800">GSB</span><div><p className="text-lg font-semibold">GSB Insight</p><p className="text-xs text-blue-200">Çanakkale veri merkezi</p></div></div><div className="mt-24 max-w-md"><p className="text-sm font-medium text-blue-200">Güvenli erişim</p><h1 className="mt-3 text-3xl font-semibold leading-tight">Kurumsal verilere rol bazlı ve kontrollü erişim.</h1><p className="mt-4 text-sm leading-6 text-blue-100">Dashboard, analiz ve veri modülleri tek güvenli oturum altında çalışır. Veri import işlemleri yalnızca yetkili kullanıcılar tarafından yürütülür.</p></div></div>
        <div className="flex items-center gap-2 text-xs text-blue-200"><ShieldCheck className="size-4" />Session tabanlı yetkilendirme</div>
      </section>
      <section className="flex min-w-0 items-center justify-center px-4 py-8 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden"><span className="grid size-10 place-items-center rounded-md bg-blue-700 text-sm font-bold text-white">GSB</span><div><p className="font-semibold text-slate-950">GSB Insight</p><p className="text-xs text-slate-500">Çanakkale veri merkezi</p></div></div>
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm sm:p-8"><div className="flex items-start justify-between gap-4"><div><p className="text-sm font-medium text-blue-700">Yetkili kullanıcı girişi</p><h2 className="mt-1 text-2xl font-semibold text-slate-950">Oturum açın</h2><p className="mt-2 text-sm leading-6 text-slate-500">GSB Insight veri paneline devam etmek için bilgilerinizi girin.</p></div><span className="grid size-10 shrink-0 place-items-center rounded-md bg-slate-100 text-blue-700"><Database className="size-5" /></span></div><LoginForm nextPath={safeNextPath(params.next)} sessionError={params.error === "session"} /></div>
          <p className="mt-4 text-center text-xs text-slate-400">Erişim yetkinizle ilgili sorunlarda sistem yöneticinize başvurun.</p>
        </div>
      </section>
    </main>
  );
}

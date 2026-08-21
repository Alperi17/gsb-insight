import { ArrowLeft, SearchX } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ThemeToggle } from "@/components/theme/theme-toggle";

export default function NotFound() {
  return (
    <main className="relative grid min-h-screen place-items-center bg-slate-50 px-4 py-12 text-slate-950">
      <ThemeToggle className="absolute right-4 top-4 sm:right-6 sm:top-6" />
      <div className="w-full max-w-lg text-center">
        <span className="mx-auto grid size-16 place-items-center overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"><Image src="/gsb-logo.png" alt="Gençlik ve Spor Bakanlığı logosu" width={500} height={354} className="h-full w-full scale-[1.3] object-contain" priority /></span>
        <span className="mx-auto mt-7 grid size-12 place-items-center rounded-md bg-blue-50 text-blue-700"><SearchX className="size-6" aria-hidden="true" /></span>
        <p className="mt-5 text-sm font-semibold text-blue-700">404 · Sayfa bulunamadı</p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-950 sm:text-3xl">Aradığınız sayfaya ulaşılamıyor.</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500">Adres değişmiş, kaldırılmış veya hatalı yazılmış olabilir. Veri paneline dönerek devam edebilirsiniz.</p>
        <Link href="/" className="mx-auto mt-7 flex h-10 w-fit items-center gap-2 rounded-md bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800"><ArrowLeft className="size-4" aria-hidden="true" />Dashboard&apos;a dön</Link>
      </div>
    </main>
  );
}

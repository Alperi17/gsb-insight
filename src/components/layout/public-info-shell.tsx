import { ArrowLeft, Code2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ThemeToggle } from "@/components/theme/theme-toggle";

export function PublicInfoShell({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <header className="border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex min-h-18 max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-md border border-slate-200 bg-white">
              <Image src="/gsb-logo.png" alt="Gençlik ve Spor Bakanlığı logosu" width={500} height={354} className="h-full w-full scale-[1.3] object-contain" priority />
            </span>
            <span className="min-w-0"><span className="block truncate text-sm font-semibold text-slate-950">GSB Insight</span><span className="block truncate text-xs text-slate-500">Proje bilgi merkezi</span></span>
          </Link>
          <div className="flex items-center gap-2">
            <a href="https://github.com/Alperi17/gsb-insight" target="_blank" rel="noreferrer" aria-label="GSB Insight GitHub repository'sini aç" className="grid size-10 place-items-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-950"><Code2 className="size-4.5" aria-hidden="true" /></a>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:text-blue-900"><ArrowLeft className="size-4" aria-hidden="true" />Dashboard&apos;a dön</Link>
        <div className="mt-8 max-w-3xl">
          <p className="text-xs font-semibold uppercase text-blue-700">{eyebrow}</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-950 sm:text-4xl">{title}</h1>
          <p className="mt-4 text-base leading-7 text-slate-600">{description}</p>
        </div>
        <div className="mt-10">{children}</div>
      </main>
    </div>
  );
}

export function InfoSection({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="border-t border-slate-200 py-7 first:border-t-0 first:pt-0"><h2 className="text-lg font-semibold text-slate-950">{title}</h2><div className="mt-3 space-y-3 text-sm leading-6 text-slate-600">{children}</div></section>;
}

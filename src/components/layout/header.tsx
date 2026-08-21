"use client";

import { ChevronDown, Database, LogOut, Menu, UserRound } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { getPageSection, getPageTitle } from "@/components/layout/navigation";
import { GlobalSearch } from "@/components/search/global-search";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { roleLabels } from "@/lib/auth/constants";
import type { AuthUser } from "@/lib/auth/session";

type HeaderProps = {
  onMenuOpen: () => void;
  user: AuthUser;
};

export function Header({ onMenuOpen, user }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const title = getPageTitle(pathname);
  const section = getPageSection(pathname);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    document.title = `${title} | GSB Insight`;
  }, [title]);

  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/login");
      router.refresh();
    } catch {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 flex min-h-18 flex-wrap items-center gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 shadow-[0_1px_0_rgb(15_23_42_/_0.02)] backdrop-blur sm:flex-nowrap sm:px-6 lg:px-8">
      <div className="flex min-w-0 flex-1 items-center gap-3 sm:max-w-48 lg:max-w-56">
        <button
          type="button"
          aria-label="Menüyü aç"
          className="grid size-10 shrink-0 place-items-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"
          onClick={onMenuOpen}
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>
        <div className="min-w-0">
          <p className="truncate text-[11px] font-medium uppercase text-slate-400">{section}</p>
          <p className="truncate text-base font-semibold text-slate-950">{title}</p>
        </div>
      </div>
      <div className="order-3 w-full sm:order-none sm:min-w-52 sm:max-w-xl sm:flex-1">
        <GlobalSearch />
      </div>
      <div className="flex h-10 shrink-0 items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-600" title="Prisma ve SQLite bağlantısı aktif">
        <Database className="size-4 text-blue-700" aria-hidden="true" />
        <span className="hidden sm:inline">Canlı veritabanı</span>
        <span className="sm:hidden">DB</span>
      </div>
      <ThemeToggle />
      <details className="group relative shrink-0">
        <summary className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 text-sm text-slate-700 hover:bg-slate-50">
          <span className="grid size-7 place-items-center rounded-md bg-blue-50 text-blue-700"><UserRound className="size-4" /></span>
          <span className="hidden max-w-28 truncate font-medium md:inline">{roleLabels[user.role]}</span>
          <ChevronDown className="hidden size-3.5 text-slate-400 transition-transform group-open:rotate-180 md:block" />
        </summary>
        <div className="absolute right-0 top-12 z-50 w-64 rounded-md border border-slate-200 bg-white p-2 shadow-xl shadow-slate-950/10">
          <div className="border-b border-slate-100 px-3 py-2"><p className="text-[11px] font-medium uppercase text-slate-400">Aktif oturum</p><p className="mt-1 text-sm font-semibold text-slate-900">{roleLabels[user.role]}</p><p className="mt-0.5 truncate text-xs text-slate-500">{user.email}</p></div>
          <a href="/hakkinda" className="mt-1 flex h-9 w-full items-center rounded-md px-3 text-sm text-slate-700 hover:bg-slate-50">Proje hakkında</a>
          <a href="/gizlilik" className="flex h-9 w-full items-center rounded-md px-3 text-sm text-slate-700 hover:bg-slate-50">Veri gizliliği</a>
          <button type="button" onClick={logout} disabled={loggingOut} aria-busy={loggingOut} className="mt-1 flex h-9 w-full items-center gap-2 rounded-md px-3 text-sm text-red-700 hover:bg-red-50 disabled:cursor-wait disabled:opacity-60"><LogOut className="size-4" aria-hidden="true" />{loggingOut ? "Çıkış yapılıyor" : "Çıkış yap"}</button>
        </div>
      </details>
    </header>
  );
}

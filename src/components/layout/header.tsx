"use client";

import { Database, Menu } from "lucide-react";
import { usePathname } from "next/navigation";

import { getPageTitle } from "@/components/layout/navigation";
import { GlobalSearch } from "@/components/search/global-search";

type HeaderProps = {
  onMenuOpen: () => void;
};

export function Header({ onMenuOpen }: HeaderProps) {
  const pathname = usePathname();
  const title = getPageTitle(pathname);

  return (
    <header className="sticky top-0 z-30 flex min-h-18 flex-wrap items-center gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:flex-nowrap sm:px-6 lg:px-8">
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
          <p className="truncate text-xs font-medium text-slate-500">Genel Bakış /</p>
          <p className="truncate text-base font-semibold text-slate-950">{title}</p>
        </div>
      </div>
      <div className="order-3 w-full sm:order-none sm:min-w-52 sm:max-w-xl sm:flex-1">
        <GlobalSearch />
      </div>
      <div className="flex shrink-0 items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600">
        <Database className="size-4 text-blue-700" aria-hidden="true" />
        <span className="hidden sm:inline">Canlı veritabanı</span>
        <span className="sm:hidden">DB</span>
      </div>
    </header>
  );
}

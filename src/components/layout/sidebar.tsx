"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { navigationItems } from "@/components/layout/navigation";
import type { UserRole } from "@/generated/prisma/enums";

type SidebarProps = {
  open: boolean;
  onClose: () => void;
  role: UserRole;
};

export function Sidebar({ open, onClose, role }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {open ? (
        <button
          type="button"
          aria-label="Menüyü kapat"
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={onClose}
        />
      ) : null}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-18 items-center justify-between border-b border-slate-200 px-5">
          <Link href="/" className="flex min-w-0 items-center gap-3" onClick={onClose}>
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-blue-700 text-sm font-bold text-white shadow-sm">
              GSB
            </span>
            <span className="min-w-0">
              <span className="block truncate text-base font-semibold text-slate-950">GSB Insight</span>
              <span className="block truncate text-xs text-slate-500">Çanakkale veri merkezi</span>
            </span>
          </Link>
          <button
            type="button"
            aria-label="Menüyü kapat"
            className="grid size-9 place-items-center rounded-md text-slate-500 hover:bg-slate-100 lg:hidden"
            onClick={onClose}
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Ana menü">
          <p className="mb-2 px-3 text-xs font-semibold uppercase text-slate-400">Genel Bakış</p>
          <ul className="space-y-1">
            {navigationItems.filter((item) => !("requiredRole" in item) || item.requiredRole === role).map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              const className = `relative flex min-h-10 items-center gap-3 rounded-md px-3 text-sm font-medium ${
                active
                  ? "bg-blue-50 text-blue-800"
                  : item.enabled
                    ? "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                    : "cursor-not-allowed text-slate-400"
              }`;

              return (
                <li key={item.href}>
                  {item.enabled ? (
                    <Link href={item.href} className={className} onClick={onClose}>
                      {active ? <span className="absolute inset-y-2 left-0 w-0.5 bg-blue-700" /> : null}
                      <Icon className="size-5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  ) : (
                    <span className={className} aria-disabled="true" title="Sonraki geliştirme aşaması">
                      <Icon className="size-5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-slate-200 p-4">
          <div className="flex items-center gap-3 rounded-md bg-slate-50 px-3 py-3">
            <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
            <span>
              <span className="block text-xs font-medium text-slate-700">Veri bağlantısı aktif</span>
              <span className="block text-xs text-slate-500">Prisma + SQLite</span>
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}

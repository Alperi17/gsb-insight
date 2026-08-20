"use client";

import { X } from "lucide-react";
import Image from "next/image";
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
  const sections = ["Genel Bakış", "Veri Modülleri", "Yönetim"] as const;
  const visibleItems = navigationItems.filter((item) => !("requiredRole" in item) || item.requiredRole === role);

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
            <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
              <Image
                src="/gsb-logo.png"
                alt="Gençlik ve Spor Bakanlığı logosu"
                width={500}
                height={354}
                className="h-full w-full scale-[1.35] object-contain"
                priority
              />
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

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Ana menü">
          {sections.map((section) => (
            <div key={section} className="mb-5 last:mb-0">
              <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase text-slate-400">{section}</p>
              <ul className="space-y-1">
            {visibleItems.filter((item) => item.section === section).map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(`${item.href}/`));
              const className = `relative flex min-h-10 items-center gap-3 rounded-md px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                active
                  ? "bg-blue-50 text-blue-900 shadow-[inset_0_0_0_1px_rgb(191_219_254)]"
                  : item.enabled
                    ? "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                    : "cursor-not-allowed text-slate-400"
              }`;

              return (
                <li key={item.href}>
                  {item.enabled ? (
                    <Link href={item.href} className={className} onClick={onClose}>
                      {active ? <span className="absolute inset-y-2 left-0 w-0.5 rounded-r bg-blue-700" /> : null}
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
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-200 p-4">
          <div className="flex items-center gap-3 rounded-md border border-slate-200 bg-slate-50 px-3 py-3">
            <span className="relative flex size-2.5"><span className="absolute inline-flex size-full rounded-full bg-emerald-400 opacity-35" /><span className="relative inline-flex size-2.5 rounded-full bg-emerald-600" /></span>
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

"use client";

import { Filter, Search, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";

import type { SelectOption } from "@/lib/modules/types";

export type FilterField = {
  name: string;
  label: string;
  value: string;
  type?: "select" | "number" | "date";
  options?: SelectOption[];
  min?: number;
  max?: number;
};

function filterLabel(value: string) {
  const normalized = value.replace(/^Tüm\s+/, "").replace(/^İlk yıl$/, "Başlangıç yılı").replace(/^Son yıl$/, "Bitiş yılı");
  return normalized.charAt(0).toLocaleUpperCase("tr-TR") + normalized.slice(1);
}

export function FilterBar({
  action,
  search,
  fields,
  preservedParams = {},
}: {
  action: string;
  search: string;
  fields: FilterField[];
  preservedParams?: Record<string, string>;
}) {
  const router = useRouter();
  const activeFilterCount = Number(Boolean(search.trim())) + fields.filter((field) => Boolean(field.value)).length;

  function submitFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const params = new URLSearchParams();

    for (const [key, rawValue] of formData.entries()) {
      const value = String(rawValue).trim();
      if (value) params.set(key, value);
    }

    const query = params.toString();
    router.push(query ? `${action}?${query}` : action);
  }

  return (
    <form action={action} onSubmit={submitFilters} className="rounded-lg border border-slate-200 bg-white shadow-[0_1px_2px_rgb(15_23_42_/_0.03)]">
      {Object.entries(preservedParams).map(([name, value]) => value ? <input key={name} type="hidden" name={name} value={value} /> : null)}
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
        <div className="flex items-center gap-2"><SlidersHorizontal className="size-4 text-blue-700" aria-hidden="true" /><p className="text-sm font-semibold text-slate-800">Filtreler</p>{activeFilterCount ? <span className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">{activeFilterCount} aktif</span> : null}</div>
        {activeFilterCount ? <Link href={action} className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-700"><X className="size-3.5" aria-hidden="true" />Tümünü temizle</Link> : <span className="text-xs text-slate-400">İsteğe bağlı</span>}
      </div>
      <div className="grid gap-3 p-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      <label className="min-w-0 xl:col-span-2">
        <span className="mb-1.5 block text-xs font-medium text-slate-600">Arama</span>
        <span className="relative block"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input name="search" defaultValue={search} placeholder="Kayıtlarda ara" className="h-10 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm outline-none hover:border-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></span>
      </label>
      {fields.map((field) => (
        <label key={field.name} className="min-w-0">
          <span className="mb-1.5 block truncate text-xs font-medium text-slate-600">{filterLabel(field.label)}</span>
          {field.type === "number" || field.type === "date" ? (
            <input
              type={field.type}
              name={field.name}
              defaultValue={field.value}
              placeholder={field.label}
              min={field.min}
              max={field.max}
              className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none hover:border-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          ) : (
            <select name={field.name} defaultValue={field.value} className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none hover:border-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
              <option value="">{field.label}</option>
              {field.options?.map((option) => (
                <option key={`${field.name}:${option.key ?? option.value}`} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          )}
        </label>
      ))}
      <div className="flex items-end gap-2 lg:col-span-3 xl:col-span-1">
        <button type="submit" className="flex h-10 items-center gap-2 rounded-md bg-blue-700 px-4 text-sm font-semibold text-white shadow-sm hover:bg-blue-800">
          <Filter className="size-4" aria-hidden="true" />Filtrele
        </button>
        <Link href={action} aria-label="Filtreleri temizle" title="Filtreleri temizle" className="grid size-10 place-items-center rounded-md border border-slate-300 text-slate-500 hover:bg-slate-50 hover:text-red-700"><X className="size-4" aria-hidden="true" /></Link>
      </div>
      </div>
    </form>
  );
}

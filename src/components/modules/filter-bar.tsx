"use client";

import { Filter, Search } from "lucide-react";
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
    <form action={action} onSubmit={submitFilters} className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 md:grid-cols-2 xl:grid-cols-[minmax(220px,1.3fr)_repeat(5,minmax(120px,1fr))_auto]">
      {Object.entries(preservedParams).map(([name, value]) => value ? <input key={name} type="hidden" name={name} value={value} /> : null)}
      <label className="relative min-w-0">
        <span className="sr-only">Ara</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input name="search" defaultValue={search} placeholder="Kayıtlarda ara" className="h-10 w-full rounded-md border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
      </label>
      {fields.map((field) => (
        <label key={field.name} className="min-w-0">
          <span className="sr-only">{field.label}</span>
          {field.type === "number" || field.type === "date" ? (
            <input
              type={field.type}
              name={field.name}
              defaultValue={field.value}
              placeholder={field.label}
              min={field.min}
              max={field.max}
              className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          ) : (
            <select name={field.name} defaultValue={field.value} className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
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
      <div className="flex items-center gap-2">
        <button type="submit" className="flex h-10 items-center gap-2 rounded-md bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800">
          <Filter className="size-4" aria-hidden="true" />Filtrele
        </button>
        <Link href={action} className="grid h-10 place-items-center rounded-md border border-slate-200 px-3 text-sm font-medium text-slate-600 hover:bg-slate-50">Temizle</Link>
      </div>
    </form>
  );
}

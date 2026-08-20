"use client";

import { LoaderCircle } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function DistrictSelector({ availableDistricts, selectedDistricts }: { availableDistricts: string[]; selectedDistricts: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const [current, setCurrent] = useState(selectedDistricts);
  const [pending, startTransition] = useTransition();

  function toggle(district: string) {
    const selected = current.includes(district);
    if (selected && current.length === 1) return;
    if (!selected && current.length === 4) return;
    const next = selected ? current.filter((item) => item !== district) : [...current, district];
    setCurrent(next);
    startTransition(() => router.push(`${pathname}?districts=${next.map(encodeURIComponent).join(",")}`));
  }

  return (
    <fieldset className="rounded-lg border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgb(15_23_42_/_0.03)] sm:p-5" aria-busy={pending}>
      <div className="flex items-center justify-between gap-4">
        <legend className="text-sm font-semibold text-slate-900">Karşılaştırılacak ilçeler</legend>
        <span className="flex items-center gap-2 text-xs tabular-nums text-slate-500">{pending ? <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" /> : null}{current.length}/4 seçili</span>
      </div>
      <p className="mt-1 text-xs text-slate-500">En az 1, en fazla 4 ilçe seçin. Sonuçlar seçimle birlikte güncellenir.</p>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {availableDistricts.map((district) => {
          const checked = current.includes(district);
          const disabled = (checked && current.length === 1) || (!checked && current.length === 4);
          return (
            <label key={district} className={`flex min-h-10 items-center gap-2 rounded-md border px-3 text-sm ${checked ? "border-blue-300 bg-blue-50 font-medium text-blue-800" : "border-slate-200 bg-white text-slate-600"} ${disabled ? "cursor-not-allowed opacity-55" : "cursor-pointer hover:border-slate-300"}`}>
              <input type="checkbox" checked={checked} disabled={disabled || pending} className="size-4 accent-blue-700" onChange={() => toggle(district)} />
              <span className="truncate">{district}</span>
            </label>
          );
        })}
      </div>
      {current.length === 1 ? <p className="mt-3 text-xs text-amber-700">Tek ilçe görünümü açık. Karşılaştırma için ikinci bir ilçe seçin.</p> : null}
    </fieldset>
  );
}

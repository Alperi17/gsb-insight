"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

export function ModuleError({ reset }: { reset: () => void }) {
  return <div className="grid min-h-[60vh] place-items-center px-5"><div className="max-w-md rounded-lg border border-red-200 bg-white p-8 text-center shadow-sm"><span className="mx-auto grid size-12 place-items-center rounded-lg bg-red-50"><AlertTriangle className="size-6 text-red-600" /></span><h1 className="mt-4 text-xl font-semibold">Veriler görüntülenemedi</h1><p className="mt-2 text-sm leading-6 text-slate-500">Sorgu sırasında bir sorun oluştu. Bağlantınızı kontrol edip işlemi yeniden deneyin.</p><button type="button" onClick={reset} className="mx-auto mt-5 flex h-10 items-center gap-2 rounded-md bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800"><RotateCcw className="size-4" />Yeniden dene</button></div></div>;
}

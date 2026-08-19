"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

export function ModuleError({ reset }: { reset: () => void }) {
  return <div className="grid min-h-[60vh] place-items-center px-5"><div className="text-center"><AlertTriangle className="mx-auto size-8 text-red-600" /><h1 className="mt-4 text-xl font-semibold">Veriler görüntülenemedi</h1><p className="mt-2 text-sm text-slate-500">Sorgu sırasında bir sorun oluştu.</p><button type="button" onClick={reset} className="mx-auto mt-5 flex h-10 items-center gap-2 rounded-md bg-blue-700 px-4 text-sm font-medium text-white"><RotateCcw className="size-4" />Yeniden dene</button></div></div>;
}

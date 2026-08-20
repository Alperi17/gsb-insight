"use client";

import { TriangleAlert } from "lucide-react";

export default function MapError({ reset }: { reset: () => void }) {
  return <div className="grid min-h-[60vh] place-items-center p-6 text-center"><div><TriangleAlert className="mx-auto size-9 text-red-600" aria-hidden="true" /><h1 className="mt-3 text-xl font-semibold text-slate-950">Harita ekranı açılamadı</h1><p className="mt-2 text-sm text-slate-500">Beklenmeyen bir hata oluştu.</p><button type="button" onClick={reset} className="mt-5 rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white">Yeniden dene</button></div></div>;
}

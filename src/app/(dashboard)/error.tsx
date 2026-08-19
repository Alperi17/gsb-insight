"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

export default function DashboardError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="grid min-h-[calc(100vh-4.5rem)] place-items-center px-5 py-12">
      <div className="max-w-md text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-lg bg-red-50 text-red-700">
          <AlertTriangle className="size-6" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-xl font-semibold text-slate-950">Veriler görüntülenemedi</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">Veritabanı bağlantısı veya sorgu sırasında bir sorun oluştu.</p>
        <button
          type="button"
          onClick={reset}
          className="mx-auto mt-5 flex min-h-10 items-center gap-2 rounded-md bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Yeniden dene
        </button>
      </div>
    </div>
  );
}

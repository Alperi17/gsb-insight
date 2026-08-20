import { Database, Download } from "lucide-react";
import Link from "next/link";

export function ModuleHeader({ title, description, count, exportHref, provenance }: { title: string; description: string; count: number; exportHref: string; provenance: "real" | "synthetic" | "mixed" }) {
  const labels = { real: "Gerçek veri", synthetic: "Sentetik veri", mixed: "Gerçek + sentetik" };
  const styles = { real: "bg-blue-50 text-blue-700", synthetic: "bg-slate-100 text-slate-600", mixed: "bg-amber-50 text-amber-700" };
  return (
    <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 md:flex-row md:items-end">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-slate-950 sm:text-3xl">{title}</h1>
          <span className={`rounded px-2 py-1 text-xs font-medium ${styles[provenance]}`}>{labels[provenance]}</span>
        </div>
        <p className="mt-2 text-sm text-slate-500">{description}</p>
        <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-400"><Database className="size-3.5" aria-hidden="true" />Canlı sorgu · {count.toLocaleString("tr-TR")} kayıt</p>
      </div>
      <Link href={exportHref} className="flex h-10 w-fit items-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800">
        <Download className="size-4" aria-hidden="true" />CSV indir
      </Link>
    </div>
  );
}

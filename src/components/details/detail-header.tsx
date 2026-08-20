import { ArrowLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

import { DataBadge } from "@/components/modules/data-badge";

export function DetailHeader({
  listLabel,
  listPath,
  title,
  description,
  synthetic,
}: {
  listLabel: string;
  listPath: string;
  title: string;
  description: string;
  synthetic: boolean;
}) {
  return (
    <header className="border-b border-slate-200 pb-5">
      <nav aria-label="Sayfa yolu" className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link href={listPath} className="rounded-sm hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
          {listLabel}
        </Link>
        <ChevronRight className="size-4" aria-hidden="true" />
        <span className="truncate text-slate-700" aria-current="page">Detay</span>
      </nav>
      <Link href={listPath} className="mt-5 inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:border-blue-300 hover:text-blue-800">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Listeye dön
      </Link>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold text-slate-950 sm:text-3xl">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
        </div>
        <DataBadge synthetic={synthetic} label={synthetic ? "Sentetik veri kaynağı" : "Doğrulanmış gerçek veri"} />
      </div>
    </header>
  );
}

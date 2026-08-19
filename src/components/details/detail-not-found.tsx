import { ArrowLeft, SearchX } from "lucide-react";
import Link from "next/link";

export function DetailNotFound({ title, listPath, listLabel }: { title: string; listPath: string; listLabel: string }) {
  return (
    <div className="grid min-h-[65vh] place-items-center px-5 text-center">
      <div>
        <span className="mx-auto grid size-12 place-items-center rounded-lg bg-slate-100 text-slate-500"><SearchX className="size-5" /></span>
        <h1 className="mt-4 text-xl font-semibold text-slate-900">{title}</h1>
        <p className="mt-2 text-sm text-slate-500">Kayıt kaldırılmış veya bağlantı geçersiz olabilir.</p>
        <Link href={listPath} className="mx-auto mt-5 inline-flex h-10 items-center gap-2 rounded-md bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800">
          <ArrowLeft className="size-4" aria-hidden="true" />{listLabel}
        </Link>
      </div>
    </div>
  );
}

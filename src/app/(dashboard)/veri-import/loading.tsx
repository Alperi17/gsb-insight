import { LoaderCircle } from "lucide-react";

export default function DataImportLoading() {
  return <div className="grid min-h-[60vh] place-items-center"><div className="flex items-center gap-2 text-sm text-slate-500"><LoaderCircle className="size-4 animate-spin" />Import merkezi hazırlanıyor</div></div>;
}

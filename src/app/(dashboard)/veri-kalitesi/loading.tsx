export default function DataQualityLoading() {
  return <div className="mx-auto max-w-[1600px] animate-pulse space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8" aria-label="Veri kalitesi yükleniyor"><div className="h-9 w-72 rounded bg-slate-200" /><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{Array.from({ length: 5 }, (_, index) => <div key={index} className="h-32 rounded-lg border border-slate-200 bg-white" />)}</div><div className="h-[520px] rounded-lg border border-slate-200 bg-white" /></div>;
}

function Block({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-slate-200 ${className}`} />;
}

export default function DashboardLoading() {
  return (
    <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8" aria-label="Dashboard yükleniyor">
      <Block className="h-4 w-36" />
      <Block className="mt-3 h-9 w-64" />
      <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => <Block key={index} className="h-36 border border-slate-200 bg-white" />)}
      </div>
      <div className="mt-10 grid gap-4 xl:grid-cols-2">
        <Block className="h-[430px] border border-slate-200 bg-white" />
        <Block className="h-[430px] border border-slate-200 bg-white" />
      </div>
    </div>
  );
}

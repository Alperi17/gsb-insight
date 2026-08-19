import { prisma } from "@/lib/db";

const numberFormatter = new Intl.NumberFormat("tr-TR");

export default async function Home() {
  const [facilityCount, dormitoryCount, capacity, occupancyCount, syntheticGroups] =
    await Promise.all([
      prisma.facility.count({ where: { isSynthetic: false } }),
      prisma.dormitory.count({ where: { isSynthetic: false } }),
      prisma.dormitory.aggregate({ _sum: { capacity: true } }),
      prisma.dormitoryOccupancySnapshot.count({ where: { isSynthetic: true } }),
      Promise.all([
        prisma.youthCenter.count({ where: { isSynthetic: true } }),
        prisma.event.count({ where: { isSynthetic: true } }),
        prisma.sportBranchMetric.count({ where: { isSynthetic: true } }),
        prisma.personnelStat.count({ where: { isSynthetic: true } }),
        prisma.supportTicket.count({ where: { isSynthetic: true } }),
      ]),
    ]);

  const syntheticRecordCount =
    occupancyCount + syntheticGroups.reduce((total, count) => total + count, 0);

  const metrics = [
    { label: "Gerçek tesis", value: facilityCount, tone: "blue" },
    { label: "Gerçek yurt", value: dormitoryCount, tone: "red" },
    { label: "Toplam yurt kapasitesi", value: capacity._sum.capacity ?? 0, tone: "ink" },
    { label: "İşaretli sentetik kayıt", value: syntheticRecordCount, tone: "green" },
  ] as const;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-md bg-blue-700 text-sm font-bold text-white">
              GSB
            </span>
            <div>
              <p className="font-semibold">GSB Insight</p>
              <p className="text-xs text-slate-500">Çanakkale veri merkezi</p>
            </div>
          </div>
          <span className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            Veri altyapısı hazır
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="mb-1 text-sm font-medium text-blue-700">19 Ağustos 2026</p>
            <h1 className="text-2xl font-semibold sm:text-3xl">Veri özeti</h1>
          </div>
          <p className="text-sm text-slate-500">SQLite • Prisma • deterministik seed</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => (
            <article
              key={metric.label}
              className={`metric-card metric-card-${metric.tone}`}
            >
              <p className="text-sm text-slate-600">{metric.label}</p>
              <p className="mt-3 text-3xl font-semibold tabular-nums">
                {numberFormatter.format(metric.value)}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-6 border border-slate-200 bg-white p-5 sm:p-6">
          <div className="grid gap-5 md:grid-cols-3">
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Tesis kaynağı</p>
              <p className="mt-2 font-medium">Tesisler.xlsx</p>
              <p className="mt-1 text-sm text-slate-500">80 kayıt • isSynthetic: false</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Yurt kaynağı</p>
              <p className="mt-2 font-medium">GSB kapasite bilgi notu</p>
              <p className="mt-1 text-sm text-slate-500">11 kayıt • 14.174 kapasite</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Doluluk verisi</p>
              <p className="mt-2 font-medium">10 Ağustos 2026 snapshot</p>
              <p className="mt-1 text-sm text-slate-500">11 kayıt • isSynthetic: true</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

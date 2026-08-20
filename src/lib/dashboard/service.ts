import "server-only";

import { TicketStatus } from "@/generated/prisma/enums";
import type {
  DashboardCharts,
  DashboardData,
  DashboardKpi,
  NamedValue,
} from "@/lib/dashboard/types";
import { prisma } from "@/lib/db";
import { calculateDormitoryOccupancyMetrics } from "@/lib/metrics/dormitory";

const ticketStatusLabels: Record<TicketStatus, string> = {
  ACIK: "Açık",
  ISLEMDE: "İşlemde",
  COZULDU: "Çözüldü",
  KAPANDI: "Kapandı",
};

function round(value: number, digits = 1) {
  const multiplier = 10 ** digits;
  return Math.round(value * multiplier) / multiplier;
}

function collapseSmallGroups(groups: NamedValue[], visibleGroupCount = 7) {
  const sorted = [...groups].sort((a, b) => b.value - a.value);

  if (sorted.length <= visibleGroupCount) {
    return sorted;
  }

  const visible = sorted.slice(0, visibleGroupCount);
  const remainingValue = sorted
    .slice(visibleGroupCount)
    .reduce((sum, item) => sum + item.value, 0);

  return [...visible, { name: "Diğer", value: remainingValue }];
}

export async function getDashboardKpis(): Promise<DashboardKpi[]> {
  const [
    facilityCount,
    youthCenterCount,
    dormitories,
    eventSummary,
    personnelSummary,
    openTicketCount,
  ] = await Promise.all([
    prisma.facility.count(),
    prisma.youthCenter.count(),
    prisma.dormitory.findMany({
      select: {
        capacity: true,
        snapshots: {
          orderBy: { snapshotDate: "desc" },
          take: 1,
          select: { currentOccupancy: true },
        },
      },
    }),
    prisma.event.aggregate({
      _count: { _all: true },
      _sum: { participantCount: true },
    }),
    prisma.personnelStat.aggregate({ _sum: { employeeCount: true } }),
    prisma.supportTicket.count({
      where: { status: { in: [TicketStatus.ACIK, TicketStatus.ISLEMDE] } },
    }),
  ]);

  const dormitoryTotals = dormitories.reduce(
    (totals, dormitory) => {
      const currentOccupancy = dormitory.snapshots[0]?.currentOccupancy ?? 0;
      return {
        capacity: totals.capacity + dormitory.capacity,
        occupancy: totals.occupancy + currentOccupancy,
      };
    },
    { capacity: 0, occupancy: 0 },
  );
  const averageOccupancyRate = dormitoryTotals.capacity
    ? round((dormitoryTotals.occupancy / dormitoryTotals.capacity) * 100)
    : 0;

  return [
    { id: "facilities", label: "Toplam tesis", value: facilityCount, format: "number", provenance: "real", description: "Excel kaynaklı kayıtlı spor tesisleri", sourceLabel: "Tesisler.xlsx", href: "/tesisler" },
    { id: "youthCenters", label: "Gençlik merkezi", value: youthCenterCount, format: "number", provenance: "synthetic", description: "İl genelindeki merkez kayıtları", sourceLabel: "Deterministik seed", href: "/genclik-merkezleri" },
    { id: "dormitories", label: "Toplam yurt", value: dormitories.length, format: "number", provenance: "real", description: "Gerçek ad, ilçe, cinsiyet ve kapasite", sourceLabel: "Kurum bilgi notu", href: "/yurtlar" },
    { id: "events", label: "Toplam etkinlik", value: eventSummary._count._all, format: "number", provenance: "synthetic", description: "Planlanan ve tamamlanan faaliyetler", sourceLabel: "Deterministik seed", href: "/etkinlikler" },
    { id: "personnel", label: "Toplam personel", value: personnelSummary._sum.employeeCount ?? 0, format: "number", provenance: "synthetic", description: "Toplulaştırılmış personel istatistiği", sourceLabel: "Deterministik seed", href: "/personel" },
    { id: "occupancyRate", label: "Ort. yurt doluluğu", value: averageOccupancyRate, format: "percent", provenance: "mixed", description: "Kapasite ağırlıklı hesaplanan oran", sourceLabel: "Gerçek kapasite + sentetik doluluk", href: "/yurtlar?sort=occupancyRate&order=desc" },
    { id: "openTickets", label: "Açık BT talebi", value: openTicketCount, format: "number", provenance: "synthetic", description: "Açık ve işlemde olan talepler", sourceLabel: "Deterministik seed", href: "/bilgi-islem" },
    { id: "participants", label: "Toplam katılımcı", value: eventSummary._sum.participantCount ?? 0, format: "number", provenance: "synthetic", description: "Etkinlik katılımcılarının toplamı", sourceLabel: "Deterministik seed", href: "/etkinlikler?sort=participantCount&order=desc" },
  ];
}

export async function getDashboardCharts(): Promise<DashboardCharts> {
  const [facilityDistricts, facilityTypes, dormitories, ticketStatuses, ticketCategories] =
    await Promise.all([
      prisma.facility.groupBy({ by: ["district"], _count: { _all: true } }),
      prisma.facility.groupBy({ by: ["facilityType"], _count: { _all: true } }),
      prisma.dormitory.findMany({
        orderBy: [{ district: "asc" }, { capacity: "desc" }],
        select: {
          name: true,
          district: true,
          capacity: true,
          snapshots: {
            orderBy: { snapshotDate: "desc" },
            take: 1,
            select: { currentOccupancy: true, isSynthetic: true },
          },
        },
      }),
      prisma.supportTicket.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.supportTicket.groupBy({ by: ["category"], _count: { _all: true } }),
    ]);

  return {
    facilitiesByDistrict: facilityDistricts
      .map((item) => ({ name: item.district, value: item._count._all, href: `/tesisler?district=${encodeURIComponent(item.district)}` }))
      .sort((a, b) => b.value - a.value),
    facilitiesByType: collapseSmallGroups(
      facilityTypes.map((item) => ({ name: item.facilityType, value: item._count._all, href: `/tesisler?type=${encodeURIComponent(item.facilityType)}` })),
    ),
    dormitoryOccupancy: dormitories.flatMap((dormitory) => {
      const snapshot = dormitory.snapshots[0];
      if (!snapshot) return [];

      const metrics = calculateDormitoryOccupancyMetrics(
        dormitory.capacity,
        snapshot.currentOccupancy,
      );

      return [{
        name: dormitory.name,
        district: dormitory.district,
        capacity: dormitory.capacity,
        currentOccupancy: snapshot.currentOccupancy,
        emptyCapacity: metrics.emptyCapacity,
        occupancyRate: round(metrics.occupancyRate),
        isSynthetic: true as const,
        href: `/yurtlar?search=${encodeURIComponent(dormitory.name)}`,
      }];
    }),
    ticketsByStatus: ticketStatuses
      .map((item) => ({ name: ticketStatusLabels[item.status], value: item._count._all, href: `/bilgi-islem?status=${item.status}` }))
      .sort((a, b) => b.value - a.value),
    ticketsByCategory: ticketCategories
      .map((item) => ({ name: item.category, value: item._count._all, href: `/bilgi-islem?category=${encodeURIComponent(item.category)}` }))
      .sort((a, b) => b.value - a.value),
  };
}

export async function getDashboardData(): Promise<DashboardData> {
  const [kpis, charts] = await Promise.all([
    getDashboardKpis(),
    getDashboardCharts(),
  ]);

  return {
    kpis,
    charts,
    generatedAt: new Date().toISOString(),
  };
}

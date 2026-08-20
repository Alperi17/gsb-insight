import "server-only";

import { TicketStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/db";
import { buildSyntheticSupportBreakdown, SUPPORT_BREAKDOWN_SEED } from "@/lib/analytics/support-breakdown";
import type {
  AnalyticsFormat,
  AnalyticsDataSource,
  AnalyticsInsight,
  AnalyticsProvenance,
  ComparisonMetric,
  ComparisonSection,
  DistrictAnalyticsResponse,
  DistrictMetrics,
} from "@/lib/analytics/types";

const DEFAULT_DISTRICTS = ["Merkez", "Biga", "Çan"];
const MAX_DISTRICTS = 4;
const collator = new Intl.Collator("tr-TR");

function round(value: number, digits = 1) {
  const multiplier = 10 ** digits;
  return Math.round(value * multiplier) / multiplier;
}

export async function getAvailableDistricts() {
  const [facilities, dormitories, events, youthCenters, personnel] = await Promise.all([
    prisma.facility.findMany({ distinct: ["district"], select: { district: true } }),
    prisma.dormitory.findMany({ distinct: ["district"], select: { district: true } }),
    prisma.event.findMany({ distinct: ["district"], select: { district: true } }),
    prisma.youthCenter.findMany({ distinct: ["district"], select: { district: true } }),
    prisma.personnelStat.findMany({ distinct: ["district"], select: { district: true } }),
  ]);
  return [...new Set([...facilities, ...dormitories, ...events, ...youthCenters, ...personnel].map((item) => item.district))].sort(collator.compare);
}

export function parseDistrictSelection(raw: string | undefined, availableDistricts: string[]) {
  const selected = [...new Set((raw ?? "").split(",").map((item) => item.trim()).filter((item) => availableDistricts.includes(item)))].slice(0, MAX_DISTRICTS);
  if (selected.length) return selected;
  const defaults = DEFAULT_DISTRICTS.filter((district) => availableDistricts.includes(district));
  return (defaults.length ? defaults : availableDistricts).slice(0, 3);
}

function metric(
  key: string,
  label: string,
  format: AnalyticsFormat,
  provenance: AnalyticsProvenance,
  districts: DistrictMetrics[],
  selector: (district: DistrictMetrics) => number | null,
): ComparisonMetric {
  return { key, label, format, provenance, values: Object.fromEntries(districts.map((district) => [district.district, selector(district)])) };
}

function uniqueLeader(districts: DistrictMetrics[], selector: (item: DistrictMetrics) => number) {
  if (districts.length < 2) return null;
  const ranked = districts.map((district) => ({ district: district.district, value: selector(district) })).sort((a, b) => b.value - a.value);
  return ranked[0].value > 0 && ranked[0].value > ranked[1].value ? ranked[0] : null;
}

function buildInsights(districts: DistrictMetrics[]): AnalyticsInsight[] {
  const candidates = [
    { key: "facilities", leader: uniqueLeader(districts, (item) => item.facilities.total), provenance: "real" as const, text: (district: string) => `Seçilen ilçeler arasında en fazla spor tesisine ${district} sahip.` },
    { key: "dormCapacity", leader: uniqueLeader(districts, (item) => item.dormitories.capacity), provenance: "real" as const, text: (district: string) => `En yüksek toplam yurt kapasitesi ${district} ilçesinde.` },
    { key: "occupancy", leader: uniqueLeader(districts, (item) => item.dormitories.averageOccupancyRate), provenance: "mixed" as const, text: (district: string) => `En yüksek kapasite ağırlıklı yurt doluluk oranı ${district} ilçesinde.` },
    { key: "branches", leader: uniqueLeader(districts, (item) => item.sportBranches.diversity), provenance: "mixed" as const, text: (district: string) => `En fazla spor branşı çeşitliliği ${district} ilçesinde.` },
    { key: "eventParticipants", leader: uniqueLeader(districts, (item) => item.events.participants), provenance: "synthetic" as const, text: (district: string) => `Etkinlik katılımcısı en yüksek ilçe ${district}.` },
  ];
  return candidates.flatMap((candidate) => candidate.leader ? [{ key: candidate.key, text: candidate.text(candidate.leader.district), provenance: candidate.provenance }] : []);
}

function uniqueSources(items: Array<{ source: string }>) {
  return [...new Set(items.map((item) => item.source))].sort(collator.compare);
}

export async function getDistrictAnalytics(rawDistricts?: string): Promise<DistrictAnalyticsResponse> {
  const availableDistricts = await getAvailableDistricts();
  const selectedDistricts = parseDistrictSelection(rawDistricts, availableDistricts);
  const districtFilter = { in: selectedDistricts };

  const [facilities, dormitories, events, youthCenters, branchMetrics, personnel, supportTickets] = await Promise.all([
    prisma.facility.findMany({ where: { district: districtFilter }, select: { district: true, facilityType: true, source: true } }),
    prisma.dormitory.findMany({ where: { district: districtFilter }, select: { district: true, capacity: true, source: true, snapshots: { orderBy: { snapshotDate: "desc" }, take: 1, select: { currentOccupancy: true } } } }),
    prisma.event.findMany({ where: { district: districtFilter }, select: { district: true, capacity: true, participantCount: true, source: true } }),
    prisma.youthCenter.findMany({ where: { district: districtFilter }, select: { district: true, capacity: true, activityCount: true, participantCount: true, source: true } }),
    prisma.sportBranchMetric.findMany({ where: { facility: { district: districtFilter } }, select: { athleteCount: true, sportBranch: { select: { id: true, coachCount: true, source: true } }, facility: { select: { district: true } } } }),
    prisma.personnelStat.findMany({ where: { district: districtFilter }, select: { district: true, employeeCount: true, source: true } }),
    prisma.supportTicket.findMany({ select: { code: true, status: true, openedAt: true, resolvedAt: true, source: true } }),
  ]);

  const districts = selectedDistricts.map<DistrictMetrics>((district) => {
    const districtFacilities = facilities.filter((item) => item.district === district);
    const districtDormitories = dormitories.filter((item) => item.district === district);
    const dormitoryTotals = districtDormitories.reduce((totals, item) => ({ capacity: totals.capacity + item.capacity, occupancy: totals.occupancy + (item.snapshots[0]?.currentOccupancy ?? 0) }), { capacity: 0, occupancy: 0 });
    const districtEvents = events.filter((item) => item.district === district);
    const eventTotals = districtEvents.reduce((totals, item) => ({ capacity: totals.capacity + item.capacity, participants: totals.participants + item.participantCount }), { capacity: 0, participants: 0 });
    const districtYouth = youthCenters.filter((item) => item.district === district);
    const districtBranches = branchMetrics.filter((item) => item.facility?.district === district);
    const uniqueBranches = new Map(districtBranches.map((item) => [item.sportBranch.id, item.sportBranch]));
    const districtPersonnel = personnel.filter((item) => item.district === district);

    return {
      district,
      facilities: { total: districtFacilities.length, typeDiversity: new Set(districtFacilities.map((item) => item.facilityType)).size },
      dormitories: { total: districtDormitories.length, capacity: dormitoryTotals.capacity, currentOccupancy: dormitoryTotals.occupancy, averageOccupancyRate: dormitoryTotals.capacity ? round(dormitoryTotals.occupancy / dormitoryTotals.capacity * 100) : 0 },
      events: { total: districtEvents.length, capacity: eventTotals.capacity, participants: eventTotals.participants, averageParticipationRate: eventTotals.capacity ? round(eventTotals.participants / eventTotals.capacity * 100) : 0 },
      youthCenters: { total: districtYouth.length, capacity: districtYouth.reduce((sum, item) => sum + item.capacity, 0), activities: districtYouth.reduce((sum, item) => sum + item.activityCount, 0), participants: districtYouth.reduce((sum, item) => sum + item.participantCount, 0) },
      sportBranches: { diversity: uniqueBranches.size, coaches: [...uniqueBranches.values()].reduce((sum, item) => sum + item.coachCount, 0), athletes: districtBranches.reduce((sum, item) => sum + item.athleteCount, 0) },
      personnel: { total: districtPersonnel.reduce((sum, item) => sum + item.employeeCount, 0) },
    };
  });

  const supportDistrictBreakdown = buildSyntheticSupportBreakdown(supportTickets);
  const selectedSupportBreakdown = supportDistrictBreakdown.filter((item) => selectedDistricts.includes(item.district));
  const supportByDistrict = new Map(selectedSupportBreakdown.map((item) => [item.district, item]));
  const comparisonSections: ComparisonSection[] = [
    { key: "facilities", label: "Spor Tesisleri", metrics: [metric("facilityTotal", "Toplam tesis", "number", "real", districts, (item) => item.facilities.total), metric("facilityDiversity", "Tesis türü çeşitliliği", "number", "real", districts, (item) => item.facilities.typeDiversity)] },
    { key: "dormitories", label: "Yurtlar", metrics: [metric("dormTotal", "Toplam yurt", "number", "real", districts, (item) => item.dormitories.total), metric("dormCapacity", "Toplam kapasite", "number", "real", districts, (item) => item.dormitories.capacity), metric("dormOccupancy", "Güncel doluluk", "number", "mixed", districts, (item) => item.dormitories.currentOccupancy), metric("dormRate", "Ortalama doluluk oranı", "percent", "mixed", districts, (item) => item.dormitories.averageOccupancyRate)] },
    { key: "events", label: "Etkinlikler", metrics: [metric("eventTotal", "Toplam etkinlik", "number", "synthetic", districts, (item) => item.events.total), metric("eventCapacity", "Toplam kontenjan", "number", "synthetic", districts, (item) => item.events.capacity), metric("eventParticipants", "Toplam katılımcı", "number", "synthetic", districts, (item) => item.events.participants), metric("eventRate", "Ortalama katılım oranı", "percent", "synthetic", districts, (item) => item.events.averageParticipationRate)] },
    { key: "youth", label: "Gençlik Merkezleri", metrics: [metric("youthTotal", "Merkez sayısı", "number", "synthetic", districts, (item) => item.youthCenters.total), metric("youthCapacity", "Toplam kapasite", "number", "synthetic", districts, (item) => item.youthCenters.capacity), metric("youthActivities", "Toplam faaliyet", "number", "synthetic", districts, (item) => item.youthCenters.activities), metric("youthParticipants", "Toplam katılımcı", "number", "synthetic", districts, (item) => item.youthCenters.participants)] },
    { key: "sports", label: "Spor Branşları", metrics: [metric("branchDiversity", "Branş çeşitliliği", "number", "mixed", districts, (item) => item.sportBranches.diversity), metric("coaches", "Toplam antrenör", "number", "mixed", districts, (item) => item.sportBranches.coaches), metric("athletes", "Toplam sporcu", "number", "synthetic", districts, (item) => item.sportBranches.athletes)] },
    { key: "personnel", label: "Personel", metrics: [metric("personnelTotal", "Toplam personel", "number", "synthetic", districts, (item) => item.personnel.total)] },
    { key: "support", label: "Bilgi İşlem - Sentetik Analiz", metrics: [metric("ticketTotal", "Toplam destek talebi", "number", "synthetic", districts, (item) => supportByDistrict.get(item.district)?.total ?? 0), metric("ticketOpen", "Açık talep", "number", "synthetic", districts, (item) => supportByDistrict.get(item.district)?.open ?? 0), metric("ticketCompleted", "Tamamlanan talep", "number", "synthetic", districts, (item) => supportByDistrict.get(item.district)?.completed ?? 0), metric("resolution", "Ortalama çözüm süresi", "hours", "synthetic", districts, (item) => supportByDistrict.get(item.district)?.averageResolutionHours ?? null)] },
  ];

  const resolvedTickets = supportTickets.filter((item) => item.resolvedAt);
  const resolutionHours = resolvedTickets.map((item) => (item.resolvedAt!.getTime() - item.openedAt.getTime()) / 3_600_000);
  const totals = districts.reduce(
    (result, item) => ({
      facilities: result.facilities + item.facilities.total,
      dormitories: result.dormitories + item.dormitories.total,
      dormCapacity: result.dormCapacity + item.dormitories.capacity,
      dormOccupancy: result.dormOccupancy + item.dormitories.currentOccupancy,
      events: result.events + item.events.total,
      eventCapacity: result.eventCapacity + item.events.capacity,
      eventParticipants: result.eventParticipants + item.events.participants,
      youthCenters: result.youthCenters + item.youthCenters.total,
      sportBranches: result.sportBranches + item.sportBranches.diversity,
      coaches: result.coaches + item.sportBranches.coaches,
      athletes: result.athletes + item.sportBranches.athletes,
      personnel: result.personnel + item.personnel.total,
    }),
    { facilities: 0, dormitories: 0, dormCapacity: 0, dormOccupancy: 0, events: 0, eventCapacity: 0, eventParticipants: 0, youthCenters: 0, sportBranches: 0, coaches: 0, athletes: 0, personnel: 0 },
  );
  const dataSources: AnalyticsDataSource[] = [
    { key: "facilities", label: "Spor tesisleri", sources: uniqueSources(facilities), provenance: "real", note: "Tesis ve tesis türü kayıtları gerçek veridir." },
    { key: "dormitories", label: "Yurtlar", sources: uniqueSources(dormitories), provenance: "mixed", note: "Yurt adı, ilçe, cinsiyet ve kapasite gerçek; güncel doluluk deterministik sentetiktir." },
    { key: "events", label: "Etkinlikler", sources: uniqueSources(events), provenance: "synthetic", note: "Etkinlik kayıtları geliştirme ve demo amacıyla deterministik üretilmiştir." },
    { key: "youth", label: "Gençlik merkezleri", sources: uniqueSources(youthCenters), provenance: "synthetic", note: "Merkez metrikleri geliştirme ve demo amacıyla deterministik üretilmiştir." },
    { key: "sports", label: "Spor branşları", sources: uniqueSources(branchMetrics.map((item) => item.sportBranch)), provenance: "mixed", note: "Branşlar ve anonim antrenör toplamları gerçek; sporcu kırılımları sentetiktir." },
    { key: "personnel", label: "Personel", sources: uniqueSources(personnel), provenance: "synthetic", note: "Yalnızca toplulaştırılmış deterministik sentetik personel istatistikleri kullanılır." },
    { key: "support", label: "Bilgi işlem talepleri", sources: uniqueSources(supportTickets), provenance: "synthetic", note: "Mevcut kayıtlar sentetiktir; ilçe alanı bulunmadığından analiz kırılımı ayrıca deterministik olarak üretilir." },
  ];

  return {
    availableDistricts,
    selectedDistricts,
    districts,
    comparisonSections,
    charts: {
      facilities: districts.map((item) => ({ district: item.district, total: item.facilities.total, href: `/tesisler?district=${encodeURIComponent(item.district)}` })),
      dormitories: districts.map((item) => ({ district: item.district, capacity: item.dormitories.capacity, currentOccupancy: item.dormitories.currentOccupancy, href: `/yurtlar?district=${encodeURIComponent(item.district)}` })),
      events: districts.map((item) => ({ district: item.district, participants: item.events.participants, href: `/etkinlikler?district=${encodeURIComponent(item.district)}` })),
      sportBranches: districts.map((item) => ({ district: item.district, diversity: item.sportBranches.diversity, coaches: item.sportBranches.coaches, href: "/spor-branslari" })),
      personnel: districts.map((item) => ({ district: item.district, total: item.personnel.total, href: `/personel?district=${encodeURIComponent(item.district)}` })),
    },
    insights: buildInsights(districts),
    supportTickets: {
      districtBreakdownAvailable: true,
      reason: "Gerçek destek kayıtlarında ilçe bilgisi bulunmadığından ilçe dağılımı analiz amacıyla deterministik olarak oluşturulmuştur.",
      generationSeed: SUPPORT_BREAKDOWN_SEED,
      syntheticDistrictTotal: supportDistrictBreakdown.reduce((sum, item) => sum + item.total, 0),
      districtBreakdown: supportDistrictBreakdown,
      selectedDistrictBreakdown: selectedSupportBreakdown,
      provinceTotals: {
        total: supportTickets.length,
        open: supportTickets.filter((item) => item.status === TicketStatus.ACIK || item.status === TicketStatus.ISLEMDE).length,
        completed: supportTickets.filter((item) => item.status === TicketStatus.COZULDU || item.status === TicketStatus.KAPANDI).length,
        averageResolutionHours: resolutionHours.length ? round(resolutionHours.reduce((sum, value) => sum + value, 0) / resolutionHours.length) : null,
      },
    },
    summary: [
      { key: "facilities", label: "Toplam tesis", value: totals.facilities, format: "number", provenance: "real" },
      { key: "dormitories", label: "Toplam yurt", value: totals.dormitories, format: "number", provenance: "real" },
      { key: "dormCapacity", label: "Toplam yurt kapasitesi", value: totals.dormCapacity, format: "number", provenance: "real" },
      { key: "dormOccupancy", label: "Güncel yurt doluluğu", value: totals.dormOccupancy, format: "number", provenance: "mixed" },
      { key: "dormRate", label: "Kapasite ağırlıklı doluluk", value: totals.dormCapacity ? round(totals.dormOccupancy / totals.dormCapacity * 100) : 0, format: "percent", provenance: "mixed" },
      { key: "events", label: "Toplam etkinlik", value: totals.events, format: "number", provenance: "synthetic" },
      { key: "participants", label: "Etkinlik katılımcısı", value: totals.eventParticipants, format: "number", provenance: "synthetic" },
      { key: "eventRate", label: "Etkinlik katılım oranı", value: totals.eventCapacity ? round(totals.eventParticipants / totals.eventCapacity * 100) : 0, format: "percent", provenance: "synthetic" },
      { key: "youth", label: "Gençlik merkezi", value: totals.youthCenters, format: "number", provenance: "synthetic" },
      { key: "branches", label: "Spor branşı", value: totals.sportBranches, format: "number", provenance: "mixed" },
      { key: "coaches", label: "Antrenör", value: totals.coaches, format: "number", provenance: "mixed" },
      { key: "athletes", label: "Sporcu", value: totals.athletes, format: "number", provenance: "synthetic" },
      { key: "athleteCoachRatio", label: "Sporcu / antrenör", value: totals.coaches ? round(totals.athletes / totals.coaches) : 0, format: "number", provenance: "mixed" },
      { key: "personnel", label: "Personel", value: totals.personnel, format: "number", provenance: "synthetic" },
      { key: "support", label: "Bilgi işlem talebi (il geneli)", value: supportTickets.length, format: "number", provenance: "synthetic", scope: "province" },
    ],
    dataSources,
    generatedAt: new Date().toISOString(),
  };
}

import "server-only";

import { DormitoryGender, TicketPriority, TicketStatus } from "@/generated/prisma/enums";
import type { AnalyticsOverview, OverviewChartItem, ProvinceInsight } from "@/lib/analytics/overview-types";
import { prisma } from "@/lib/db";
import { calculateDormitoryOccupancyMetrics } from "@/lib/metrics/dormitory";

const collator = new Intl.Collator("tr-TR");

const genderLabels: Record<DormitoryGender, string> = { KIZ: "Kız", ERKEK: "Erkek", KARMA: "Karma" };
const priorityLabels: Record<TicketPriority, string> = { DUSUK: "Düşük", NORMAL: "Normal", YUKSEK: "Yüksek", KRITIK: "Kritik" };

function round(value: number, digits = 1) {
  const multiplier = 10 ** digits;
  return Math.round(value * multiplier) / multiplier;
}

function href(path: string, key: string, value: string) {
  return `${path}?${key}=${encodeURIComponent(value)}`;
}

function ranked(items: Map<string, number>, path?: string, filterKey?: string): OverviewChartItem[] {
  return [...items.entries()]
    .map(([name, value]) => ({ name, value, href: path && filterKey ? href(path, filterKey, name) : undefined }))
    .sort((a, b) => b.value - a.value || collator.compare(a.name, b.name));
}

function increment(map: Map<string, number>, key: string, value = 1) {
  map.set(key, (map.get(key) ?? 0) + value);
}

function constructionPeriod(year: number | null) {
  if (!year) return "Belirtilmemiş";
  if (year < 1980) return "1980 öncesi";
  if (year < 2000) return "1980-1999";
  if (year < 2010) return "2000-2009";
  if (year < 2020) return "2010-2019";
  return "2020 ve sonrası";
}

export async function getAnalyticsOverview(): Promise<AnalyticsOverview> {
  const [facilities, dormitories, events, branches, personnel, tickets] = await Promise.all([
    prisma.facility.findMany({ select: { district: true, facilityType: true, ownership: true, constructionYear: true } }),
    prisma.dormitory.findMany({
      select: {
        name: true,
        district: true,
        gender: true,
        capacity: true,
        snapshots: { orderBy: { snapshotDate: "desc" }, take: 1, select: { currentOccupancy: true, isSynthetic: true } },
      },
    }),
    prisma.event.findMany({ select: { category: true, capacity: true, participantCount: true } }),
    prisma.sportBranch.findMany({
      select: {
        name: true,
        coachCount: true,
        metrics: {
          orderBy: { snapshotDate: "desc" },
          take: 1,
          select: { athleteCount: true, ageUnder18Count: true, age18To25Count: true, ageOver25Count: true, facility: { select: { id: true, name: true } } },
        },
      },
    }),
    prisma.personnelStat.findMany({ select: { department: true, district: true, title: true, employeeCount: true } }),
    prisma.supportTicket.findMany({ select: { code: true, category: true, unit: true, priority: true, status: true, openedAt: true, resolvedAt: true } }),
  ]);

  const facilityDistricts = new Map<string, number>();
  const facilityTypes = new Map<string, number>();
  const facilityOwnership = new Map<string, number>();
  const facilityPeriods = new Map<string, number>();
  const facilityTypesByDistrict = new Map<string, Map<string, number>>();
  for (const facility of facilities) {
    increment(facilityDistricts, facility.district);
    increment(facilityTypes, facility.facilityType);
    increment(facilityOwnership, facility.ownership?.trim() || "Belirtilmemiş");
    increment(facilityPeriods, constructionPeriod(facility.constructionYear));
    const districtTypes = facilityTypesByDistrict.get(facility.district) ?? new Map<string, number>();
    increment(districtTypes, facility.facilityType);
    facilityTypesByDistrict.set(facility.district, districtTypes);
  }
  const districtDiversity = [...facilityTypesByDistrict.entries()]
    .map(([name, types]) => ({ name, value: types.size, href: href("/tesisler", "district", name) }))
    .sort((a, b) => b.value - a.value || collator.compare(a.name, b.name));
  const typeLeaders = [...facilityTypes.keys()].flatMap((type) => {
    const candidates = [...facilityTypesByDistrict.entries()].map(([district, types]) => ({ district, total: types.get(type) ?? 0 })).sort((a, b) => b.total - a.total);
    return candidates[0]?.total ? [{ type, district: candidates[0].district, total: candidates[0].total, href: `/tesisler?district=${encodeURIComponent(candidates[0].district)}&type=${encodeURIComponent(type)}` }] : [];
  }).sort((a, b) => b.total - a.total || collator.compare(a.type, b.type)).slice(0, 6);

  const dormDistricts = new Map<string, { capacity: number; occupancy: number }>();
  const dormGenders = new Map<DormitoryGender, number>();
  const dormRows = dormitories.map((dormitory) => {
    const occupancy = dormitory.snapshots[0]?.currentOccupancy ?? 0;
    const metrics = calculateDormitoryOccupancyMetrics(dormitory.capacity, occupancy);
    const district = dormDistricts.get(dormitory.district) ?? { capacity: 0, occupancy: 0 };
    district.capacity += dormitory.capacity;
    district.occupancy += occupancy;
    dormDistricts.set(dormitory.district, district);
    dormGenders.set(dormitory.gender, (dormGenders.get(dormitory.gender) ?? 0) + dormitory.capacity);
    return { ...dormitory, occupancy, ...metrics, href: href("/yurtlar", "search", dormitory.name) };
  });
  const totalDormCapacity = dormRows.reduce((sum, item) => sum + item.capacity, 0);
  const totalDormOccupancy = dormRows.reduce((sum, item) => sum + item.occupancy, 0);
  const totalEmptyCapacity = totalDormCapacity - totalDormOccupancy;

  const eventCategories = new Map<string, number>();
  const eventParticipantsByCategory = new Map<string, number>();
  const totalEventCapacity = events.reduce((sum, event) => {
    increment(eventCategories, event.category);
    increment(eventParticipantsByCategory, event.category, event.participantCount);
    return sum + event.capacity;
  }, 0);
  const totalEventParticipants = events.reduce((sum, event) => sum + event.participantCount, 0);

  const branchAthletes = new Map<string, number>();
  const facilityBranchSets = new Map<string, Set<string>>();
  let totalCoaches = 0;
  let totalAthletes = 0;
  const ages = { under18: 0, from18To25: 0, over25: 0 };
  for (const branch of branches) {
    const metric = branch.metrics[0];
    totalCoaches += branch.coachCount;
    totalAthletes += metric?.athleteCount ?? 0;
    ages.under18 += metric?.ageUnder18Count ?? 0;
    ages.from18To25 += metric?.age18To25Count ?? 0;
    ages.over25 += metric?.ageOver25Count ?? 0;
    branchAthletes.set(branch.name, metric?.athleteCount ?? 0);
    if (metric?.facility) {
      const set = facilityBranchSets.get(metric.facility.name) ?? new Set<string>();
      set.add(branch.name);
      facilityBranchSets.set(metric.facility.name, set);
    }
  }

  const personnelDepartments = new Map<string, number>();
  const personnelTitles = new Map<string, number>();
  const personnelDistricts = new Map<string, number>();
  let totalPersonnel = 0;
  for (const item of personnel) {
    totalPersonnel += item.employeeCount;
    increment(personnelDepartments, item.department, item.employeeCount);
    increment(personnelTitles, item.title, item.employeeCount);
    increment(personnelDistricts, item.district, item.employeeCount);
  }

  const ticketCategories = new Map<string, number>();
  const ticketPriorities = new Map<TicketPriority, number>();
  const ticketUnits = new Map<string, number>();
  const resolvedTickets = tickets.flatMap((ticket) => ticket.resolvedAt ? [{ ...ticket, resolutionHours: round((ticket.resolvedAt.getTime() - ticket.openedAt.getTime()) / 3_600_000) }] : []);
  for (const ticket of tickets) {
    increment(ticketCategories, ticket.category);
    ticketPriorities.set(ticket.priority, (ticketPriorities.get(ticket.priority) ?? 0) + 1);
    increment(ticketUnits, ticket.unit);
  }
  const averageResolution = resolvedTickets.length ? round(resolvedTickets.reduce((sum, item) => sum + item.resolutionHours, 0) / resolvedTickets.length) : 0;
  const openTickets = tickets.filter((item) => item.status === TicketStatus.ACIK).length;
  const inProgressTickets = tickets.filter((item) => item.status === TicketStatus.ISLEMDE).length;
  const completedTickets = tickets.filter((item) => item.status === TicketStatus.COZULDU || item.status === TicketStatus.KAPANDI).length;

  const topFacilityDistrict = ranked(facilityDistricts)[0];
  const topEventCategory = ranked(eventParticipantsByCategory)[0];
  const topTicketCategory = ranked(ticketCategories)[0];
  const insights: ProvinceInsight[] = [
    ...(topFacilityDistrict ? [{ key: "facility-leader", text: `${topFacilityDistrict.name}, ${topFacilityDistrict.value} tesis ile il genelinde ilk sıradadır.`, provenance: "real" as const, href: href("/tesisler", "district", topFacilityDistrict.name) }] : []),
    { key: "dorm-rate", text: `Yurtların kapasite ağırlıklı doluluk oranı %${round(totalDormCapacity ? totalDormOccupancy / totalDormCapacity * 100 : 0).toLocaleString("tr-TR")} seviyesindedir.`, provenance: "mixed", href: "/yurtlar?sort=occupancyRate&order=desc" },
    ...(topEventCategory ? [{ key: "event-category", text: `En fazla etkinlik katılımcısı ${topEventCategory.name} kategorisindedir.`, provenance: "synthetic" as const, href: href("/etkinlikler", "category", topEventCategory.name) }] : []),
    ...(topTicketCategory ? [{ key: "ticket-category", text: `En fazla BT talebi ${topTicketCategory.name} kategorisindedir.`, provenance: "synthetic" as const, href: href("/bilgi-islem", "category", topTicketCategory.name) }] : []),
  ];

  return {
    facilities: {
      metrics: [
        { label: "Toplam tesis", value: facilities.length, provenance: "real" },
        { label: "Tesis bulunan ilçe", value: facilityDistricts.size, provenance: "real" },
        { label: "Tesis türü", value: facilityTypes.size, provenance: "real" },
        { label: "En yüksek ilçe yoğunluğu", value: topFacilityDistrict?.value ?? 0, provenance: "real" },
      ],
      byDistrict: ranked(facilityDistricts, "/tesisler", "district"),
      byType: ranked(facilityTypes, "/tesisler", "type"),
      byOwnership: ranked(facilityOwnership, "/tesisler", "ownership"),
      byConstructionPeriod: ranked(facilityPeriods),
      districtDiversity,
      typeLeaders,
      provenance: "real",
    },
    dormitories: {
      metrics: [
        { label: "Toplam kapasite", value: totalDormCapacity, provenance: "real" },
        { label: "Güncel doluluk", value: totalDormOccupancy, provenance: "mixed" },
        { label: "Boş kapasite", value: totalEmptyCapacity, provenance: "mixed" },
        { label: "Doluluk oranı", value: round(totalDormCapacity ? totalDormOccupancy / totalDormCapacity * 100 : 0), format: "percent", provenance: "mixed" },
      ],
      byDistrict: [...dormDistricts.entries()].map(([name, item]) => ({ name, value: item.capacity, secondaryValue: item.occupancy, href: href("/yurtlar", "district", name) })).sort((a, b) => b.value - a.value),
      byGender: [...dormGenders.entries()].map(([gender, value]) => ({ name: genderLabels[gender], value, href: href("/yurtlar", "gender", gender) })).sort((a, b) => b.value - a.value),
      highestOccupancy: [...dormRows].sort((a, b) => b.occupancyRate - a.occupancyRate).slice(0, 5).map((item) => ({ name: item.name, district: item.district, occupancyRate: round(item.occupancyRate), href: item.href })),
      mostEmptyCapacity: [...dormRows].sort((a, b) => b.emptyCapacity - a.emptyCapacity).slice(0, 5).map((item) => ({ name: item.name, district: item.district, emptyCapacity: item.emptyCapacity, href: item.href })),
      provenance: "mixed",
    },
    events: {
      metrics: [
        { label: "Toplam etkinlik", value: events.length, provenance: "synthetic" },
        { label: "Toplam kontenjan", value: totalEventCapacity, provenance: "synthetic" },
        { label: "Toplam katılımcı", value: totalEventParticipants, provenance: "synthetic" },
        { label: "Katılım oranı", value: round(totalEventCapacity ? totalEventParticipants / totalEventCapacity * 100 : 0), format: "percent", provenance: "synthetic" },
      ],
      byCategory: ranked(eventCategories, "/etkinlikler", "category"),
      participantsByCategory: ranked(eventParticipantsByCategory, "/etkinlikler", "category"),
      venueBreakdownAvailable: false,
      venueBreakdownNote: "Etkinlik kayıtlarında tesis veya gençlik merkezi ilişkisi bulunmadığından mekân dağılımı hesaplanmamıştır.",
      provenance: "synthetic",
    },
    sports: {
      metrics: [
        { label: "Branş sayısı", value: branches.length, provenance: "real" },
        { label: "Antrenör sayısı", value: totalCoaches, provenance: "real" },
        { label: "Toplam sporcu", value: totalAthletes, provenance: "synthetic" },
        { label: "Sporcu / antrenör", value: round(totalCoaches ? totalAthletes / totalCoaches : 0), format: "decimal", provenance: "mixed" },
      ],
      byAgeGroup: [{ name: "18 yaş altı", value: ages.under18 }, { name: "18-25 yaş", value: ages.from18To25 }, { name: "25 yaş üstü", value: ages.over25 }],
      byBranch: ranked(branchAthletes, "/spor-branslari", "branch"),
      facilityDiversity: [...facilityBranchSets.entries()].map(([name, set]) => ({ name, value: set.size, href: href("/spor-branslari", "facility", name) })).sort((a, b) => b.value - a.value || collator.compare(a.name, b.name)),
      provenance: "mixed",
    },
    personnel: {
      metrics: [
        { label: "Toplam personel", value: totalPersonnel, provenance: "synthetic" },
        { label: "Birim", value: personnelDepartments.size, provenance: "synthetic" },
        { label: "Unvan", value: personnelTitles.size, provenance: "synthetic" },
        { label: "İlçe", value: personnelDistricts.size, provenance: "synthetic" },
      ],
      byDepartment: ranked(personnelDepartments, "/personel", "department"),
      byTitle: ranked(personnelTitles, "/personel", "title"),
      byDistrict: ranked(personnelDistricts, "/personel", "district"),
      provenance: "synthetic",
    },
    support: {
      metrics: [
        { label: "Toplam talep", value: tickets.length, provenance: "synthetic" },
        { label: "Açık", value: openTickets, provenance: "synthetic" },
        { label: "İşlemde", value: inProgressTickets, provenance: "synthetic" },
        { label: "Tamamlanan", value: completedTickets, provenance: "synthetic" },
        { label: "Ort. çözüm süresi", value: averageResolution, format: "hours", provenance: "synthetic" },
      ],
      byCategory: ranked(ticketCategories, "/bilgi-islem", "category"),
      byPriority: [...ticketPriorities.entries()].map(([priority, value]) => ({ name: priorityLabels[priority], value, href: href("/bilgi-islem", "priority", priority) })).sort((a, b) => b.value - a.value),
      byUnit: ranked(ticketUnits, "/bilgi-islem", "unit"),
      longestResolutions: resolvedTickets.sort((a, b) => b.resolutionHours - a.resolutionHours).slice(0, 5).map((item) => ({ code: item.code, category: item.category, resolutionHours: item.resolutionHours, href: href("/bilgi-islem", "search", item.code) })),
      districtBreakdownNote: "SENTETİK İLÇE DAĞILIMI: Kaynak BT kayıtlarında ilçe alanı bulunmamaktadır; ilçe karşılaştırmasındaki dağılım deterministik sentetiktir.",
      provenance: "synthetic",
    },
    insights,
    generatedAt: new Date().toISOString(),
  };
}

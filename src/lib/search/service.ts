import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { DormitoryGender, EventStatus, TicketPriority, TicketStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/db";
import type { GlobalSearchGroup, GlobalSearchItem, GlobalSearchResponse, SearchGroupType } from "@/lib/search/types";

export const MINIMUM_SEARCH_LENGTH = 2;
const RESULTS_PER_GROUP = 4;

const genderLabels: Record<DormitoryGender, string> = { KIZ: "Kız", ERKEK: "Erkek", KARMA: "Karma" };
const eventStatusLabels: Record<EventStatus, string> = { PLANLANDI: "Planlandı", DEVAM_EDIYOR: "Devam ediyor", TAMAMLANDI: "Tamamlandı", IPTAL: "İptal" };
const ticketStatusLabels: Record<TicketStatus, string> = { ACIK: "Açık", ISLEMDE: "İşlemde", COZULDU: "Çözüldü", KAPANDI: "Kapandı" };
const priorityLabels: Record<TicketPriority, string> = { DUSUK: "Düşük", NORMAL: "Normal", YUKSEK: "Yüksek", KRITIK: "Kritik" };

function normalize(value: string) {
  return value.normalize("NFC").toLocaleLowerCase("tr-TR").replaceAll("ı", "i");
}

function variants(query: string) {
  const lower = normalize(query);
  const title = lower.replace(/(^|[\s/()-])\p{L}/gu, (value) => value.toLocaleUpperCase("tr-TR"));
  const invariantLower = query.toLowerCase();
  const invariantTitle = invariantLower.replace(/(^|[\s/()-])\p{L}/gu, (value) => value.toUpperCase());
  return [...new Set([query, lower, invariantLower, query.toLocaleUpperCase("tr-TR"), query.toUpperCase(), title, invariantTitle])];
}

function matches(query: string, values: Array<string | null | undefined>) {
  const normalizedQuery = normalize(query);
  return values.some((value) => value ? normalize(value).includes(normalizedQuery) : false);
}

function enumMatches<T extends string>(query: string, labels: Record<T, string>) {
  return (Object.entries(labels) as Array<[T, string]>).filter(([, label]) => matches(query, [label])).map(([value]) => value);
}

function textSearchHref(path: string, query: string) {
  return `${path}?search=${encodeURIComponent(query)}`;
}

function group(type: SearchGroupType, label: string, viewAllHref: string, items: GlobalSearchItem[]): GlobalSearchGroup | null {
  return items.length ? { type, label, total: items.length, viewAllHref, items: items.slice(0, RESULTS_PER_GROUP) } : null;
}

export function emptySearchResponse(query = ""): GlobalSearchResponse {
  return { query, minimumQueryLength: MINIMUM_SEARCH_LENGTH, total: 0, groups: [] };
}

export async function searchGlobally(rawQuery: string): Promise<GlobalSearchResponse> {
  const query = rawQuery.trim().slice(0, 80);
  if (query.length < MINIMUM_SEARCH_LENGTH) return emptySearchResponse(query);

  const terms = variants(query);
  const dormitoryGenders = enumMatches(query, genderLabels);
  const eventStatuses = enumMatches(query, eventStatusLabels);
  const ticketStatuses = enumMatches(query, ticketStatusLabels);
  const ticketPriorities = enumMatches(query, priorityLabels);
  const searchesDormitoryCategory = matches(query, ["yurt", "yurtlar", "öğrenci yurdu"]);

  const facilityOr: Prisma.FacilityWhereInput[] = terms.flatMap((term) => [
    { name: { contains: term } }, { district: { contains: term } }, { facilityType: { contains: term } }, { address: { contains: term } },
  ]);
  const dormitoryOr: Prisma.DormitoryWhereInput[] = terms.flatMap((term) => [{ name: { contains: term } }, { district: { contains: term } }]);
  dormitoryOr.push(...dormitoryGenders.map((gender) => ({ gender })));
  const eventOr: Prisma.EventWhereInput[] = terms.flatMap((term) => [{ title: { contains: term } }, { category: { contains: term } }, { district: { contains: term } }, { code: { contains: term } }]);
  eventOr.push(...eventStatuses.map((status) => ({ status })));
  const youthOr: Prisma.YouthCenterWhereInput[] = terms.flatMap((term) => [{ name: { contains: term } }, { district: { contains: term } }, { code: { contains: term } }]);
  const branchOr: Prisma.SportBranchWhereInput[] = terms.map((term) => ({ name: { contains: term } }));
  const personnelOr: Prisma.PersonnelStatWhereInput[] = terms.flatMap((term) => [{ department: { contains: term } }, { title: { contains: term } }, { district: { contains: term } }]);
  const ticketOr: Prisma.SupportTicketWhereInput[] = terms.flatMap((term) => [{ code: { contains: term } }, { unit: { contains: term } }, { category: { contains: term } }]);
  ticketOr.push(...ticketStatuses.map((status) => ({ status })), ...ticketPriorities.map((priority) => ({ priority })));

  const [facilities, dormitories, events, youthCenters, sportBranches, personnel, supportTickets] = await Promise.all([
    prisma.facility.findMany({ where: { OR: facilityOr }, select: { id: true, name: true, district: true, facilityType: true, address: true, isSynthetic: true }, orderBy: { name: "asc" } }),
    prisma.dormitory.findMany({ where: searchesDormitoryCategory ? undefined : { OR: dormitoryOr }, select: { id: true, name: true, district: true, gender: true, isSynthetic: true }, orderBy: { name: "asc" } }),
    prisma.event.findMany({ where: { OR: eventOr }, select: { id: true, code: true, title: true, district: true, category: true, status: true, isSynthetic: true }, orderBy: { eventDate: "desc" } }),
    prisma.youthCenter.findMany({ where: { OR: youthOr }, select: { id: true, code: true, name: true, district: true, isSynthetic: true }, orderBy: { name: "asc" } }),
    prisma.sportBranch.findMany({ where: { OR: branchOr }, select: { id: true, name: true, coachCount: true, isSynthetic: true }, orderBy: { name: "asc" } }),
    prisma.personnelStat.findMany({ where: { OR: personnelOr }, select: { id: true, department: true, title: true, district: true, employeeCount: true, isSynthetic: true }, orderBy: { department: "asc" } }),
    prisma.supportTicket.findMany({ where: { OR: ticketOr }, select: { id: true, code: true, unit: true, category: true, status: true, priority: true, isSynthetic: true }, orderBy: { openedAt: "desc" } }),
  ]);

  const facilityItems: GlobalSearchItem[] = facilities
    .filter((item) => matches(query, [item.name, item.district, item.facilityType, item.address]))
    .map((item) => ({ type: "facilities", id: item.id, title: item.name, subtitle: `${item.district} · ${item.facilityType}`, href: `/tesisler/${item.id}`, isSynthetic: item.isSynthetic }));
  const dormitoryItems: GlobalSearchItem[] = dormitories
    .filter((item) => searchesDormitoryCategory || matches(query, [item.name, item.district, genderLabels[item.gender]]))
    .map((item) => ({ type: "dormitories", id: item.id, title: item.name, subtitle: `${item.district} · ${genderLabels[item.gender]}`, href: `/yurtlar/${item.id}`, isSynthetic: item.isSynthetic }));
  const eventItems: GlobalSearchItem[] = events
    .filter((item) => matches(query, [item.title, item.category, item.district, item.code, eventStatusLabels[item.status]]))
    .map((item) => ({ type: "events", id: item.id, title: item.title, subtitle: `${item.district} · ${item.category}`, href: textSearchHref("/etkinlikler", item.title), isSynthetic: item.isSynthetic }));
  const youthItems: GlobalSearchItem[] = youthCenters
    .filter((item) => matches(query, [item.name, item.district, item.code]))
    .map((item) => ({ type: "youthCenters", id: item.id, title: item.name, subtitle: item.district, href: textSearchHref("/genclik-merkezleri", item.name), isSynthetic: item.isSynthetic }));
  const branchItems: GlobalSearchItem[] = sportBranches
    .filter((item) => matches(query, [item.name]))
    .map((item) => ({ type: "sportBranches", id: item.id, title: item.name, subtitle: `${item.coachCount} antrenör`, href: textSearchHref("/spor-branslari", item.name), isSynthetic: item.isSynthetic }));
  const personnelItems: GlobalSearchItem[] = personnel
    .filter((item) => matches(query, [item.department, item.title, item.district]))
    .map((item) => ({ type: "personnel", id: item.id, title: item.department, subtitle: `${item.district} · ${item.title} · ${item.employeeCount} personel`, href: textSearchHref("/personel", item.department), isSynthetic: item.isSynthetic }));
  const ticketItems: GlobalSearchItem[] = supportTickets
    .filter((item) => matches(query, [item.code, item.unit, item.category, ticketStatusLabels[item.status], priorityLabels[item.priority]]))
    .map((item) => ({ type: "supportTickets", id: item.id, title: item.code, subtitle: `${item.unit} · ${item.category} · ${ticketStatusLabels[item.status]}`, href: textSearchHref("/bilgi-islem", item.code), isSynthetic: item.isSynthetic }));

  const ticketViewHref = ticketStatuses.length === 1
    ? `/bilgi-islem?status=${ticketStatuses[0]}`
    : ticketPriorities.length === 1 ? `/bilgi-islem?priority=${ticketPriorities[0]}` : textSearchHref("/bilgi-islem", query);
  const dormitoryViewHref = dormitoryGenders.length === 1 ? `/yurtlar?gender=${dormitoryGenders[0]}` : textSearchHref("/yurtlar", query);
  const groups = [
    group("facilities", "Spor Tesisleri", textSearchHref("/tesisler", query), facilityItems),
    group("dormitories", "Yurtlar", dormitoryViewHref, dormitoryItems),
    group("events", "Etkinlikler", textSearchHref("/etkinlikler", query), eventItems),
    group("youthCenters", "Gençlik Merkezleri", textSearchHref("/genclik-merkezleri", query), youthItems),
    group("sportBranches", "Spor Branşları", textSearchHref("/spor-branslari", query), branchItems),
    group("personnel", "Personel İstatistikleri", textSearchHref("/personel", query), personnelItems),
    group("supportTickets", "Bilgi İşlem Talepleri", ticketViewHref, ticketItems),
  ].filter((item): item is GlobalSearchGroup => item !== null);

  return { query, minimumQueryLength: MINIMUM_SEARCH_LENGTH, total: groups.reduce((sum, item) => sum + item.total, 0), groups };
}

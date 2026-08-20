import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { DormitoryGender } from "@/generated/prisma/enums";
import { districtCenters } from "@/data/locations/district-centers";
import verifiedFacilityLocations from "@/data/locations/verified-facility-locations.json";
import { prisma } from "@/lib/db";
import { deduplicateSelectOptions } from "@/lib/modules/options";
import { firstParam, type SearchParamRecord } from "@/lib/modules/query";
import type { LocationAccuracy, LocationSource, MapEntityType, MapMarker, MapQuery, MapResponse } from "@/lib/map/types";

type VerifiedFacilityLocation = {
  latitude: number;
  longitude: number;
  verificationSource?: string;
  sourceUrl?: string;
  verificationMethod?: string;
};

const facilityLocations = verifiedFacilityLocations as Record<string, VerifiedFacilityLocation>;
const genderLabels: Record<DormitoryGender, string> = { KIZ: "Kız", ERKEK: "Erkek", KARMA: "Karma" };
const entityTypes = [
  { value: "facility", label: "Spor tesisleri" },
  { value: "dormitory", label: "Yurtlar" },
  { value: "youth-center", label: "Gençlik merkezleri" },
];

export function parseMapQuery(params: SearchParamRecord): MapQuery {
  const rawType = firstParam(params.type);
  const type = entityTypes.some((item) => item.value === rawType) ? rawType as MapEntityType : "";
  const rawGender = firstParam(params.gender);
  return {
    search: firstParam(params.search).trim(),
    district: firstParam(params.district),
    type,
    facilityType: firstParam(params.facilityType),
    gender: Object.values(DormitoryGender).includes(rawGender as DormitoryGender) ? rawGender : "",
  };
}

function resolveLocation(district: string, verified?: VerifiedFacilityLocation): {
  latitude: number | null;
  longitude: number | null;
  locationSource: LocationSource;
  locationAccuracy: LocationAccuracy;
  locationLabel: string;
  locationDetail: string;
  locationSourceUrl: string | null;
  verificationMethod: string;
} {
  if (verified) return {
    latitude: verified.latitude,
    longitude: verified.longitude,
    locationSource: "ADDRESS_GEOCODED",
    locationAccuracy: "exact",
    locationLabel: "Gerçek konum",
    locationDetail: verified.verificationSource ?? "Adres eşleşmesinden doğrulanan koordinat",
    locationSourceUrl: verified.sourceUrl ?? null,
    verificationMethod: verified.verificationMethod ?? "Adres ve tesis bilgileri kamuya açık kaynaklarla doğrulandı",
  };
  const center = districtCenters[district];
  if (center) return {
    latitude: center.latitude,
    longitude: center.longitude,
    locationSource: "DISTRICT_CENTER",
    locationAccuracy: "district",
    locationLabel: "Yaklaşık konum — ilçe merkezi",
    locationDetail: center.source,
    locationSourceUrl: null,
    verificationMethod: "Tesis koordinatı doğrulanamadığı için ilçe merkezi kullanıldı",
  };
  return {
    latitude: null,
    longitude: null,
    locationSource: "NONE",
    locationAccuracy: "unresolved",
    locationLabel: "Konum bulunamadı",
    locationDetail: "Adres veya ilçe merkezi koordinatı bulunamadı",
    locationSourceUrl: null,
    verificationMethod: "Doğrulanabilir tesis veya ilçe merkezi koordinatı bulunamadı",
  };
}

function facilityWhere(query: MapQuery): Prisma.FacilityWhereInput {
  return {
    district: query.district || undefined,
    facilityType: query.facilityType || undefined,
    OR: query.search ? [
      { name: { contains: query.search } },
      { district: { contains: query.search } },
      { facilityType: { contains: query.search } },
    ] : undefined,
  };
}

function dormitoryWhere(query: MapQuery): Prisma.DormitoryWhereInput {
  return {
    district: query.district || undefined,
    gender: query.gender ? query.gender as DormitoryGender : undefined,
    OR: query.search ? [{ name: { contains: query.search } }, { district: { contains: query.search } }] : undefined,
  };
}

function youthWhere(query: MapQuery): Prisma.YouthCenterWhereInput {
  return {
    district: query.district || undefined,
    OR: query.search ? [{ name: { contains: query.search } }, { district: { contains: query.search } }] : undefined,
  };
}

export async function getMapData(query: MapQuery): Promise<MapResponse> {
  const facilityOnly = Boolean(query.facilityType);
  const dormitoryOnly = Boolean(query.gender);
  const includeFacilities = (!query.type || query.type === "facility") && !dormitoryOnly;
  const includeDormitories = (!query.type || query.type === "dormitory") && !facilityOnly;
  const includeYouthCenters = (!query.type || query.type === "youth-center") && !facilityOnly && !dormitoryOnly;

  const [facilities, dormitories, youthCenters, districts, facilityTypes] = await Promise.all([
    includeFacilities ? prisma.facility.findMany({
      where: facilityWhere(query),
      orderBy: { sequenceNumber: "asc" },
      select: { id: true, sequenceNumber: true, name: true, district: true, address: true, facilityType: true, constructionYear: true, isSynthetic: true, source: true },
    }) : [],
    includeDormitories ? prisma.dormitory.findMany({
      where: dormitoryWhere(query),
      orderBy: [{ district: "asc" }, { name: "asc" }],
      select: { id: true, name: true, district: true, gender: true, capacity: true, isSynthetic: true, source: true },
    }) : [],
    includeYouthCenters ? prisma.youthCenter.findMany({
      where: youthWhere(query),
      orderBy: [{ district: "asc" }, { name: "asc" }],
      select: { id: true, name: true, district: true, capacity: true, activityCount: true, isSynthetic: true, source: true },
    }) : [],
    Promise.all([
      prisma.facility.findMany({ distinct: ["district"], select: { district: true } }),
      prisma.dormitory.findMany({ distinct: ["district"], select: { district: true } }),
      prisma.youthCenter.findMany({ distinct: ["district"], select: { district: true } }),
    ]),
    prisma.facility.findMany({ distinct: ["facilityType"], select: { facilityType: true }, orderBy: { facilityType: "asc" } }),
  ]);

  const items: MapMarker[] = [
    ...facilities.map((facility) => ({
      key: `facility:${facility.id}`,
      id: facility.id,
      entityType: "facility" as const,
      name: facility.name,
      district: facility.district,
      category: facility.facilityType,
      address: facility.address,
      dataSource: facility.source,
      ...resolveLocation(facility.district, facilityLocations[String(facility.sequenceNumber)]),
      isSynthetic: facility.isSynthetic,
      detailHref: `/tesisler/${facility.id}`,
      facts: [
        { label: "Tesis türü", value: facility.facilityType },
        { label: "Yapım yılı", value: facility.constructionYear?.toString() ?? "Belirtilmemiş" },
      ],
    })),
    ...dormitories.map((dormitory) => ({
      key: `dormitory:${dormitory.id}`,
      id: dormitory.id,
      entityType: "dormitory" as const,
      name: dormitory.name,
      district: dormitory.district,
      category: `${genderLabels[dormitory.gender]} yurdu`,
      address: null,
      dataSource: dormitory.source,
      ...resolveLocation(dormitory.district),
      isSynthetic: dormitory.isSynthetic,
      detailHref: `/yurtlar/${dormitory.id}`,
      facts: [
        { label: "Cinsiyet", value: genderLabels[dormitory.gender] },
        { label: "Kapasite", value: dormitory.capacity.toLocaleString("tr-TR") },
      ],
    })),
    ...youthCenters.map((center) => ({
      key: `youth-center:${center.id}`,
      id: center.id,
      entityType: "youth-center" as const,
      name: center.name,
      district: center.district,
      category: "Gençlik merkezi",
      address: null,
      dataSource: center.source,
      ...resolveLocation(center.district),
      isSynthetic: center.isSynthetic,
      detailHref: `/genclik-merkezleri?search=${encodeURIComponent(center.name)}`,
      facts: [
        { label: "Kapasite", value: center.capacity.toLocaleString("tr-TR") },
        { label: "Faaliyet", value: center.activityCount.toLocaleString("tr-TR") },
      ],
    })),
  ];

  const exact = items.filter((item) => item.locationAccuracy === "exact").length;
  const approximate = items.filter((item) => item.locationAccuracy === "district").length;
  const unavailable = items.filter((item) => item.locationAccuracy === "unresolved").length;
  const districtOptions = districts.flat().map((item) => ({ value: item.district, label: item.district }));

  return {
    items,
    filters: {
      districts: deduplicateSelectOptions(districtOptions).sort((a, b) => a.label.localeCompare(b.label, "tr")),
      facilityTypes: deduplicateSelectOptions(facilityTypes.map((item) => ({ value: item.facilityType, label: item.facilityType }))),
      genders: Object.entries(genderLabels).map(([value, label]) => ({ value, label })),
      entityTypes,
    },
    summary: { total: items.length, mapped: exact + approximate, exact, approximate, unavailable },
    legend: [
      { source: "ADDRESS_GEOCODED", accuracy: "exact", label: "Gerçek konum" },
      { source: "DISTRICT_CENTER", accuracy: "district", label: "Yaklaşık konum — ilçe merkezi" },
      { source: "NONE", accuracy: "unresolved", label: "Konum bulunamadı" },
    ],
  };
}

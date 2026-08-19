import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import type { SearchParamRecord } from "@/lib/modules/query";
import { boundedPage, firstParam, positiveInteger } from "@/lib/modules/query";
import { deduplicateSelectOptions } from "@/lib/modules/options";
import { prisma } from "@/lib/db";
import type { FacilityQuery, FacilityResponse, FacilityRow } from "@/lib/facilities/types";

const DEFAULT_PAGE_SIZE = 10;

export function parseFacilityQuery(params: SearchParamRecord): FacilityQuery {
  const yearFrom = positiveInteger(firstParam(params.yearFrom), 0) || undefined;
  const yearTo = positiveInteger(firstParam(params.yearTo), 0) || undefined;
  return {
    search: firstParam(params.search).trim(),
    district: firstParam(params.district),
    type: firstParam(params.type),
    ownership: firstParam(params.ownership),
    yearFrom,
    yearTo,
    page: boundedPage(firstParam(params.page)),
    pageSize: Math.min(50, positiveInteger(firstParam(params.pageSize), DEFAULT_PAGE_SIZE)),
  };
}

function facilityWhere(query: FacilityQuery): Prisma.FacilityWhereInput {
  const yearFilter = query.yearFrom || query.yearTo
    ? { gte: query.yearFrom, lte: query.yearTo }
    : undefined;
  return {
    district: query.district || undefined,
    facilityType: query.type || undefined,
    ownership: query.ownership || undefined,
    constructionYear: yearFilter,
    OR: query.search
      ? [
          { name: { contains: query.search } },
          { district: { contains: query.search } },
          { facilityType: { contains: query.search } },
          { operatingInstitution: { contains: query.search } },
        ]
      : undefined,
  };
}

const facilitySelect = {
  id: true,
  sequenceNumber: true,
  name: true,
  district: true,
  facilityType: true,
  constructionYear: true,
  ownership: true,
  operatingInstitution: true,
  isSynthetic: true,
} satisfies Prisma.FacilitySelect;

export async function getFacilities(query: FacilityQuery): Promise<FacilityResponse> {
  const where = facilityWhere(query);
  const [total, items, districts, types, ownerships, yearRange, chartGroups] = await Promise.all([
    prisma.facility.count({ where }),
    prisma.facility.findMany({
      where,
      select: facilitySelect,
      orderBy: [{ sequenceNumber: "asc" }],
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
    }),
    prisma.facility.findMany({ distinct: ["district"], select: { district: true }, orderBy: { district: "asc" } }),
    prisma.facility.findMany({ distinct: ["facilityType"], select: { facilityType: true }, orderBy: { facilityType: "asc" } }),
    prisma.facility.findMany({ where: { ownership: { not: null } }, distinct: ["ownership"], select: { ownership: true }, orderBy: { ownership: "asc" } }),
    prisma.facility.aggregate({ _min: { constructionYear: true }, _max: { constructionYear: true } }),
    prisma.facility.groupBy({ by: ["district"], where, _count: { _all: true } }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / query.pageSize));

  return {
    items,
    filters: {
      districts: deduplicateSelectOptions(districts.map((item) => ({ label: item.district, value: item.district }))),
      types: deduplicateSelectOptions(types.map((item) => ({ label: item.facilityType, value: item.facilityType }))),
      ownerships: deduplicateSelectOptions(ownerships.flatMap((item) => item.ownership ? [{ label: item.ownership, value: item.ownership }] : [])),
      minimumYear: yearRange._min.constructionYear,
      maximumYear: yearRange._max.constructionYear,
    },
    chart: chartGroups.map((item) => ({ name: item.district, value: item._count._all })).sort((a, b) => b.value - a.value),
    pagination: { page: Math.min(query.page, totalPages), pageSize: query.pageSize, total, totalPages },
  };
}

export async function getAllFacilities(query: FacilityQuery): Promise<FacilityRow[]> {
  return prisma.facility.findMany({ where: facilityWhere(query), select: facilitySelect, orderBy: { sequenceNumber: "asc" } });
}

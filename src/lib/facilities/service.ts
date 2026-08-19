import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import type { SearchParamRecord } from "@/lib/modules/query";
import { boundedPage, firstParam, positiveInteger } from "@/lib/modules/query";
import { deduplicateSelectOptions } from "@/lib/modules/options";
import { parseSort, sortRows } from "@/lib/modules/sorting";
import { prisma } from "@/lib/db";
import type { FacilityDetail, FacilityQuery, FacilityResponse, FacilityRow } from "@/lib/facilities/types";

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
    ...parseSort(params, ["sequenceNumber", "name", "district", "facilityType", "constructionYear", "ownership"]),
  };
}

function sortFacilities(rows: FacilityRow[], query: FacilityQuery) {
  const selectors: Record<string, (row: FacilityRow) => string | number | null> = {
    sequenceNumber: (row) => row.sequenceNumber,
    name: (row) => row.name,
    district: (row) => row.district,
    facilityType: (row) => row.facilityType,
    constructionYear: (row) => row.constructionYear,
    ownership: (row) => row.ownership,
  };
  return query.sort
    ? sortRows(rows, selectors[query.sort]!, query.order)
    : sortRows(rows, selectors.sequenceNumber!, "asc");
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
  const [records, districts, types, ownerships, yearRange, chartGroups] = await Promise.all([
    prisma.facility.findMany({
      where,
      select: facilitySelect,
      orderBy: { sequenceNumber: "asc" },
    }),
    prisma.facility.findMany({ distinct: ["district"], select: { district: true }, orderBy: { district: "asc" } }),
    prisma.facility.findMany({ distinct: ["facilityType"], select: { facilityType: true }, orderBy: { facilityType: "asc" } }),
    prisma.facility.findMany({ where: { ownership: { not: null } }, distinct: ["ownership"], select: { ownership: true }, orderBy: { ownership: "asc" } }),
    prisma.facility.aggregate({ _min: { constructionYear: true }, _max: { constructionYear: true } }),
    prisma.facility.groupBy({ by: ["district"], where, _count: { _all: true } }),
  ]);
  const sorted = sortFacilities(records, query);
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / query.pageSize));
  const page = Math.min(query.page, totalPages);

  return {
    items: sorted.slice((page - 1) * query.pageSize, page * query.pageSize),
    filters: {
      districts: deduplicateSelectOptions(districts.map((item) => ({ label: item.district, value: item.district }))),
      types: deduplicateSelectOptions(types.map((item) => ({ label: item.facilityType, value: item.facilityType }))),
      ownerships: deduplicateSelectOptions(ownerships.flatMap((item) => item.ownership ? [{ label: item.ownership, value: item.ownership }] : [])),
      minimumYear: yearRange._min.constructionYear,
      maximumYear: yearRange._max.constructionYear,
    },
    chart: chartGroups.map((item) => ({ name: item.district, value: item._count._all })).sort((a, b) => b.value - a.value),
    pagination: { page, pageSize: query.pageSize, total, totalPages },
  };
}

export async function getAllFacilities(query: FacilityQuery): Promise<FacilityRow[]> {
  const rows = await prisma.facility.findMany({ where: facilityWhere(query), select: facilitySelect, orderBy: { sequenceNumber: "asc" } });
  return sortFacilities(rows, query);
}

export async function getFacilityDetail(id: number): Promise<FacilityDetail | null> {
  const facility = await prisma.facility.findUnique({
    where: { id },
    select: {
      id: true,
      sequenceNumber: true,
      name: true,
      district: true,
      facilityType: true,
      address: true,
      constructionYear: true,
      ownership: true,
      owner: true,
      blockNumber: true,
      parcelNumber: true,
      allocationStartDate: true,
      allocationDuration: true,
      allocationEndDate: true,
      operatingInstitution: true,
      source: true,
      isSynthetic: true,
      sportBranchMetrics: {
        select: {
          athleteCount: true,
          isSynthetic: true,
          sportBranch: { select: { id: true, name: true } },
        },
      },
    },
  });

  if (!facility) return null;
  const { sportBranchMetrics, ...record } = facility;

  return {
    ...record,
    allocationStartDate: facility.allocationStartDate?.toISOString() ?? null,
    allocationEndDate: facility.allocationEndDate?.toISOString() ?? null,
    sportBranches: sportBranchMetrics
      .map((metric) => ({
        id: metric.sportBranch.id,
        name: metric.sportBranch.name,
        athleteCount: metric.athleteCount,
        metricIsSynthetic: metric.isSynthetic,
      }))
      .sort((a, b) => a.name.localeCompare(b.name, "tr")),
  };
}

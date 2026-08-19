import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { DormitoryGender } from "@/generated/prisma/enums";
import { prisma } from "@/lib/db";
import type { DormitoryDetail, DormitoryQuery, DormitoryResponse, DormitoryRow } from "@/lib/dormitories/types";
import { calculateDormitoryOccupancyMetrics } from "@/lib/metrics/dormitory";
import type { SearchParamRecord } from "@/lib/modules/query";
import { boundedPage, firstParam, positiveInteger } from "@/lib/modules/query";
import { deduplicateSelectOptions } from "@/lib/modules/options";
import { parseSort, sortRows } from "@/lib/modules/sorting";

const genderLabels: Record<DormitoryGender, string> = { KIZ: "Kız", ERKEK: "Erkek", KARMA: "Karma" };

export function parseDormitoryQuery(params: SearchParamRecord): DormitoryQuery {
  return {
    search: firstParam(params.search).trim(),
    district: firstParam(params.district),
    gender: firstParam(params.gender),
    page: boundedPage(firstParam(params.page)),
    pageSize: Math.min(50, positiveInteger(firstParam(params.pageSize), 10)),
    ...parseSort(params, ["name", "district", "gender", "capacity", "currentOccupancy", "emptyCapacity", "occupancyRate"]),
  };
}

function dormitoryWhere(query: DormitoryQuery): Prisma.DormitoryWhereInput {
  const gender = Object.values(DormitoryGender).includes(query.gender as DormitoryGender)
    ? query.gender as DormitoryGender
    : undefined;
  return {
    district: query.district || undefined,
    gender,
    OR: query.search ? [{ name: { contains: query.search } }, { district: { contains: query.search } }] : undefined,
  };
}

function toDormitoryRow(row: Awaited<ReturnType<typeof findDormitories>>[number]): DormitoryRow | null {
  const snapshot = row.snapshots[0];
  if (!snapshot) return null;
  const metrics = calculateDormitoryOccupancyMetrics(row.capacity, snapshot.currentOccupancy);
  return {
    id: row.id,
    name: row.name,
    district: row.district,
    gender: genderLabels[row.gender],
    capacity: row.capacity,
    currentOccupancy: snapshot.currentOccupancy,
    emptyCapacity: metrics.emptyCapacity,
    occupancyRate: Math.round(metrics.occupancyRate * 10) / 10,
    capacityIsSynthetic: row.isSynthetic,
    occupancyIsSynthetic: snapshot.isSynthetic,
  };
}

function findDormitories(where: Prisma.DormitoryWhereInput) {
  return prisma.dormitory.findMany({
    where,
    orderBy: [{ district: "asc" }, { capacity: "desc" }],
    select: {
      id: true, name: true, district: true, gender: true, capacity: true, isSynthetic: true,
      snapshots: { orderBy: { snapshotDate: "desc" as const }, take: 1, select: { currentOccupancy: true, isSynthetic: true } },
    },
  });
}

export async function getDormitories(query: DormitoryQuery): Promise<DormitoryResponse> {
  const where = dormitoryWhere(query);
  const [allRows, districts] = await Promise.all([
    findDormitories(where),
    prisma.dormitory.findMany({ distinct: ["district"], select: { district: true }, orderBy: { district: "asc" } }),
  ]);
  const unsortedRows = allRows.flatMap((row) => toDormitoryRow(row) ?? []);
  const selectors: Record<string, (row: DormitoryRow) => string | number> = {
    name: (row) => row.name,
    district: (row) => row.district,
    gender: (row) => row.gender,
    capacity: (row) => row.capacity,
    currentOccupancy: (row) => row.currentOccupancy,
    emptyCapacity: (row) => row.emptyCapacity,
    occupancyRate: (row) => row.occupancyRate,
  };
  const rows = query.sort ? sortRows(unsortedRows, selectors[query.sort], query.order) : unsortedRows;
  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / query.pageSize));
  const page = Math.min(query.page, totalPages);
  const start = (page - 1) * query.pageSize;

  return {
    items: rows.slice(start, start + query.pageSize),
    filters: {
      districts: deduplicateSelectOptions(districts.map((item) => ({ label: item.district, value: item.district }))),
      genders: deduplicateSelectOptions(Object.entries(genderLabels).map(([value, label]) => ({ value, label }))),
    },
    chart: rows.map((row) => ({ name: row.name.replace(" Öğrenci Yurdu", ""), value: row.occupancyRate })),
    pagination: { page, pageSize: query.pageSize, total, totalPages },
  };
}

export async function getAllDormitories(query: DormitoryQuery) {
  const rows = (await findDormitories(dormitoryWhere(query))).flatMap((row) => toDormitoryRow(row) ?? []);
  const selectors: Record<string, (row: DormitoryRow) => string | number> = {
    name: (row) => row.name, district: (row) => row.district, gender: (row) => row.gender,
    capacity: (row) => row.capacity, currentOccupancy: (row) => row.currentOccupancy,
    emptyCapacity: (row) => row.emptyCapacity, occupancyRate: (row) => row.occupancyRate,
  };
  return query.sort ? sortRows(rows, selectors[query.sort], query.order) : rows;
}

export async function getDormitoryDetail(id: number): Promise<DormitoryDetail | null> {
  const dormitory = await prisma.dormitory.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      district: true,
      gender: true,
      capacity: true,
      source: true,
      isSynthetic: true,
      snapshots: {
        orderBy: { snapshotDate: "desc" },
        select: { id: true, snapshotDate: true, currentOccupancy: true, isSynthetic: true },
      },
    },
  });

  if (!dormitory) return null;

  return {
    ...dormitory,
    gender: genderLabels[dormitory.gender],
    snapshots: dormitory.snapshots.map((snapshot) => {
      const metrics = calculateDormitoryOccupancyMetrics(dormitory.capacity, snapshot.currentOccupancy);
      return {
        ...snapshot,
        snapshotDate: snapshot.snapshotDate.toISOString(),
        emptyCapacity: metrics.emptyCapacity,
        occupancyRate: Math.round(metrics.occupancyRate * 10) / 10,
      };
    }),
  };
}

import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { importDefinitions, importGroupList } from "@/lib/import-center/definitions";
import { ImportFileError, parseImportFile } from "@/lib/import-center/parser";
import type { ImportGroupKey, ImportIssue, ImportPreview, ImportRecord, ImportResult } from "@/lib/import-center/types";
import { deterministicInteger, generateDormitoryOccupancy, SYNTHETIC_SEED, SYNTHETIC_SNAPSHOT_DATE } from "@/lib/synthetic/deterministic";

const REAL_GENERATION_MARKER = "not-applicable-real-import";

function text(record: ImportRecord, key: string) {
  return record[key] as string;
}
function optionalText(record: ImportRecord, key: string) {
  return (record[key] as string | null) ?? null;
}
function integer(record: ImportRecord, key: string) {
  return record[key] as number;
}
function optionalInteger(record: ImportRecord, key: string) {
  return (record[key] as number | null) ?? null;
}
function date(record: ImportRecord, key: string) {
  return record[key] as Date;
}
function optionalDate(record: ImportRecord, key: string) {
  return (record[key] as Date | null) ?? null;
}
function rowNumber(record: ImportRecord) {
  return record._rowNumber as number;
}
function source(fileName: string) {
  return "Kurumsal veri importu: " + fileName;
}

function recordKey(group: ImportGroupKey, record: ImportRecord) {
  if (group === "facilities") return String(integer(record, "sequenceNumber"));
  if (group === "dormitories" || group === "sportBranches") return text(record, "name").toLocaleUpperCase("tr-TR");
  if (group === "personnel") return [text(record, "department"), date(record, "snapshotDate").toISOString()].join("|").toLocaleUpperCase("tr-TR");
  return text(record, "code").toLocaleUpperCase("tr-TR");
}

function addBusinessRuleIssues(group: ImportGroupKey, records: ImportRecord[], issues: ImportIssue[]) {
  const duplicates = new Map<string, number>();
  for (const record of records) {
    const row = rowNumber(record);
    const hasParsingIssue = issues.some((issue) => issue.row === row && issue.severity !== "warning");
    if (hasParsingIssue) continue;

    const key = recordKey(group, record);
    if (duplicates.has(key)) {
      issues.push({ row, column: importDefinitions[group].matchLabel, reason: "Dosya içinde yinelenen kayıt anahtarı." });
    } else {
      duplicates.set(key, row);
    }

    if (group === "facilities" && integer(record, "sequenceNumber") < 1) issues.push({ row, column: "SIRA NO", reason: "Sıra numarası 1 veya daha büyük olmalı." });
    if (group === "dormitories" && integer(record, "capacity") < 1) issues.push({ row, column: "TOPLAM KAPASİTE", reason: "Kapasite 1 veya daha büyük olmalı." });
    if (group === "events") {
      if (integer(record, "participantCount") > integer(record, "capacity")) issues.push({ row, column: "KATILIMCI", reason: "Katılımcı sayısı kontenjandan büyük olamaz." });
      const end = optionalDate(record, "endDate");
      if (end && end < date(record, "eventDate")) issues.push({ row, column: "BİTİŞ TARİHİ", reason: "Bitiş tarihi başlangıçtan önce olamaz." });
    }
    if (group === "supportTickets") {
      const resolved = optionalDate(record, "resolvedAt");
      if (resolved && resolved < date(record, "openedAt")) issues.push({ row, column: "TAMAMLANMA TARİHİ", reason: "Tamamlanma tarihi oluşturulma tarihinden önce olamaz." });
    }
  }
}

type ExistingIdentifier = string | number | { department: string; snapshotDate: Date };

async function existingIdentifiers(group: ImportGroupKey): Promise<Map<string, ExistingIdentifier>> {
  if (group === "facilities") return new Map((await prisma.facility.findMany({ select: { sequenceNumber: true } })).map((item) => [String(item.sequenceNumber), item.sequenceNumber]));
  if (group === "dormitories") return new Map((await prisma.dormitory.findMany({ select: { name: true } })).map((item) => [item.name.toLocaleUpperCase("tr-TR"), item.name]));
  if (group === "events") return new Map((await prisma.event.findMany({ select: { code: true } })).map((item) => [item.code.toLocaleUpperCase("tr-TR"), item.code]));
  if (group === "youthCenters") return new Map((await prisma.youthCenter.findMany({ select: { code: true } })).map((item) => [item.code.toLocaleUpperCase("tr-TR"), item.code]));
  if (group === "sportBranches") return new Map((await prisma.sportBranch.findMany({ select: { name: true } })).map((item) => [item.name.toLocaleUpperCase("tr-TR"), item.name]));
  if (group === "personnel") return new Map((await prisma.personnelStat.findMany({ select: { department: true, snapshotDate: true } })).map((item) => [[item.department, item.snapshotDate.toISOString()].join("|").toLocaleUpperCase("tr-TR"), item]));
  return new Map((await prisma.supportTicket.findMany({ select: { code: true } })).map((item) => [item.code.toLocaleUpperCase("tr-TR"), item.code]));
}

function serializePreview(record: ImportRecord, group: ImportGroupKey) {
  return Object.fromEntries(importDefinitions[group].columns.map((column) => {
    const value = record[column.key];
    return [column.label, value instanceof Date ? value.toISOString().slice(0, 10) : value];
  }));
}

export function getImportDefinitions() {
  return { groups: importGroupList, maxFileBytes: 5 * 1024 * 1024, allowedExtensions: ["xlsx", "csv"] };
}

export async function previewImport(file: File, group: ImportGroupKey): Promise<ImportPreview> {
  const parsed = await parseImportFile(file, group);
  const issues = [...parsed.issues];
  addBusinessRuleIssues(group, parsed.records, issues);
  if (parsed.missingColumns.length) for (const column of parsed.missingColumns) issues.push({ row: 1, column, reason: "Zorunlu kolon bulunamadı." });
  if (parsed.blockedColumns.length) for (const column of parsed.blockedColumns) issues.push({ row: 1, column, reason: "Kişisel veri politikası nedeniyle bu kolon kabul edilmez." });

  const invalidRowNumbers = new Set(issues.filter((issue) => issue.severity !== "warning").map((issue) => issue.row));
  const structuralFailure = parsed.missingColumns.length > 0 || parsed.blockedColumns.length > 0;
  const validRecords = structuralFailure ? [] : parsed.records.filter((record) => !invalidRowNumbers.has(rowNumber(record)));
  const existing = await existingIdentifiers(group);
  const updateRows = validRecords.filter((record) => existing.has(recordKey(group, record))).length;

  return {
    ...parsed,
    issues,
    group,
    groupLabel: importDefinitions[group].label,
    validRows: validRecords.length,
    invalidRows: parsed.totalRows - validRecords.length,
    insertRows: validRecords.length - updateRows,
    updateRows,
    previewRows: validRecords.slice(0, 20).map((record) => serializePreview(record, group)),
    expectedColumns: importDefinitions[group].columns.map(({ key, label, required }) => ({ key, label, required: Boolean(required) })),
  };
}

async function upsertRecord(tx: Prisma.TransactionClient, group: ImportGroupKey, record: ImportRecord, fileName: string, facilitySourceRow: number, matchedIdentifier?: ExistingIdentifier) {
  const importSource = source(fileName);
  if (group === "facilities") {
    const sequenceNumber = integer(record, "sequenceNumber");
    const data = { district: text(record, "district"), name: text(record, "name"), address: optionalText(record, "address"), blockNumber: optionalText(record, "blockNumber"), parcelNumber: optionalText(record, "parcelNumber"), facilityType: text(record, "facilityType"), constructionYear: optionalInteger(record, "constructionYear"), appraisedValue: optionalText(record, "appraisedValue"), ownership: optionalText(record, "ownership"), owner: optionalText(record, "owner"), allocationStartDate: optionalDate(record, "allocationStartDate"), allocationDuration: optionalText(record, "allocationDuration"), allocationEndDate: optionalDate(record, "allocationEndDate"), operatingInstitution: optionalText(record, "operatingInstitution"), isSynthetic: false, source: importSource };
    await tx.facility.upsert({ where: { sequenceNumber }, update: data, create: { ...data, sequenceNumber, sourceRow: facilitySourceRow } });
    return;
  }
  if (group === "dormitories") {
    const name = text(record, "name");
    const storedName = typeof matchedIdentifier === "string" ? matchedIdentifier : name;
    const capacity = integer(record, "capacity");
    const dormitory = await tx.dormitory.upsert({ where: { name: storedName }, update: { name, district: text(record, "district"), gender: text(record, "gender") as "KIZ" | "ERKEK" | "KARMA", capacity, isSynthetic: false, source: importSource }, create: { name, district: text(record, "district"), gender: text(record, "gender") as "KIZ" | "ERKEK" | "KARMA", capacity, isSynthetic: false, source: importSource } });
    if (matchedIdentifier === undefined) await tx.dormitoryOccupancySnapshot.create({ data: { dormitoryId: dormitory.id, currentOccupancy: generateDormitoryOccupancy(name, capacity), snapshotDate: SYNTHETIC_SNAPSHOT_DATE, generationSeed: SYNTHETIC_SEED, isSynthetic: true } });
    else await tx.dormitoryOccupancySnapshot.updateMany({ where: { dormitoryId: dormitory.id, isSynthetic: true }, data: { currentOccupancy: generateDormitoryOccupancy(name, capacity) } });
    return;
  }
  if (group === "events") {
    const code = text(record, "code");
    const storedCode = typeof matchedIdentifier === "string" ? matchedIdentifier : code;
    const data = { title: text(record, "title"), district: text(record, "district"), category: text(record, "category"), eventDate: date(record, "eventDate"), endDate: optionalDate(record, "endDate"), status: text(record, "status") as "PLANLANDI" | "DEVAM_EDIYOR" | "TAMAMLANDI" | "IPTAL", capacity: integer(record, "capacity"), participantCount: integer(record, "participantCount"), isSynthetic: false, source: importSource };
    await tx.event.upsert({ where: { code: storedCode }, update: { ...data, code }, create: { ...data, code } });
    return;
  }
  if (group === "youthCenters") {
    const code = text(record, "code");
    const storedCode = typeof matchedIdentifier === "string" ? matchedIdentifier : code;
    const data = { name: text(record, "name"), district: text(record, "district"), activeMemberCount: integer(record, "activeMemberCount"), activityRoomCount: integer(record, "activityRoomCount"), capacity: integer(record, "capacity"), activityCount: integer(record, "activityCount"), participantCount: integer(record, "participantCount"), isSynthetic: false, source: importSource };
    await tx.youthCenter.upsert({ where: { code: storedCode }, update: { ...data, code }, create: { ...data, code } });
    return;
  }
  if (group === "sportBranches") {
    const name = text(record, "name");
    const storedName = typeof matchedIdentifier === "string" ? matchedIdentifier : name;
    const branch = await tx.sportBranch.upsert({ where: { name: storedName }, update: { name, coachCount: integer(record, "coachCount"), isSynthetic: false, source: importSource }, create: { name, coachCount: integer(record, "coachCount"), isSynthetic: false, source: importSource } });
    if (matchedIdentifier === undefined) {
      const facility = await tx.facility.findFirst({ orderBy: { sequenceNumber: "asc" }, select: { id: true } });
      const athleteCount = deterministicInteger("branch:" + name + ":athletes", Math.max(45, integer(record, "coachCount") * 35), integer(record, "coachCount") * 180 + 120);
      const under18 = Math.floor(athleteCount * deterministicInteger("branch:" + name + ":u18", 35, 55) / 100);
      const age18To25 = Math.floor((athleteCount - under18) * deterministicInteger("branch:" + name + ":18-25", 45, 70) / 100);
      await tx.sportBranchMetric.create({ data: { sportBranchId: branch.id, athleteCount, ageUnder18Count: under18, age18To25Count: age18To25, ageOver25Count: athleteCount - under18 - age18To25, facilityId: facility?.id, snapshotDate: SYNTHETIC_SNAPSHOT_DATE, generationSeed: SYNTHETIC_SEED, isSynthetic: true } });
    }
    return;
  }
  if (group === "personnel") {
    const department = text(record, "department");
    const snapshotDate = date(record, "snapshotDate");
    const stored = typeof matchedIdentifier === "object" ? matchedIdentifier : { department, snapshotDate };
    const data = { district: text(record, "district"), title: text(record, "title"), employeeCount: integer(record, "employeeCount"), generationSeed: REAL_GENERATION_MARKER, isSynthetic: false, source: importSource };
    await tx.personnelStat.upsert({ where: { department_snapshotDate: stored }, update: { ...data, department, snapshotDate }, create: { ...data, department, snapshotDate } });
    return;
  }
  const code = text(record, "code");
  const storedCode = typeof matchedIdentifier === "string" ? matchedIdentifier : code;
  const data = { unit: text(record, "unit"), category: text(record, "category"), priority: text(record, "priority") as "DUSUK" | "NORMAL" | "YUKSEK" | "KRITIK", status: text(record, "status") as "ACIK" | "ISLEMDE" | "COZULDU" | "KAPANDI", openedAt: date(record, "openedAt"), resolvedAt: optionalDate(record, "resolvedAt"), generationSeed: REAL_GENERATION_MARKER, isSynthetic: false, source: importSource };
  await tx.supportTicket.upsert({ where: { code: storedCode }, update: { ...data, code }, create: { ...data, code } });
}

export async function executeImport(file: File, group: ImportGroupKey): Promise<ImportResult> {
  const preview = await previewImport(file, group);
  if (preview.missingColumns.length || preview.blockedColumns.length) throw new ImportFileError("Eksik veya engellenen kolonlar giderilmeden import yapılamaz.", 422);
  const invalidRows = new Set(preview.issues.filter((issue) => issue.severity !== "warning").map((issue) => issue.row));
  const validRecords = preview.records.filter((record) => !invalidRows.has(rowNumber(record)));
  if (!validRecords.length) throw new ImportFileError("Import edilebilecek geçerli kayıt bulunamadı.", 422);

  const existing = await existingIdentifiers(group);
  const result = await prisma.$transaction(async (tx) => {
    const maxSourceRow = group === "facilities" ? (await tx.facility.aggregate({ _max: { sourceRow: true } }))._max.sourceRow ?? 0 : 0;
    let insertedRows = 0;
    let updatedRows = 0;
    for (const [index, record] of validRecords.entries()) {
      const updating = existing.has(recordKey(group, record));
      await upsertRecord(tx, group, record, preview.fileName, maxSourceRow + index + 1, existing.get(recordKey(group, record)));
      if (updating) updatedRows += 1;
      else insertedRows += 1;
    }
    const history = await tx.importHistory.create({ data: { dataGroup: group, fileName: preview.fileName, totalRows: preview.totalRows, insertedRows, updatedRows, skippedRows: preview.invalidRows, errorRows: preview.invalidRows, status: preview.invalidRows ? "PARTIAL" : "SUCCESS" } });
    return { historyId: history.id, insertedRows, updatedRows };
  });
  return { ...result, skippedRows: preview.invalidRows, errorRows: preview.invalidRows, totalRows: preview.totalRows, issues: preview.issues };
}

export async function getImportHistory() {
  return prisma.importHistory.findMany({ orderBy: { importedAt: "desc" }, take: 50 });
}

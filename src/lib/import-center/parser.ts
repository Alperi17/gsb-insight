import { Readable } from "node:stream";

import ExcelJS from "exceljs";

import { importDefinitions } from "@/lib/import-center/definitions";
import type { ImportColumn, ImportGroupKey, ImportIssue, ImportRecord, ImportValue, ParsedImport } from "@/lib/import-center/types";

export const MAX_IMPORT_BYTES = 5 * 1024 * 1024;
export const MAX_IMPORT_ROWS = 5_000;

const blockedHeaderPatterns = [
  /^TC( KIMLIK( NO| NUMARASI)?| NO)$/,
  /^(CEP |KISI )?TELEFON( NO| NUMARASI)?$/,
  /^(AD SOYAD|KISI ADI|PERSONEL ADI|CALISAN ADI|ANTRENOR ADI|ANTRENOR ISMI)$/,
  /^(E POSTA|EMAIL|E MAIL)$/,
];

export class ImportFileError extends Error {
  constructor(message: string, public readonly status = 400) {
    super(message);
  }
}

export function normalizeImportHeader(value: string): string {
  return value
    .replace(/^\uFEFF/, "")
    .trim()
    .toLocaleUpperCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/Ğ/g, "G")
    .replace(/Ü/g, "U")
    .replace(/Ş/g, "S")
    .replace(/İ/g, "I")
    .replace(/Ö/g, "O")
    .replace(/Ç/g, "C")
    .replace(/[^A-Z0-9]+/g, " ")
    .trim();
}

function isBlockedHeader(header: string) {
  const normalized = normalizeImportHeader(header);
  return blockedHeaderPatterns.some((pattern) => pattern.test(normalized))
    || /(^| )(TCKN|TC KIMLIK)( |$)/.test(normalized)
    || /(^| )(TELEFON|GSM|CEP NO)( |$)/.test(normalized)
    || /^(ADI SOYADI|KISI ADI SOYADI)$/.test(normalized)
    || (normalized.includes("ANTRENOR") && !normalized.includes("SAYI"));
}

function cleanText(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const text = String(value).trim().replace(/\s+/g, " ");
  return text === "" || text === "-" || text === "." ? null : text;
}

function parseInteger(value: unknown): number | null {
  if (typeof value === "number") return Number.isInteger(value) && value >= 0 ? value : null;
  const text = cleanText(value);
  if (!text) return null;
  const compact = text.replace(/\s/g, "");
  const normalized = /^(?:\d{1,3}(?:[.,]\d{3})+|\d+)$/.test(compact)
    ? compact.replace(/[.,]/g, "")
    : compact;
  if (!/^\d+$/.test(normalized)) return null;
  const parsed = Number(normalized);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

function validDate(date: Date) {
  return !Number.isNaN(date.getTime());
}

function parseDate(value: unknown): Date | null {
  if (value instanceof Date) return validDate(value) ? value : null;
  if (typeof value === "number" && value > 20_000 && value < 100_000) {
    const date = new Date(Date.UTC(1899, 11, 30) + value * 86_400_000);
    return validDate(date) ? date : null;
  }
  const text = cleanText(value);
  if (!text) return null;
  let match = text.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})/);
  if (match) {
    const date = new Date(Date.UTC(Number(match[3]), Number(match[2]) - 1, Number(match[1])));
    return date.getUTCDate() === Number(match[1]) && date.getUTCMonth() === Number(match[2]) - 1 ? date : null;
  }
  match = text.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s].*)?$/);
  if (match) {
    const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
    return date.getUTCDate() === Number(match[3]) && date.getUTCMonth() === Number(match[2]) - 1 ? date : null;
  }
  return null;
}

const enumValues: Record<Exclude<ImportColumn["type"], "text" | "integer" | "date">, Record<string, string>> = {
  gender: { KIZ: "KIZ", ERKEK: "ERKEK", KARMA: "KARMA" },
  eventStatus: { PLANLANDI: "PLANLANDI", "DEVAM EDIYOR": "DEVAM_EDIYOR", TAMAMLANDI: "TAMAMLANDI", IPTAL: "IPTAL" },
  ticketStatus: { ACIK: "ACIK", ISLEMDE: "ISLEMDE", COZULDU: "COZULDU", KAPANDI: "KAPANDI" },
  ticketPriority: { DUSUK: "DUSUK", NORMAL: "NORMAL", YUKSEK: "YUKSEK", KRITIK: "KRITIK" },
};

function parseValue(value: unknown, column: ImportColumn): ImportValue {
  if (column.type === "text") return cleanText(value);
  if (column.type === "integer") return parseInteger(value);
  if (column.type === "date") return parseDate(value);
  const text = cleanText(value);
  return text ? enumValues[column.type][normalizeImportHeader(text)] ?? null : null;
}

function rawCellValue(cell: ExcelJS.Cell) {
  if (cell.value instanceof Date || typeof cell.value === "number") return cell.value;
  return cell.text;
}

async function loadWorksheet(file: File) {
  const extension = file.name.toLocaleLowerCase("tr-TR").split(".").at(-1);
  if (!extension || !["xlsx", "csv"].includes(extension)) throw new ImportFileError("Yalnızca XLSX ve CSV dosyaları desteklenir.", 415);
  if (file.size === 0) throw new ImportFileError("Dosya boş.");
  if (file.size > MAX_IMPORT_BYTES) throw new ImportFileError("Dosya boyutu 5 MB sınırını aşıyor.", 413);

  const workbook = new ExcelJS.Workbook();
  const buffer = Buffer.from(await file.arrayBuffer());
  if (extension === "xlsx") {
    await workbook.xlsx.read(Readable.from(buffer));
    return workbook.worksheets[0];
  }
  const firstLine = buffer.toString("utf8", 0, Math.min(buffer.length, 4_096)).split(/\r?\n/, 1)[0] ?? "";
  const delimiter = firstLine.split(";").length > firstLine.split(",").length ? ";" : ",";
  return workbook.csv.read(Readable.from(buffer), { map: (value) => value, parserOptions: { delimiter, quote: '"', escape: '"', trim: true } });
}

export async function parseImportFile(file: File, group: ImportGroupKey): Promise<ParsedImport> {
  const definition = importDefinitions[group];
  const worksheet = await loadWorksheet(file);
  if (!worksheet || worksheet.rowCount < 1) throw new ImportFileError("Dosyada okunabilir çalışma sayfası bulunamadı.");

  const headerRow = worksheet.getRow(1);
  const headers: string[] = [];
  const headerIndexes = new Map<string, number>();
  headerRow.eachCell({ includeEmpty: false }, (cell, index) => {
    const header = cleanText(cell.text);
    if (header) {
      headers.push(header);
      headerIndexes.set(normalizeImportHeader(header), index);
    }
  });
  if (!headers.length) throw new ImportFileError("Dosyada kolon başlığı bulunamadı.");

  const aliasToColumn = new Map<string, ImportColumn>();
  for (const field of definition.columns) for (const alias of field.aliases) aliasToColumn.set(normalizeImportHeader(alias), field);
  const mappedIndexes = new Map<string, number>();
  for (const [header, index] of headerIndexes) {
    const mapped = aliasToColumn.get(header);
    if (mapped && !mappedIndexes.has(mapped.key)) mappedIndexes.set(mapped.key, index);
  }

  const missingColumns = definition.columns.filter((item) => item.required && !mappedIndexes.has(item.key)).map((item) => item.label);
  const extraColumns = headers.filter((header) => !aliasToColumn.has(normalizeImportHeader(header)));
  const blockedColumns = headers.filter(isBlockedHeader);
  const records: ImportRecord[] = [];
  const issues: ImportIssue[] = [];
  const lastRow = Math.min(worksheet.rowCount, MAX_IMPORT_ROWS + 1);

  for (let rowNumber = 2; rowNumber <= lastRow; rowNumber += 1) {
    const row = worksheet.getRow(rowNumber);
    const hasValue = definition.columns.some((item) => {
      const index = mappedIndexes.get(item.key);
      return index ? cleanText(row.getCell(index).text) !== null : false;
    });
    if (!hasValue) continue;

    const record: ImportRecord = {};
    record._rowNumber = rowNumber;
    for (const field of definition.columns) {
      const index = mappedIndexes.get(field.key);
      const raw = index ? rawCellValue(row.getCell(index)) : null;
      const parsed = parseValue(raw, field);
      record[field.key] = parsed;
      if (field.required && parsed === null) issues.push({ row: rowNumber, column: field.label, reason: cleanText(raw) === null ? "Zorunlu alan boş." : "Geçersiz veri tipi veya değer." });
      if (!field.required && cleanText(raw) !== null && parsed === null) issues.push({ row: rowNumber, column: field.label, reason: "İsteğe bağlı değer çözümlenemedi ve boş bırakılacak.", severity: "warning" });
    }
    records.push(record);
  }

  if (worksheet.rowCount > MAX_IMPORT_ROWS + 1) throw new ImportFileError("Dosya en fazla 5.000 veri satırı içerebilir.", 413);
  return { fileName: file.name.replace(/[\\/:*?"<>|]/g, "_").slice(0, 180), headers, records, issues, missingColumns, extraColumns, blockedColumns, totalRows: records.length };
}

import path from "node:path";

import ExcelJS from "exceljs";
import type { FacilityCreateManyInput } from "@/generated/prisma/models";
import type { PrismaClient } from "@/generated/prisma/client";

const FACILITY_SOURCE = "Tesisler.xlsx, Sayfa1";
const DEFAULT_WORKBOOK_PATH = path.join(process.cwd(), "data", "raw", "Tesisler.xlsx");

const REQUIRED_HEADERS = [
  "SIRA NO",
  "İLÇE",
  "TESİS ADI",
  "ADRES",
  "ADA NO",
  "PARSEL NO",
  "TESİS TÜRÜ",
  "YAPIM YILI",
  "RAYİÇ BEDEL",
  "MÜLKİYET",
  "MAL SAHİBİ",
  "TAHSİSİN BAŞLAMA TARİHİ",
  "TAHSİS SÜRESİ",
  "TAHSİSİN BİTİM TARİHİ",
  "KULLANAN KURUM",
] as const;

function normalizeHeader(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLocaleUpperCase("tr-TR");
}

function cleanText(value: string): string | null {
  const normalized = value.trim().replace(/\s+/g, " ");
  return normalized === "" || normalized === "." || normalized === "-"
    ? null
    : normalized;
}

function parseInteger(value: string | null): number | null {
  if (value === null) {
    return null;
  }

  const match = value.match(/\d{1,4}/);
  return match ? Number.parseInt(match[0], 10) : null;
}

function parseDate(cell: ExcelJS.Cell): Date | null {
  if (cell.value instanceof Date) {
    return cell.value;
  }

  const text = cleanText(cell.text);
  if (text === null) {
    return null;
  }

  const match = text.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
  if (!match) {
    return null;
  }

  const [, day, month, year] = match;
  return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
}

export async function readFacilityWorkbook(
  workbookPath = DEFAULT_WORKBOOK_PATH,
): Promise<FacilityCreateManyInput[]> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(workbookPath);

  const worksheet = workbook.getWorksheet("Sayfa1") ?? workbook.worksheets[0];
  if (!worksheet) {
    throw new Error("Tesis çalışma sayfası bulunamadı.");
  }

  const headerColumns = new Map<string, number>();
  worksheet.getRow(1).eachCell((cell, columnNumber) => {
    headerColumns.set(normalizeHeader(cell.text), columnNumber);
  });

  for (const header of REQUIRED_HEADERS) {
    if (!headerColumns.has(header)) {
      throw new Error(`Eksik Excel sütunu: ${header}`);
    }
  }

  const column = (header: (typeof REQUIRED_HEADERS)[number]) =>
    headerColumns.get(header) as number;

  const facilities: FacilityCreateManyInput[] = [];

  for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber += 1) {
    const row = worksheet.getRow(rowNumber);
    const name = cleanText(row.getCell(column("TESİS ADI")).text);

    if (name === null) {
      continue;
    }

    const sequenceNumber = parseInteger(
      cleanText(row.getCell(column("SIRA NO")).text),
    );
    const district = cleanText(row.getCell(column("İLÇE")).text);
    const address = cleanText(row.getCell(column("ADRES")).text);
    const facilityType = cleanText(row.getCell(column("TESİS TÜRÜ")).text);

    if (sequenceNumber === null || district === null || facilityType === null) {
      throw new Error(`Excel satırı ${rowNumber} zorunlu alanları içermiyor.`);
    }

    facilities.push({
      sourceRow: rowNumber,
      sequenceNumber,
      district,
      name,
      address,
      blockNumber: cleanText(row.getCell(column("ADA NO")).text),
      parcelNumber: cleanText(row.getCell(column("PARSEL NO")).text),
      facilityType,
      constructionYear: parseInteger(
        cleanText(row.getCell(column("YAPIM YILI")).text),
      ),
      appraisedValue: cleanText(row.getCell(column("RAYİÇ BEDEL")).text),
      ownership: cleanText(row.getCell(column("MÜLKİYET")).text),
      owner: cleanText(row.getCell(column("MAL SAHİBİ")).text),
      allocationStartDate: parseDate(
        row.getCell(column("TAHSİSİN BAŞLAMA TARİHİ")),
      ),
      allocationDuration: cleanText(
        row.getCell(column("TAHSİS SÜRESİ")).text,
      ),
      allocationEndDate: parseDate(
        row.getCell(column("TAHSİSİN BİTİM TARİHİ")),
      ),
      operatingInstitution: cleanText(
        row.getCell(column("KULLANAN KURUM")).text,
      ),
      isSynthetic: false,
      source: FACILITY_SOURCE,
    });
  }

  if (facilities.length !== 80) {
    throw new Error(`Beklenen 80 tesis yerine ${facilities.length} tesis okundu.`);
  }

  const sequences = facilities.map((facility) => facility.sequenceNumber).sort((a, b) => a - b);
  if (sequences[0] !== 1 || sequences.at(-1) !== 80 || new Set(sequences).size !== 80) {
    throw new Error("Tesis sıra numaraları 1-80 aralığında benzersiz değil.");
  }

  return facilities;
}

export async function importFacilities(prisma: PrismaClient): Promise<number> {
  const facilities = await readFacilityWorkbook();

  await prisma.facility.deleteMany();
  const result = await prisma.facility.createMany({ data: facilities });
  return result.count;
}

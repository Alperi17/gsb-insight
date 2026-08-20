import ExcelJS from "exceljs";
import { readFile } from "node:fs/promises";
import path from "node:path";

import { prisma } from "@/lib/prisma";

type Check = { name: string; passed: boolean; detail: string };
type Preview = { totalRows: number; validRows: number; invalidRows: number; insertRows: number; updateRows: number; missingColumns: string[]; blockedColumns: string[]; issues: unknown[]; previewRows: Array<Record<string, unknown>> };
type ImportResult = { insertedRows: number; updatedRows: number; skippedRows: number; errorRows: number; historyId: number };

const baseUrl = process.env.IMPORT_TEST_BASE_URL ?? "http://localhost:3000";
const testFileName = "__faz6_import_test__.csv";
const checks: Check[] = [];
let authCookie = "";

function check(name: string, condition: boolean, detail: string) {
  checks.push({ name, passed: condition, detail });
}

function csvFile(content: string, name = testFileName) {
  return new File([Buffer.from("\uFEFF" + content, "utf8")], name, { type: "text/csv" });
}

async function xlsxFile(rows: unknown[][], name: string) {
  const workbook = new ExcelJS.Workbook();
  workbook.addWorksheet("Veri").addRows(rows);
  const buffer = Buffer.from(await workbook.xlsx.writeBuffer());
  return new File([buffer], name, { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

async function post<T>(path: string, file: File, group: string, execute = false) {
  const form = new FormData();
  form.set("file", file);
  form.set("group", group);
  if (execute) {
    form.set("confirmed", "true");
    form.set("dataSource", "real");
  }
  const response = await fetch(baseUrl + path, { method: "POST", body: form, headers: { Cookie: authCookie } });
  const body = await response.json();
  return { response, data: body.data as T | undefined, error: body.error?.message as string | undefined };
}

async function counts() {
  const [facilities, dormitories, capacity, events, youth, sports, personnel, tickets] = await Promise.all([
    prisma.facility.count(), prisma.dormitory.count(), prisma.dormitory.aggregate({ _sum: { capacity: true } }), prisma.event.count(), prisma.youthCenter.count(), prisma.sportBranchMetric.count(), prisma.personnelStat.count(), prisma.supportTicket.count(),
  ]);
  return { facilities, dormitories, capacity: capacity._sum.capacity ?? 0, events, youth, sports, personnel, tickets, total: facilities + dormitories + events + youth + sports + personnel + tickets };
}

const facilityHeader = "SIRA NO,İLÇE,TESİS ADI,TESİS TÜRÜ";
const facilityRow = "999,Çan,Geçici Faz 6 Test Tesisi,Spor Salonu";

try {
  const loginResponse = await fetch(baseUrl + "/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "manager@gsbinsight.local", password: process.env.DEMO_MANAGER_PASSWORD }) });
  authCookie = loginResponse.headers.get("set-cookie")?.split(";", 1)[0] ?? "";
  if (!loginResponse.ok || !authCookie) throw new Error("Import testi için DATA_MANAGER oturumu açılamadı.");
  const before = await counts();

  const validCsv = await post<Preview>("/api/import/preview", csvFile(facilityHeader + "\n" + facilityRow), "facilities");
  check("Geçerli CSV", validCsv.response.ok && validCsv.data?.validRows === 1 && validCsv.data.insertRows === 1, "CSV satırı yeni ve geçerli");

  const validXlsx = await post<Preview>("/api/import/preview", await xlsxFile([["Yurt Adı", "İlçe", "Cinsiyet", "Toplam Kapasite"], ["Çanakkale Kız Öğrenci Yurdu", "Merkez", "Kız", 1054]], "__faz6_yurt_test__.xlsx"), "dormitories");
  check("Geçerli Excel ve Türkçe karakter", validXlsx.response.ok && validXlsx.data?.validRows === 1 && validXlsx.data.updateRows === 1 && validXlsx.data.previewRows[0]?.["YURT ADI"] === "Çanakkale Kız Öğrenci Yurdu", "XLSX mevcut yurtla eşleşti");

  const originalWorkbook = new File([await readFile(path.join(process.cwd(), "data", "raw", "Tesisler.xlsx"))], "Tesisler.xlsx", { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  const originalPreview = await post<Preview>("/api/import/preview", originalWorkbook, "facilities");
  check("Mevcut tesis Excel formatı", originalPreview.response.ok && originalPreview.data?.validRows === 80 && originalPreview.data.updateRows === 80, "80 tesis güvenli güncelleme olarak eşleşti");

  const missing = await post<Preview>("/api/import/preview", csvFile("SIRA NO,İLÇE,TESİS ADI\n999,Çan,Eksik Kolon"), "facilities");
  check("Eksik kolon", missing.response.ok && missing.data?.missingColumns.includes("TESİS TÜRÜ") === true && missing.data.validRows === 0, "Eksik zorunlu kolon raporlandı");

  const wrongType = await post<Preview>("/api/import/preview", csvFile(facilityHeader + "\nABC,Çan,Hatalı Sayı,Spor Salonu"), "facilities");
  check("Yanlış veri tipi", wrongType.response.ok && wrongType.data?.invalidRows === 1, "Geçersiz sayı satırı reddedildi");

  const empty = await post<Preview>("/api/import/preview", new File([], "__empty__.csv", { type: "text/csv" }), "facilities");
  check("Boş dosya", empty.response.status === 400, empty.error ?? "400");

  const duplicate = await post<Preview>("/api/import/preview", csvFile(facilityHeader + "\n" + facilityRow + "\n" + facilityRow), "facilities");
  check("Duplicate kayıt", duplicate.response.ok && duplicate.data?.validRows === 1 && duplicate.data.invalidRows === 1, "İkinci yinelenen anahtar hatalı");

  const pii = await post<Preview>("/api/import/preview", csvFile(facilityHeader + ",TELEFON\n" + facilityRow + ",05550000000"), "facilities");
  check("Kişisel veri kolonu", pii.response.ok && pii.data?.blockedColumns.includes("TELEFON") === true && pii.data.validRows === 0, "Telefon kolonu engellendi");

  const mixed = await post<Preview>("/api/import/preview", csvFile(facilityHeader + "\n" + facilityRow + "\nABC,Merkez,Hatalı Satır,Stadyum"), "facilities");
  check("Hatalı satır izolasyonu", mixed.response.ok && mixed.data?.validRows === 1 && mixed.data.invalidRows === 1, "Geçerli ve hatalı satırlar ayrıldı");

  const eventCsv = "KOD;ETKİNLİK ADI;İLÇE;KATEGORİ;BAŞLANGIÇ TARİHİ;DURUM;KONTENJAN;KATILIMCI\nFAZ6-T;Çanakkale Gençlik Buluşması;Çan;Kültür;20.08.2026;Planlandı;1.000;750";
  const dateNumber = await post<Preview>("/api/import/preview", csvFile(eventCsv, "__faz6_event_test__.csv"), "events");
  check("Tarih, sayı ve noktalı virgül dönüşümü", dateNumber.response.ok && dateNumber.data?.validRows === 1 && dateNumber.data.previewRows[0]?.["KONTENJAN"] === 1000, "Türkçe tarih ve binlik sayı çözümlendi");

  const additionalGroups = await Promise.all([
    post<Preview>("/api/import/preview", csvFile("KOD,MERKEZ ADI,İLÇE,AKTİF ÜYE,FAALİYET ODASI,KAPASİTE,FAALİYET SAYISI,TOPLAM KATILIMCI\nGM-TEST,Çan Test Gençlik Merkezi,Çan,120,4,300,12,450", "__youth__.csv"), "youthCenters"),
    post<Preview>("/api/import/preview", csvFile("BRANŞ,ANTRENÖR SAYISI\nTest Branşı,2", "__branch__.csv"), "sportBranches"),
    post<Preview>("/api/import/preview", csvFile("BİRİM,İLÇE,UNVAN,PERSONEL SAYISI,TARİH\nTest Birimi,Çan,Memur,4,20.08.2026", "__personnel__.csv"), "personnel"),
    post<Preview>("/api/import/preview", csvFile("KOD,BİRİM,KATEGORİ,ÖNCELİK,DURUM,OLUŞTURULMA TARİHİ,TAMAMLANMA TARİHİ\nBT-TEST,Test Birimi,Donanım,Yüksek,Çözüldü,19.08.2026,20.08.2026", "__support__.csv"), "supportTickets"),
  ]);
  check("Yedi veri grubu desteği", additionalGroups.every((item) => item.response.ok && item.data?.validRows === 1), "Gençlik, branş, personel ve destek şemaları doğrulandı");

  const noConfirmation = await post<ImportResult>("/api/import/execute", csvFile(facilityHeader + "\n" + facilityRow), "facilities");
  check("Açık onay zorunluluğu", noConfirmation.response.status === 422, noConfirmation.error ?? "422");

  const firstImport = await post<ImportResult>("/api/import/execute", csvFile(facilityHeader + "\n" + facilityRow), "facilities", true);
  const importedFacility = await prisma.facility.findUnique({ where: { sequenceNumber: 999 } });
  check("Gerçek veri importu", firstImport.response.ok && firstImport.data?.insertedRows === 1 && importedFacility?.isSynthetic === false, "Yeni kayıt real olarak eklendi");

  const repeatImport = await post<ImportResult>("/api/import/execute", csvFile(facilityHeader + "\n" + facilityRow), "facilities", true);
  check("Tekrar import ve upsert", repeatImport.response.ok && repeatImport.data?.updatedRows === 1 && await prisma.facility.count({ where: { sequenceNumber: 999 } }) === 1, "Duplicate oluşmadan güncellendi");

  const historyResponse = await fetch(baseUrl + "/api/import/history", { cache: "no-store", headers: { Cookie: authCookie } });
  const historyBody = await historyResponse.json();
  check("Import geçmişi", historyResponse.ok && historyBody.data.some((item: { fileName: string }) => item.fileName === testFileName), "Test importları geçmişte bulundu");

  const syntheticStillSynthetic = await Promise.all([
    prisma.event.count({ where: { isSynthetic: true } }), prisma.youthCenter.count({ where: { isSynthetic: true } }), prisma.personnelStat.count({ where: { isSynthetic: true } }), prisma.supportTicket.count({ where: { isSynthetic: true } }),
  ]);
  check("Sentetik/gerçek ayrımı", syntheticStillSynthetic.join(",") === "24,12,7,32", syntheticStillSynthetic.join(","));

  const schema = await readFile(path.join(process.cwd(), "prisma", "schema.prisma"), "utf8");
  check("Hesaplanan alanlar DB dışında", !/emptyCapacity|occupancyRate|participationRate|resolutionHours/.test(schema), "Hesaplanan metrik alanları Prisma şemasında yok");

  await prisma.facility.deleteMany({ where: { sequenceNumber: 999 } });
  await prisma.importHistory.deleteMany({ where: { fileName: testFileName } });
  const after = await counts();
  check("Ana veri regresyonu", after.facilities === 80 && after.dormitories === 11 && after.capacity === 14_174 && after.total === 187, JSON.stringify(after));
  check("Test temizliği ve sayıların korunması", JSON.stringify(before) === JSON.stringify(after), "Önce/sonra ana sayımlar eşit");
} finally {
  await prisma.facility.deleteMany({ where: { sequenceNumber: 999 } }).catch(() => undefined);
  await prisma.importHistory.deleteMany({ where: { fileName: { contains: "__faz6_" } } }).catch(() => undefined);
  if (authCookie) await fetch(baseUrl + "/api/auth/logout", { method: "POST", headers: { Cookie: authCookie } }).catch(() => undefined);
  await prisma.$disconnect();
}

console.table(checks);
const failed = checks.filter((item) => !item.passed);
if (failed.length) throw new Error(failed.length + " import doğrulaması başarısız.");

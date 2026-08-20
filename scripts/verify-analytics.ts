import "dotenv/config";

import type { AnalyticsOverview, OverviewValue } from "@/lib/analytics/overview-types";
import type { DistrictAnalyticsResponse } from "@/lib/analytics/types";
import type { DashboardData, DashboardKpi } from "@/lib/dashboard/types";
import { prisma } from "@/lib/prisma";

type Check = { name: string; passed: boolean; detail: string };
type ApiBody<T> = { data: T };

const checks: Check[] = [];
const baseUrl = process.env.AUTH_TEST_BASE_URL ?? "http://localhost:3000";

function check(name: string, passed: boolean, detail: string) {
  checks.push({ name, passed, detail });
}

function cookieFrom(response: Response) {
  return response.headers.get("set-cookie")?.split(";", 1)[0] ?? "";
}

function metricValue(metrics: OverviewValue[], label: string) {
  return metrics.find((item) => item.label === label)?.value;
}

async function getJson<T>(path: string, cookie: string) {
  const response = await fetch(baseUrl + path, { headers: { Cookie: cookie }, redirect: "manual" });
  if (!response.ok) throw new Error(`${path} HTTP ${response.status}`);
  return (await response.json() as ApiBody<T>).data;
}

const password = process.env.DEMO_VIEWER_PASSWORD;
if (!password) throw new Error("DEMO_VIEWER_PASSWORD environment içinde tanımlı değil.");

const login = await fetch(baseUrl + "/api/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: "viewer@gsbinsight.local", password }),
});
if (!login.ok) throw new Error(`Analytics doğrulama girişi başarısız: HTTP ${login.status}`);
const cookie = cookieFrom(login);

try {
  const [dashboard, overview, dbCounts] = await Promise.all([
    getJson<DashboardData>("/api/dashboard", cookie),
    getJson<AnalyticsOverview>("/api/analytics/overview", cookie),
    Promise.all([
      prisma.facility.count(),
      prisma.dormitory.aggregate({ _count: { _all: true }, _sum: { capacity: true } }),
      prisma.event.aggregate({ _count: { _all: true }, _sum: { capacity: true, participantCount: true } }),
      prisma.youthCenter.count(),
      prisma.sportBranch.aggregate({ _count: { _all: true }, _sum: { coachCount: true } }),
      prisma.sportBranchMetric.aggregate({ _sum: { athleteCount: true, ageUnder18Count: true, age18To25Count: true, ageOver25Count: true } }),
      prisma.personnelStat.aggregate({ _sum: { employeeCount: true } }),
      prisma.supportTicket.count(),
    ]),
  ]);

  const [facilityCount, dormitorySummary, eventSummary, youthCount, branchSummary, athleteSummary, personnelSummary, ticketCount] = dbCounts;
  const kpis = new Map<string, DashboardKpi>(dashboard.kpis.map((item) => [item.id, item]));
  check("Dashboard KPI değerleri", kpis.get("facilities")?.value === facilityCount && kpis.get("dormitories")?.value === dormitorySummary._count._all && kpis.get("events")?.value === eventSummary._count._all && kpis.get("youthCenters")?.value === youthCount && kpis.get("personnel")?.value === personnelSummary._sum.employeeCount, `${dashboard.kpis.length} KPI, DB toplamlarıyla eşleşti`);

  const facilityMetrics = overview.facilities.metrics;
  check("Tesis analizleri", metricValue(facilityMetrics, "Toplam tesis") === 80 && overview.facilities.byDistrict.reduce((sum, item) => sum + item.value, 0) === 80 && overview.facilities.byType.reduce((sum, item) => sum + item.value, 0) === 80 && overview.facilities.byOwnership.reduce((sum, item) => sum + item.value, 0) === 80, "80 gerçek tesis tüm dağılımlarda korundu");

  const dormMetrics = overview.dormitories.metrics;
  const dormCapacity = metricValue(dormMetrics, "Toplam kapasite") ?? 0;
  const dormOccupancy = metricValue(dormMetrics, "Güncel doluluk") ?? 0;
  const dormEmpty = metricValue(dormMetrics, "Boş kapasite") ?? 0;
  const dormRate = metricValue(dormMetrics, "Doluluk oranı") ?? 0;
  const expectedDormRate = Math.round(dormOccupancy / dormCapacity * 1000) / 10;
  check("Yurt hesaplamaları", dormCapacity === 14174 && dormOccupancy + dormEmpty === dormCapacity && dormRate === expectedDormRate, `${dormOccupancy} + ${dormEmpty} = ${dormCapacity}; %${dormRate}`);

  const eventMetrics = overview.events.metrics;
  const eventCapacity = metricValue(eventMetrics, "Toplam kontenjan") ?? 0;
  const eventParticipants = metricValue(eventMetrics, "Toplam katılımcı") ?? 0;
  const eventRate = metricValue(eventMetrics, "Katılım oranı") ?? 0;
  check("Etkinlik katılım oranı", metricValue(eventMetrics, "Toplam etkinlik") === 24 && overview.events.byCategory.reduce((sum, item) => sum + item.value, 0) === 24 && overview.events.participantsByCategory.reduce((sum, item) => sum + item.value, 0) === eventParticipants && eventCapacity === eventSummary._sum.capacity && eventParticipants === eventSummary._sum.participantCount && eventRate === Math.round(eventParticipants / eventCapacity * 1000) / 10, `${eventParticipants}/${eventCapacity} = %${eventRate}`);

  const sportMetrics = overview.sports.metrics;
  const athletes = metricValue(sportMetrics, "Toplam sporcu") ?? 0;
  const coaches = metricValue(sportMetrics, "Antrenör sayısı") ?? 0;
  const sportRatio = metricValue(sportMetrics, "Sporcu / antrenör") ?? 0;
  const ageTotal = overview.sports.byAgeGroup.reduce((sum, item) => sum + item.value, 0);
  check("Sporcu/antrenör oranı", metricValue(sportMetrics, "Branş sayısı") === 21 && coaches === branchSummary._sum.coachCount && athletes === athleteSummary._sum.athleteCount && ageTotal === athletes && sportRatio === Math.round(athletes / coaches * 10) / 10, `${athletes}/${coaches} = ${sportRatio}; yaş toplamı=${ageTotal}`);

  const personnelMetrics = overview.personnel.metrics;
  const personnelTotal = metricValue(personnelMetrics, "Toplam personel") ?? 0;
  check("Personel dağılımları", personnelTotal === personnelSummary._sum.employeeCount && overview.personnel.byDepartment.reduce((sum, item) => sum + item.value, 0) === personnelTotal && overview.personnel.byTitle.reduce((sum, item) => sum + item.value, 0) === personnelTotal && overview.personnel.byDistrict.reduce((sum, item) => sum + item.value, 0) === personnelTotal, `Birim, unvan ve ilçe toplamı=${personnelTotal}`);

  const supportMetrics = overview.support.metrics;
  const supportStatusTotal = ["Açık", "İşlemde", "Tamamlanan"].reduce((sum, label) => sum + (metricValue(supportMetrics, label) ?? 0), 0);
  check("BT analizleri", metricValue(supportMetrics, "Toplam talep") === 32 && ticketCount === 32 && supportStatusTotal === 32 && overview.support.byCategory.reduce((sum, item) => sum + item.value, 0) === 32 && overview.support.byPriority.reduce((sum, item) => sum + item.value, 0) === 32, `Durum/kategori/öncelik toplamı=${ticketCount}`);

  const defaults = await getJson<DistrictAnalyticsResponse>("/api/analytics/district-comparison", cookie);
  check("İlçe karşılaştırması", defaults.comparisonSections.length >= 7 && defaults.districts.length === defaults.selectedDistricts.length, `${defaults.comparisonSections.length} bölüm`);
  const available = defaults.availableDistricts as string[];
  const one = await getJson<DistrictAnalyticsResponse>(`/api/analytics/district-comparison?districts=${encodeURIComponent(available[0])}`, cookie);
  check("1 ilçe", one.selectedDistricts.length === 1 && one.selectedDistricts[0] === available[0], one.selectedDistricts.join(", "));
  const twoSelection = available.slice(0, 2);
  const two = await getJson<DistrictAnalyticsResponse>(`/api/analytics/district-comparison?districts=${twoSelection.map(encodeURIComponent).join(",")}`, cookie);
  check("2 ilçe", two.selectedDistricts.length === 2 && twoSelection.every((district) => two.selectedDistricts.includes(district)), two.selectedDistricts.join(", "));
  const fourSelection = available.slice(0, 4);
  const four = await getJson<DistrictAnalyticsResponse>(`/api/analytics/district-comparison?districts=${fourSelection.map(encodeURIComponent).join(",")}`, cookie);
  check("4 ilçe", four.selectedDistricts.length === 4 && fourSelection.every((district) => four.selectedDistricts.includes(district)), four.selectedDistricts.join(", "));
  const empty = await getJson<DistrictAnalyticsResponse>("/api/analytics/district-comparison?districts=", cookie);
  check("Boş ilçe seçimi", empty.selectedDistricts.length >= 1 && empty.selectedDistricts.length <= 3, `Güvenli varsayılan: ${empty.selectedDistricts.join(", ")}`);
  const invalid = await getJson<DistrictAnalyticsResponse>("/api/analytics/district-comparison?districts=Geçersizİlçe", cookie);
  check("Geçersiz ilçe", invalid.selectedDistricts.length >= 1 && invalid.selectedDistricts.every((district: string) => available.includes(district)), `Güvenli varsayılan: ${invalid.selectedDistricts.join(", ")}`);

  const drillDowns = [
    ...dashboard.kpis.map((item) => item.href),
    ...overview.facilities.byDistrict.map((item) => item.href),
    ...overview.dormitories.byDistrict.map((item) => item.href),
    ...overview.events.byCategory.map((item) => item.href),
  ].filter((url): url is string => typeof url === "string");
  check("Drill-down URL'leri", drillDowns.every((url) => url.startsWith("/") && !url.includes("undefined")) && drillDowns.some((url) => url.includes("district=")) && drillDowns.some((url) => url.includes("category=")), `${drillDowns.length} güvenli yerel URL`);

  const syntheticOk = overview.events.provenance === "synthetic" && overview.personnel.provenance === "synthetic" && overview.support.provenance === "synthetic" && sportMetrics.find((item) => item.label === "Toplam sporcu")?.provenance === "synthetic";
  check("Sentetik etiketler", syntheticOk && overview.support.districtBreakdownNote.includes("SENTETİK İLÇE DAĞILIMI"), "Etkinlik, personel, BT, sporcu ve BT ilçe kırılımı etiketli");
  const realOk = overview.facilities.provenance === "real" && facilityMetrics.every((item) => item.provenance === "real") && dormMetrics.find((item) => item.label === "Toplam kapasite")?.provenance === "real";
  check("Gerçek veri etiketleri", realOk, "Tesisler ve yurt kapasitesi gerçek olarak etiketli");

  const reportDistricts = four.selectedDistricts.join(",");
  const report = await fetch(baseUrl + `/api/analytics/district-report?districts=${encodeURIComponent(reportDistricts)}`, { headers: { Cookie: cookie } });
  const summaryByKey = new Map(four.summary.map((item) => [item.key, item.value]));
  check("PDF ile temel metrik eşleşmesi", report.status === 200 && report.headers.get("content-type")?.includes("application/pdf") === true && Number(report.headers.get("x-gsb-facility-count")) === summaryByKey.get("facilities") && Number(report.headers.get("x-gsb-dormitory-capacity")) === summaryByKey.get("dormCapacity") && Number(report.headers.get("x-gsb-event-participants")) === summaryByKey.get("participants") && (await report.arrayBuffer()).byteLength > 10_000, "PDF ve servis tesis/yurt/katılımcı metrikleri eşleşti");
} finally {
  await fetch(baseUrl + "/api/auth/logout", { method: "POST", headers: { Cookie: cookie } }).catch(() => undefined);
  await prisma.$disconnect();
}

console.table(checks);
const failed = checks.filter((item) => !item.passed);
if (failed.length) throw new Error(`${failed.length} analytics doğrulaması başarısız.`);

import "dotenv/config";

import { readFile } from "node:fs/promises";

import type { MapResponse } from "@/lib/map/types";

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

async function getMap(path: string, cookie: string) {
  const response = await fetch(baseUrl + path, { headers: { Cookie: cookie }, redirect: "manual" });
  if (!response.ok) throw new Error(`${path} HTTP ${response.status}`);
  return (await response.json() as ApiBody<MapResponse>).data;
}

const password = process.env.DEMO_VIEWER_PASSWORD;
if (!password) throw new Error("DEMO_VIEWER_PASSWORD environment içinde tanımlı değil.");

const unauthorized = await fetch(baseUrl + "/api/map", { redirect: "manual" });
const login = await fetch(baseUrl + "/api/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: "viewer@gsbinsight.local", password }),
});
if (!login.ok) throw new Error(`Harita doğrulama girişi başarısız: HTTP ${login.status}`);
const cookie = cookieFrom(login);

try {
  const [page, all, facilities, dormitories, youthCenters] = await Promise.all([
    fetch(baseUrl + "/harita", { headers: { Cookie: cookie }, redirect: "manual" }),
    getMap("/api/map", cookie),
    getMap("/api/map?type=facility", cookie),
    getMap("/api/map?type=dormitory", cookie),
    getMap("/api/map?type=youth-center", cookie),
  ]);

  check("Harita route'u", page.status === 200 && (await page.text()).includes("Harita"), `HTTP ${page.status}`);
  check("Harita API'si", all.items.length === 103 && all.summary.total === 103, `HTTP 200, ${all.items.length} kayıt`);
  check("Tesis marker verileri", facilities.items.length === 80 && facilities.items.every((item) => item.entityType === "facility"), `${facilities.items.length} tesis`);
  check("Yurt marker verileri", dormitories.items.length === 11 && dormitories.items.every((item) => item.entityType === "dormitory"), `${dormitories.items.length} yurt`);
  check("Gençlik merkezi marker verileri", youthCenters.items.length === 12 && youthCenters.items.every((item) => item.entityType === "youth-center"), `${youthCenters.items.length} merkez`);

  const exactLegend = all.legend.find((item) => item.accuracy === "exact");
  const approximateLegend = all.legend.find((item) => item.accuracy === "district");
  const unavailableLegend = all.legend.find((item) => item.accuracy === "unresolved");
  check("Gerçek koordinat etiketi", exactLegend?.source === "ADDRESS_GEOCODED" && exactLegend.label === "Gerçek konum", `Gerçek koordinat=${all.summary.exact}`);
  check("Yaklaşık koordinat etiketi", approximateLegend?.source === "DISTRICT_CENTER" && all.summary.approximate === 85 && all.items.filter((item) => item.locationAccuracy === "district").every((item) => item.locationLabel.includes("Yaklaşık")), `Yaklaşık koordinat=${all.summary.approximate}`);
  check("Konum bulunamadı durumu", unavailableLegend?.source === "NONE" && unavailableLegend.label === "Konum bulunamadı" && all.summary.unavailable === 0, `Konumsuz=${all.summary.unavailable}`);
  check("Doğrulanmış tesis koordinatları", facilities.summary.exact === 18 && facilities.summary.approximate === 62 && facilities.items.filter((item) => item.locationAccuracy === "exact").every((item) => item.address && item.dataSource && item.verificationMethod), `${facilities.summary.exact} exact tesis`);
  check("Yeni konum kaynakları", facilities.items.filter((item) => item.locationAccuracy === "exact" && item.locationSourceUrl).length === 12, "12 yeni exact kayıt kaynak URL'si taşıyor");
  check("Yanlış Biga eşleşmeleri reddedildi", facilities.items.filter((item) => item.district === "Biga").every((item) => item.locationAccuracy === "district"), "Biga kayıtları güvenli fallback kullanıyor");

  const merkez = await getMap("/api/map?district=Merkez", cookie);
  check("İlçe filtresi", merkez.items.length > 0 && merkez.items.every((item) => item.district === "Merkez"), `${merkez.items.length} Merkez kaydı`);
  check("Veri türü filtresi", facilities.summary.total === 80 && dormitories.summary.total === 11 && youthCenters.summary.total === 12, "80/11/12 ayrımı doğru");
  check("Marker detay navigasyonu", all.items.every((item) => item.detailHref.startsWith("/") && !item.detailHref.includes("undefined")) && facilities.items.every((item) => /^\/tesisler\/\d+$/.test(item.detailHref)) && dormitories.items.every((item) => /^\/yurtlar\/\d+$/.test(item.detailHref)), "Tüm detay URL'leri güvenli yerel route");

  const search = await fetch(baseUrl + "/api/search?q=18%20Mart", { headers: { Cookie: cookie } });
  const searchText = await search.text();
  check("Mevcut search regresyonu", search.status === 200 && searchText.includes("18 Mart"), `HTTP ${search.status}`);
  const csv = await fetch(baseUrl + "/api/facilities/export?district=Merkez", { headers: { Cookie: cookie } });
  check("Mevcut CSV regresyonu", csv.status === 200 && csv.headers.get("content-type")?.includes("text/csv") === true && (await csv.text()).split("\n").length > 2, `HTTP ${csv.status}`);
  check("Authentication regresyonu", unauthorized.status === 401 && login.status === 200, `Yetkisiz=${unauthorized.status}, giriş=${login.status}`);

  const explorerSource = await readFile("src/components/map/map-explorer.tsx", "utf8");
  check("Mobil görünüm sözleşmesi", explorerSource.includes("h-[430px]") && explorerSource.includes("sm:h-[520px]") && explorerSource.includes("xl:grid-cols"), "390/768/1440 responsive sınıfları mevcut");
  const mapSource = await readFile("src/components/map/map-canvas.tsx", "utf8");
  check("Console güvenliği", !mapSource.includes("console.") && !explorerSource.includes("console.") && mapSource.includes("ssr") === false, "Harita bileşenlerinde console çağrısı veya SSR bağımlılığı yok");
} finally {
  await fetch(baseUrl + "/api/auth/logout", { method: "POST", headers: { Cookie: cookie } }).catch(() => undefined);
}

console.table(checks);
const failed = checks.filter((item) => !item.passed);
if (failed.length) throw new Error(`${failed.length} harita doğrulaması başarısız.`);

import "dotenv/config";

import { prisma } from "@/lib/prisma";

type Check = { name: string; passed: boolean; detail: string };
const checks: Check[] = [];
const baseUrl = process.env.AUTH_TEST_BASE_URL ?? "http://localhost:3000";

function check(name: string, passed: boolean, detail: string) {
  checks.push({ name, passed, detail });
}

function cookieFrom(response: Response) {
  return response.headers.get("set-cookie")?.split(";", 1)[0] ?? "";
}

async function login(email: string, password: string, extra: Record<string, unknown> = {}) {
  const response = await fetch(baseUrl + "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, ...extra }),
    redirect: "manual",
  });
  return { response, cookie: cookieFrom(response), body: await response.json() };
}

async function get(path: string, cookie = "") {
  return fetch(baseUrl + path, { headers: cookie ? { Cookie: cookie } : {}, redirect: "manual" });
}

async function post(path: string, cookie = "", body?: BodyInit) {
  return fetch(baseUrl + path, { method: "POST", headers: cookie ? { Cookie: cookie } : {}, body, redirect: "manual" });
}

const viewerPassword = process.env.DEMO_VIEWER_PASSWORD ?? "";
const managerPassword = process.env.DEMO_MANAGER_PASSWORD ?? "";
if (!viewerPassword || !managerPassword) throw new Error("Auth test parolaları environment içinde tanımlı değil.");

let viewerCookie = "";
let managerCookie = "";
try {
  const users = await prisma.user.findMany({ orderBy: { email: "asc" } });
  check("Parolalar hashli", users.length === 2 && users.every((user) => user.passwordHash.startsWith("scrypt$") && user.passwordHash !== viewerPassword && user.passwordHash !== managerPassword), users.map((user) => user.role).join(","));

  const viewer = await login("viewer@gsbinsight.local", viewerPassword, { role: "DATA_MANAGER" });
  viewerCookie = viewer.cookie;
  check("Viewer login", viewer.response.status === 200 && Boolean(viewerCookie) && viewer.body.data?.role === "VIEWER", String(viewer.response.status));
  check("Session cookie güvenliği", /HttpOnly/i.test(viewer.response.headers.get("set-cookie") ?? "") && /SameSite=Lax/i.test(viewer.response.headers.get("set-cookie") ?? ""), viewer.response.headers.get("set-cookie")?.replace(/gsb_session=[^;]+/, "gsb_session=<redacted>") ?? "");

  const manager = await login("manager@gsbinsight.local", managerPassword);
  managerCookie = manager.cookie;
  check("Data Manager login", manager.response.status === 200 && Boolean(managerCookie) && manager.body.data?.role === "DATA_MANAGER", String(manager.response.status));

  const wrongPassword = await login("viewer@gsbinsight.local", viewerPassword + "-wrong");
  check("Yanlış şifre", wrongPassword.response.status === 401, String(wrongPassword.response.status));
  const missingUser = await login("missing@gsbinsight.local", viewerPassword);
  check("Olmayan kullanıcı", missingUser.response.status === 401, String(missingUser.response.status));
  const missingFields = await login("", "");
  check("Eksik alan", missingFields.response.status === 400, String(missingFields.response.status));

  const anonymousPage = await get("/");
  check("Anonim sayfa yönlendirmesi", [307, 308].includes(anonymousPage.status) && (anonymousPage.headers.get("location") ?? "").includes("/login"), String(anonymousPage.status));
  const anonymousApi = await get("/api/dashboard");
  check("Anonim API reddi", anonymousApi.status === 401, String(anonymousApi.status));
  const fakeCookieApi = await get("/api/dashboard", "gsb_session=fake-session-token-that-cannot-be-valid");
  check("Geçersiz session reddi", fakeCookieApi.status === 401, String(fakeCookieApi.status));

  const viewerDataPage = await get("/tesisler", viewerCookie);
  check("Viewer veri sayfası", viewerDataPage.status === 200, String(viewerDataPage.status));
  const viewerDataApi = await get("/api/facilities", viewerCookie);
  check("Viewer veri API", viewerDataApi.status === 200, String(viewerDataApi.status));
  const viewerImportPage = await get("/veri-import", viewerCookie);
  check("Viewer import sayfası", viewerImportPage.status === 403, String(viewerImportPage.status));
  const viewerImportApi = await get("/api/import/history", viewerCookie);
  check("Viewer import API", viewerImportApi.status === 403, String(viewerImportApi.status));
  check("Viewer rolü değiştirilemez", (await (await get("/api/auth/session", viewerCookie)).json()).data?.role === "VIEWER", "DB rolü VIEWER");

  check("Data Manager import sayfası", (await get("/veri-import", managerCookie)).status === 200, "200");
  check("Data Manager import API", (await get("/api/import/history", managerCookie)).status === 200, "200");
  const managerPreview = await post("/api/import/preview", managerCookie, new FormData());
  check("Data Manager preview yetkisi", managerPreview.status === 400, "Yetki geçti, dosya doğrulaması 400");

  const logout = await post("/api/auth/logout", viewerCookie);
  const logoutCookie = logout.headers.get("set-cookie") ?? "";
  check("Logout", logout.status === 200 && /Expires=Thu, 01 Jan 1970/i.test(logoutCookie), String(logout.status));
  check("Logout sonrası erişim", (await get("/api/dashboard", viewerCookie)).status === 401, "401");
} finally {
  for (const cookie of [viewerCookie, managerCookie]) {
    if (cookie) await post("/api/auth/logout", cookie).catch(() => undefined);
  }
  await prisma.$disconnect();
}

console.table(checks);
const failed = checks.filter((item) => !item.passed);
if (failed.length) throw new Error(failed.length + " authentication doğrulaması başarısız.");

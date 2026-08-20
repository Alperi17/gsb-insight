import "dotenv/config";

import Database from "better-sqlite3";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

type FacilityAddress = {
  sequenceNumber: number;
  name: string;
  district: string;
  address: string | null;
};

type NominatimResult = {
  lat: string;
  lon: string;
  display_name: string;
  name?: string;
  type?: string;
  addresstype?: string;
};

type CachedLocation = {
  latitude: number;
  longitude: number;
  displayName: string;
  geocodedAt: string;
  query: string;
  verificationSource?: string;
  sourceUrl?: string;
  verificationMethod?: string;
};

const DATABASE_PATH = path.resolve("prisma", "dev.db");
const OUTPUT_PATH = path.resolve("src", "data", "locations", "facility-geocodes.json");
const USER_AGENT = "GSB-Insight-Map-Geocoder/1.0 (one-time local cache preparation)";
const CANAKKALE_BOUNDS = { south: 39.42, north: 40.76, west: 25.55, east: 27.68 };
const requestDelayMs = 1_100;

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function inCanakkale(latitude: number, longitude: number) {
  return latitude >= CANAKKALE_BOUNDS.south && latitude <= CANAKKALE_BOUNDS.north
    && longitude >= CANAKKALE_BOUNDS.west && longitude <= CANAKKALE_BOUNDS.east;
}

function normalized(value: string) {
  return value.toLocaleLowerCase("tr-TR").replace(/[^a-z0-9çğıöşü]+/gi, " ").trim();
}

function isReliableAddressResult(facility: FacilityAddress, result: NominatimResult) {
  const latitude = Number(result.lat);
  const longitude = Number(result.lon);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || !inCanakkale(latitude, longitude)) return false;

  const display = normalized(result.display_name);
  const district = normalized(facility.district === "Merkez" ? "Çanakkale" : facility.district);
  const genericTokens = new Set(["biga", "çanakkale", "merkez", "spor", "tesisi", "salonu", "sahası"]);
  const nameTokens = normalized(facility.name).split(" ").filter((token) => token.length > 3 && !genericTokens.has(token));
  const nameMatch = nameTokens.some((token) => display.includes(token));
  const districtMatch = display.includes(district) || display.includes("çanakkale");
  const preciseType = ["building", "amenity", "leisure", "stadium", "sports_centre", "pitch"].some((value) =>
    result.addresstype === value || result.type === value,
  );
  return districtMatch && nameMatch && preciseType;
}

async function geocode(query: string) {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "3");
  url.searchParams.set("countrycodes", "tr");
  url.searchParams.set("addressdetails", "1");
  const response = await fetch(url, { headers: { "User-Agent": USER_AGENT, "Accept-Language": "tr" } });
  if (!response.ok) throw new Error(`Nominatim HTTP ${response.status}`);
  return await response.json() as NominatimResult[];
}

const database = new Database(DATABASE_PATH, { readonly: true });
const facilities = database.prepare(`
  SELECT sequenceNumber, name, district, address
  FROM Facility
  ORDER BY sequenceNumber
`).all() as FacilityAddress[];
database.close();

let cache: Record<string, CachedLocation | null> = {};
try {
  cache = JSON.parse(await readFile(OUTPUT_PATH, "utf8")) as Record<string, CachedLocation | null>;
} catch {
  // The first controlled run starts without a cache file.
}
const attemptedAddresses = new Map<string, CachedLocation | null>();
let requestCount = 0;

for (const facility of facilities) {
  const key = String(facility.sequenceNumber);
  if (!facility.address?.trim() || !(key in cache)) continue;
  attemptedAddresses.set(`${normalized(facility.address)}|${normalized(facility.district)}`, cache[key]);
}

for (const facility of facilities) {
  const sequenceKey = String(facility.sequenceNumber);
  if (sequenceKey in cache) continue;
  if (!facility.address?.trim()) {
    cache[sequenceKey] = null;
    continue;
  }
  const addressKey = `${normalized(facility.address)}|${normalized(facility.district)}`;
  if (attemptedAddresses.has(addressKey)) {
    const cached = attemptedAddresses.get(addressKey);
    cache[sequenceKey] = cached ?? null;
    continue;
  }

  const district = facility.district === "Merkez" ? "Çanakkale Merkez" : facility.district;
  const query = `${facility.name}, ${facility.address}, ${district}, Çanakkale, Türkiye`;
  let accepted: CachedLocation | null = null;

  if (requestCount > 0) await wait(requestDelayMs);
  const results = await geocode(query);
  requestCount += 1;
  const result = results.find((candidate) => isReliableAddressResult(facility, candidate));
  if (result) {
    accepted = {
      latitude: Number(result.lat),
      longitude: Number(result.lon),
      displayName: result.display_name,
      geocodedAt: new Date().toISOString(),
      query,
      verificationSource: "Nominatim / OpenStreetMap",
    };
  }

  attemptedAddresses.set(addressKey, accepted);
  cache[sequenceKey] = accepted;
  console.log(`${facility.sequenceNumber.toString().padStart(2, "0")} ${accepted ? "ADDRESS_GEOCODED" : "DISTRICT_CENTER"} ${facility.name}`);
}

await mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
await writeFile(OUTPUT_PATH, `${JSON.stringify(cache, null, 2)}\n`, "utf8");
const exactCount = Object.values(cache).filter(Boolean).length;
console.log(`\n${exactCount} adres koordinatı ve ${facilities.length - exactCount} başarısız sonuç cache'lendi; ${requestCount} Nominatim isteği yapıldı.`);

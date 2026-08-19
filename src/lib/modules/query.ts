export type SearchParamRecord = Record<string, string | string[] | undefined>;

export function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export function positiveInteger(value: string | undefined, fallback: number) {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function boundedPage(value: string | undefined) {
  return positiveInteger(value, 1);
}

export function queryString(params: SearchParamRecord, overrides: Record<string, string | number | undefined> = {}) {
  const query = new URLSearchParams();

  for (const [key, rawValue] of Object.entries(params)) {
    const value = firstParam(rawValue);
    if (value) query.set(key, value);
  }
  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined || value === "") query.delete(key);
    else query.set(key, String(value));
  }

  return query.toString();
}

export function createReturnPath(basePath: string, params: SearchParamRecord) {
  const query = queryString(params);
  return query ? `${basePath}?${query}` : basePath;
}

export function safeReturnPath(value: string | string[] | undefined, basePath: string) {
  const candidate = firstParam(value);
  return candidate === basePath || candidate.startsWith(`${basePath}?`) ? candidate : basePath;
}

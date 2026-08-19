import { NextResponse } from "next/server";

export function apiSuccess<T>(data: T, generatedAt = new Date().toISOString()) {
  return NextResponse.json(
    { data, meta: { generatedAt } },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export function apiFailure(error: unknown) {
  console.error("Dashboard API error", error);
  return NextResponse.json(
    { error: { code: "DASHBOARD_DATA_ERROR", message: "Dashboard verileri alınamadı." } },
    { status: 500, headers: { "Cache-Control": "no-store" } },
  );
}

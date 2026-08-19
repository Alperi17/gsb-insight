import { NextRequest } from "next/server";
import { apiFailure, apiSuccess } from "@/lib/api/response";
import { getFacilities, parseFacilityQuery } from "@/lib/facilities/service";

export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  try { return apiSuccess(await getFacilities(parseFacilityQuery(Object.fromEntries(request.nextUrl.searchParams)))); }
  catch (error) { return apiFailure(error); }
}

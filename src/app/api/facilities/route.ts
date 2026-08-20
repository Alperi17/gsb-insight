import { NextRequest } from "next/server";
import { apiFailure, apiSuccess } from "@/lib/api/response";
import { getFacilities, parseFacilityQuery } from "@/lib/facilities/service";
import { withApiAuth } from "@/lib/auth/api";

export const dynamic = "force-dynamic";
async function handler(request: NextRequest) {
  try { return apiSuccess(await getFacilities(parseFacilityQuery(Object.fromEntries(request.nextUrl.searchParams)))); }
  catch (error) { return apiFailure(error); }
}
export const GET = withApiAuth(handler);

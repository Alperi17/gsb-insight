import { NextRequest } from "next/server";
import { apiFailure, apiSuccess } from "@/lib/api/response";
import { getDormitories, parseDormitoryQuery } from "@/lib/dormitories/service";

export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  try { return apiSuccess(await getDormitories(parseDormitoryQuery(Object.fromEntries(request.nextUrl.searchParams)))); }
  catch (error) { return apiFailure(error); }
}

import type { NextRequest } from "next/server";

import { getDistrictAnalytics } from "@/lib/analytics/service";
import { apiFailure, apiSuccess } from "@/lib/api/response";

export async function GET(request: NextRequest) {
  try {
    const analytics = await getDistrictAnalytics(request.nextUrl.searchParams.get("districts") ?? undefined);
    return apiSuccess(analytics, analytics.generatedAt);
  } catch (error) {
    return apiFailure(error);
  }
}

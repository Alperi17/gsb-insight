import { getAnalyticsOverview } from "@/lib/analytics/overview-service";
import { apiFailure, apiSuccess } from "@/lib/api/response";
import { withApiAuth } from "@/lib/auth/api";

export const dynamic = "force-dynamic";

async function handler() {
  try {
    const overview = await getAnalyticsOverview();
    return apiSuccess(overview, overview.generatedAt);
  } catch (error) {
    return apiFailure(error);
  }
}

export const GET = withApiAuth(handler);

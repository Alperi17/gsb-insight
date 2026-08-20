import { apiFailure, apiSuccess } from "@/lib/api/response";
import { getDashboardCharts } from "@/lib/dashboard/service";
import { withApiAuth } from "@/lib/auth/api";

export const dynamic = "force-dynamic";

async function handler() {
  try {
    return apiSuccess(await getDashboardCharts());
  } catch (error) {
    return apiFailure(error);
  }
}

export const GET = withApiAuth(handler);

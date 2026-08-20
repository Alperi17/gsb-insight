import { apiFailure, apiSuccess } from "@/lib/api/response";
import { getDashboardData } from "@/lib/dashboard/service";
import { withApiAuth } from "@/lib/auth/api";

export const dynamic = "force-dynamic";

async function handler() {
  try {
    const dashboard = await getDashboardData();
    return apiSuccess(dashboard, dashboard.generatedAt);
  } catch (error) {
    return apiFailure(error);
  }
}

export const GET = withApiAuth(handler);

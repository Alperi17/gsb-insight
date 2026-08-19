import { apiFailure, apiSuccess } from "@/lib/api/response";
import { getDashboardData } from "@/lib/dashboard/service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const dashboard = await getDashboardData();
    return apiSuccess(dashboard, dashboard.generatedAt);
  } catch (error) {
    return apiFailure(error);
  }
}

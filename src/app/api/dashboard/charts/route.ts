import { apiFailure, apiSuccess } from "@/lib/api/response";
import { getDashboardCharts } from "@/lib/dashboard/service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return apiSuccess(await getDashboardCharts());
  } catch (error) {
    return apiFailure(error);
  }
}

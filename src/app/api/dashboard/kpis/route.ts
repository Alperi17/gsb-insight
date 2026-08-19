import { apiFailure, apiSuccess } from "@/lib/api/response";
import { getDashboardKpis } from "@/lib/dashboard/service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return apiSuccess(await getDashboardKpis());
  } catch (error) {
    return apiFailure(error);
  }
}

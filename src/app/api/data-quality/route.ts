import { apiFailure, apiSuccess } from "@/lib/api/response";
import { getDataQuality } from "@/lib/data-quality/service";

export async function GET() {
  try {
    const quality = await getDataQuality();
    return apiSuccess(quality, quality.generatedAt);
  } catch (error) {
    return apiFailure(error);
  }
}

import { apiFailure, apiSuccess } from "@/lib/api/response";
import { getDataQuality } from "@/lib/data-quality/service";
import { withApiAuth } from "@/lib/auth/api";

async function handler() {
  try {
    const quality = await getDataQuality();
    return apiSuccess(quality, quality.generatedAt);
  } catch (error) {
    return apiFailure(error);
  }
}

export const GET = withApiAuth(handler);

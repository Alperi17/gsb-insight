import { apiSuccess } from "@/lib/api/response";
import { importApiError } from "@/lib/import-center/api";
import { getImportHistory } from "@/lib/import-center/service";
import { withApiAuth } from "@/lib/auth/api";

export const dynamic = "force-dynamic";

async function handler() {
  try {
    return apiSuccess(await getImportHistory());
  } catch (error) {
    return importApiError(error);
  }
}

export const GET = withApiAuth(handler, "DATA_MANAGER");

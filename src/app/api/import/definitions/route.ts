import { apiSuccess } from "@/lib/api/response";
import { getImportDefinitions } from "@/lib/import-center/service";
import { withApiAuth } from "@/lib/auth/api";

export const dynamic = "force-dynamic";

async function handler() {
  return apiSuccess(getImportDefinitions());
}

export const GET = withApiAuth(handler, "DATA_MANAGER");

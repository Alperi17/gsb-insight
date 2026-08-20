import { apiSuccess } from "@/lib/api/response";
import { getImportDefinitions } from "@/lib/import-center/service";

export const dynamic = "force-dynamic";

export async function GET() {
  return apiSuccess(getImportDefinitions());
}

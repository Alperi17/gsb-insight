import { apiSuccess } from "@/lib/api/response";
import { importApiError } from "@/lib/import-center/api";
import { getImportHistory } from "@/lib/import-center/service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return apiSuccess(await getImportHistory());
  } catch (error) {
    return importApiError(error);
  }
}

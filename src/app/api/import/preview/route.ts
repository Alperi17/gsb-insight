import { apiSuccess } from "@/lib/api/response";
import { importApiError, readImportForm } from "@/lib/import-center/api";
import { previewImport } from "@/lib/import-center/service";
import { withApiAuth } from "@/lib/auth/api";

export const dynamic = "force-dynamic";

async function handler(request: Request) {
  try {
    const { file, group } = readImportForm(await request.formData());
    return apiSuccess(await previewImport(file, group));
  } catch (error) {
    return importApiError(error);
  }
}

export const POST = withApiAuth(handler, "DATA_MANAGER");

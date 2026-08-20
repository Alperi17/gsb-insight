import { apiSuccess } from "@/lib/api/response";
import { importApiError, readImportForm } from "@/lib/import-center/api";
import { previewImport } from "@/lib/import-center/service";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const { file, group } = readImportForm(await request.formData());
    return apiSuccess(await previewImport(file, group));
  } catch (error) {
    return importApiError(error);
  }
}

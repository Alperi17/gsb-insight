import { apiSuccess } from "@/lib/api/response";
import { ImportFileError } from "@/lib/import-center/parser";
import { importApiError, readImportForm } from "@/lib/import-center/api";
import { executeImport } from "@/lib/import-center/service";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    if (formData.get("confirmed") !== "true" || formData.get("dataSource") !== "real") {
      throw new ImportFileError("Veri kaynağı ve son import onayı açıkça verilmelidir.", 422);
    }
    const { file, group } = readImportForm(formData);
    return apiSuccess(await executeImport(file, group));
  } catch (error) {
    return importApiError(error);
  }
}

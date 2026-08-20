import { NextResponse } from "next/server";
import { z } from "zod";

import { ImportFileError } from "@/lib/import-center/parser";
import { importGroupKeys, type ImportGroupKey } from "@/lib/import-center/types";

const groupSchema = z.enum(importGroupKeys);

export function readImportForm(formData: FormData): { file: File; group: ImportGroupKey } {
  const file = formData.get("file");
  const parsedGroup = groupSchema.safeParse(formData.get("group"));
  if (!(file instanceof File)) throw new ImportFileError("Bir dosya seçmelisiniz.");
  if (!parsedGroup.success) throw new ImportFileError("Geçerli bir veri grubu seçmelisiniz.");
  return { file, group: parsedGroup.data };
}

export function importApiError(error: unknown) {
  const status = error instanceof ImportFileError ? error.status : 500;
  const message = error instanceof ImportFileError ? error.message : "Import işlemi sırasında beklenmeyen bir hata oluştu.";
  if (status === 500) console.error("Import API error", error);
  return NextResponse.json({ error: { code: status === 500 ? "IMPORT_ERROR" : "IMPORT_VALIDATION_ERROR", message } }, { status, headers: { "Cache-Control": "no-store" } });
}

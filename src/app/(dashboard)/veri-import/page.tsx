import { connection } from "next/server";
import type { Metadata } from "next";
import { forbidden } from "next/navigation";

import { ImportCenter } from "@/components/import-center/import-center";
import { getImportDefinitions, getImportHistory } from "@/lib/import-center/service";
import { verifySession } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Veri Import Merkezi" };

export default async function DataImportPage() {
  const user = await verifySession();
  if (user.role !== "DATA_MANAGER") forbidden();
  await connection();
  const [{ groups }, history] = await Promise.all([Promise.resolve(getImportDefinitions()), getImportHistory()]);
  return (
    <div className="mx-auto max-w-[1600px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header className="border-b border-slate-200 pb-5"><p className="text-sm font-medium text-blue-700">Veri Yönetişimi</p><h1 className="mt-1 text-2xl font-semibold text-slate-950 sm:text-3xl">Veri Import Merkezi</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">Kurumsal Excel ve CSV dosyalarını doğrulayın, kayıtları önizleyin ve yalnızca açık onaydan sonra gerçek veri olarak sisteme aktarın.</p></header>
      <ImportCenter groups={groups} initialHistory={history.map((item) => ({ ...item, importedAt: item.importedAt.toISOString() }))} />
    </div>
  );
}

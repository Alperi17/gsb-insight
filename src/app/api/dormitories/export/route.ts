import { NextRequest } from "next/server";
import { createCsv, csvResponse } from "@/lib/csv";
import { getAllDormitories, parseDormitoryQuery } from "@/lib/dormitories/service";
import { withApiAuth } from "@/lib/auth/api";

export const dynamic = "force-dynamic";
async function handler(request: NextRequest) {
  const rows = await getAllDormitories(parseDormitoryQuery(Object.fromEntries(request.nextUrl.searchParams)));
  return csvResponse(createCsv(rows, [
    { header: "Yurt Adı", value: (row) => row.name }, { header: "İlçe", value: (row) => row.district },
    { header: "Cinsiyet", value: (row) => row.gender }, { header: "Kapasite", value: (row) => row.capacity },
    { header: "Güncel Doluluk", value: (row) => row.currentOccupancy }, { header: "Boş Kapasite", value: (row) => row.emptyCapacity },
    { header: "Doluluk Oranı (%)", value: (row) => row.occupancyRate }, { header: "Doluluk Sentetik", value: (row) => row.occupancyIsSynthetic },
  ]), "yurtlar.csv");
}
export const GET = withApiAuth(handler);

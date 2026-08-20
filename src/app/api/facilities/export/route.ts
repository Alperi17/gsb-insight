import { NextRequest } from "next/server";
import { createCsv, csvResponse } from "@/lib/csv";
import { getAllFacilities, parseFacilityQuery } from "@/lib/facilities/service";
import { withApiAuth } from "@/lib/auth/api";

export const dynamic = "force-dynamic";
async function handler(request: NextRequest) {
  const rows = await getAllFacilities(parseFacilityQuery(Object.fromEntries(request.nextUrl.searchParams)));
  return csvResponse(createCsv(rows, [
    { header: "Sıra", value: (row) => row.sequenceNumber },
    { header: "Tesis Adı", value: (row) => row.name },
    { header: "İlçe", value: (row) => row.district },
    { header: "Tesis Türü", value: (row) => row.facilityType },
    { header: "Yapım Yılı", value: (row) => row.constructionYear },
    { header: "Mülkiyet", value: (row) => row.ownership },
    { header: "İşleten Kurum", value: (row) => row.operatingInstitution },
    { header: "Sentetik", value: (row) => row.isSynthetic },
  ]), "spor-tesisleri.csv");
}
export const GET = withApiAuth(handler);

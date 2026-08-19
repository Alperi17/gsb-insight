import type { NextRequest } from "next/server";

import { getDistrictAnalytics } from "@/lib/analytics/service";
import { createAnalyticsPdf } from "@/lib/reports/analytics-pdf";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const analytics = await getDistrictAnalytics(request.nextUrl.searchParams.get("districts") ?? undefined);
    const pdf = await createAnalyticsPdf(analytics);

    return new Response(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "Content-Disposition": 'attachment; filename="gsb-insight-ilce-analiz-raporu.pdf"',
        "Content-Length": String(pdf.byteLength),
        "Content-Type": "application/pdf",
      },
    });
  } catch (error) {
    console.error("Analytics PDF report could not be generated.", error);
    return Response.json({ success: false, error: "PDF raporu oluşturulamadı." }, { status: 500 });
  }
}

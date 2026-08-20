import type { NextRequest } from "next/server";

import { getDistrictAnalytics } from "@/lib/analytics/service";
import { createAnalyticsPdf } from "@/lib/reports/analytics-pdf";
import { withApiAuth } from "@/lib/auth/api";

export const runtime = "nodejs";

async function handler(request: NextRequest) {
  try {
    const analytics = await getDistrictAnalytics(request.nextUrl.searchParams.get("districts") ?? undefined);
    const pdf = await createAnalyticsPdf(analytics);
    const summaryValue = (key: string) => String(analytics.summary.find((item) => item.key === key)?.value ?? 0);

    return new Response(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "Content-Disposition": 'attachment; filename="gsb-insight-ilce-analiz-raporu.pdf"',
        "Content-Length": String(pdf.byteLength),
        "Content-Type": "application/pdf",
        "X-GSB-Facility-Count": summaryValue("facilities"),
        "X-GSB-Dormitory-Capacity": summaryValue("dormCapacity"),
        "X-GSB-Event-Participants": summaryValue("participants"),
      },
    });
  } catch (error) {
    console.error("Analytics PDF report could not be generated.", error);
    return Response.json({ success: false, error: "PDF raporu oluşturulamadı." }, { status: 500 });
  }
}

export const GET = withApiAuth(handler);

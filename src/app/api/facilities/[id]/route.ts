import { NextResponse } from "next/server";

import { apiFailure, apiSuccess } from "@/lib/api/response";
import { withApiAuth } from "@/lib/auth/api";
import { getFacilityDetail } from "@/lib/facilities/service";

export const dynamic = "force-dynamic";

async function handler(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const id = Number((await params).id);
    const facility = Number.isInteger(id) && id > 0 ? await getFacilityDetail(id) : null;
    if (!facility) return NextResponse.json({ error: { code: "NOT_FOUND", message: "Tesis bulunamadı." } }, { status: 404 });
    return apiSuccess(facility);
  } catch (error) {
    return apiFailure(error);
  }
}

export const GET = withApiAuth(handler);

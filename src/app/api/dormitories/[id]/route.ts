import { NextResponse } from "next/server";

import { apiFailure, apiSuccess } from "@/lib/api/response";
import { withApiAuth } from "@/lib/auth/api";
import { getDormitoryDetail } from "@/lib/dormitories/service";

export const dynamic = "force-dynamic";

async function handler(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const id = Number((await params).id);
    const dormitory = Number.isInteger(id) && id > 0 ? await getDormitoryDetail(id) : null;
    if (!dormitory) return NextResponse.json({ error: { code: "NOT_FOUND", message: "Yurt bulunamadı." } }, { status: 404 });
    return apiSuccess(dormitory);
  } catch (error) {
    return apiFailure(error);
  }
}

export const GET = withApiAuth(handler);

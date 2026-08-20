import type { NextRequest } from "next/server";

import { apiFailure, apiSuccess } from "@/lib/api/response";
import { withApiAuth } from "@/lib/auth/api";
import { getMapData, parseMapQuery } from "@/lib/map/service";

export const dynamic = "force-dynamic";

async function handler(request: NextRequest) {
  try {
    return apiSuccess(await getMapData(parseMapQuery(Object.fromEntries(request.nextUrl.searchParams))));
  } catch (error) {
    return apiFailure(error);
  }
}

export const GET = withApiAuth(handler);

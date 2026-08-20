import type { NextRequest } from "next/server";

import { apiFailure, apiSuccess } from "@/lib/api/response";
import { searchGlobally } from "@/lib/search/service";
import { withApiAuth } from "@/lib/auth/api";

async function handler(request: NextRequest) {
  try {
    return apiSuccess(await searchGlobally(request.nextUrl.searchParams.get("q") ?? ""));
  } catch (error) {
    return apiFailure(error);
  }
}

export const GET = withApiAuth(handler);

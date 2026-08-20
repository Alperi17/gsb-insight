import { NextResponse } from "next/server";

import { withApiAuth } from "@/lib/auth/api";

export const GET = withApiAuth(async (_request, _context, user) =>
  NextResponse.json({ data: user }, { headers: { "Cache-Control": "no-store" } }),
);

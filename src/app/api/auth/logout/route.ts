import { NextResponse } from "next/server";

import { deleteCurrentSession } from "@/lib/auth/session";

export async function POST() {
  await deleteCurrentSession();
  return NextResponse.json({ data: { loggedOut: true } }, { headers: { "Cache-Control": "no-store" } });
}

import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { SESSION_COOKIE_NAME } from "@/lib/auth/constants";
import { hashSessionToken } from "@/lib/auth/token";
import { prisma } from "@/lib/prisma";

const publicPaths = new Set(["/login", "/forbidden", "/hakkinda", "/gizlilik", "/api/auth/login", "/api/auth/logout"]);

function unauthenticatedResponse(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: { code: "AUTH_REQUIRED", message: "Bu kaynağa erişmek için giriş yapmalısınız." } },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", pathname + request.nextUrl.search);
  return NextResponse.redirect(loginUrl);
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (publicPaths.has(pathname)) return NextResponse.next();
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token || token.length < 32 || token.length > 128) return unauthenticatedResponse(request);

  const session = await prisma.authSession.findUnique({
    where: { tokenHash: hashSessionToken(token) },
    select: { expiresAt: true, user: { select: { role: true } } },
  });
  if (!session || session.expiresAt <= new Date()) return unauthenticatedResponse(request);

  if (pathname === "/veri-import" && session.user.role !== "DATA_MANAGER") {
    return NextResponse.rewrite(new URL("/forbidden", request.url), { status: 403 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff2?|ttf)$).*)"],
};

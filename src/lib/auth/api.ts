import "server-only";

import type { UserRole } from "@/generated/prisma/enums";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { SESSION_COOKIE_NAME } from "@/lib/auth/constants";
import { findSessionByToken, type AuthUser } from "@/lib/auth/session";

type RouteHandler<TContext> = (request: NextRequest, context: TContext, user: AuthUser) => Response | Promise<Response>;

function authError(status: 401 | 403, code: string, message: string) {
  return NextResponse.json({ error: { code, message } }, { status, headers: { "Cache-Control": "no-store" } });
}

function hasValidOrigin(request: NextRequest) {
  if (request.method === "GET" || request.method === "HEAD") return true;
  const origin = request.headers.get("origin");
  return !origin || origin === request.nextUrl.origin;
}

export function withApiAuth<TContext = unknown>(handler: RouteHandler<TContext>, requiredRole?: UserRole) {
  return async (request: NextRequest, context: TContext) => {
    if (!hasValidOrigin(request)) return authError(403, "ORIGIN_MISMATCH", "İstek kaynağı doğrulanamadı.");
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const user = await findSessionByToken(token);
    if (!user) return authError(401, "AUTH_REQUIRED", "Bu işlem için giriş yapmalısınız.");
    if (requiredRole && user.role !== requiredRole) return authError(403, "FORBIDDEN", "Bu işlem için yetkiniz bulunmuyor.");
    return handler(request, context, user);
  };
}

import "server-only";

import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";

import type { UserRole } from "@/generated/prisma/enums";
import { SESSION_COOKIE_NAME, DEFAULT_SESSION_TTL_HOURS } from "@/lib/auth/constants";
import { hashSessionToken } from "@/lib/auth/token";
import { prisma } from "@/lib/db";

export type AuthUser = { id: number; email: string; role: UserRole };

function sessionTtlMilliseconds() {
  const configured = Number(process.env.AUTH_SESSION_TTL_HOURS ?? DEFAULT_SESSION_TTL_HOURS);
  const hours = Number.isFinite(configured) && configured > 0 && configured <= 168 ? configured : DEFAULT_SESSION_TTL_HOURS;
  return hours * 60 * 60 * 1000;
}

export async function createSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + sessionTtlMilliseconds());
  await deleteExpiredSessions();
  await prisma.authSession.create({ data: { tokenHash: hashSessionToken(token), userId, expiresAt } });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
    priority: "high",
  });
  return expiresAt;
}

export async function findSessionByToken(token: string | undefined): Promise<AuthUser | null> {
  if (!token || token.length < 32 || token.length > 128) return null;
  const session = await prisma.authSession.findUnique({
    where: { tokenHash: hashSessionToken(token) },
    select: { expiresAt: true, user: { select: { id: true, email: true, role: true } } },
  });
  if (!session || session.expiresAt <= new Date()) return null;
  return session.user;
}

export async function getCurrentSession(): Promise<AuthUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  return findSessionByToken(token);
}

export async function deleteCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token) await prisma.authSession.deleteMany({ where: { tokenHash: hashSessionToken(token) } });
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });
}

export async function deleteExpiredSessions() {
  return prisma.authSession.deleteMany({ where: { expiresAt: { lte: new Date() } } });
}

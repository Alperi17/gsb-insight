import { NextResponse } from "next/server";
import { z } from "zod";

import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

const loginSchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(256),
});

export async function POST(request: Request) {
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: { code: "INVALID_REQUEST", message: "Geçersiz istek." } }, { status: 400 });
  }
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "E-posta ve şifre alanlarını kontrol edin." } }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  const validPassword = user
    ? await verifyPassword(parsed.data.password, user.passwordHash)
    : (await hashPassword(parsed.data.password), false);
  if (!user || !validPassword) {
    return NextResponse.json({ error: { code: "INVALID_CREDENTIALS", message: "E-posta veya şifre hatalı." } }, { status: 401 });
  }

  await createSession(user.id);
  return NextResponse.json({ data: { role: user.role } }, { headers: { "Cache-Control": "no-store" } });
}

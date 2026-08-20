import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";

import { getCurrentSession } from "@/lib/auth/session";

export const verifySession = cache(async () => {
  const user = await getCurrentSession();
  if (!user) redirect("/login?error=session");
  return user;
});

export const optionalSession = cache(getCurrentSession);

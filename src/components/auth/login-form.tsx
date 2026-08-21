"use client";

import { Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LoginForm({ nextPath, sessionError }: { nextPath: string; sessionError: boolean }) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(sessionError ? "Oturumunuz geçersiz veya süresi dolmuş. Lütfen yeniden giriş yapın." : "");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    if (!email || !password) {
      setError("E-posta ve şifre alanları zorunludur.");
      setBusy(false);
      return;
    }
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error?.message ?? "Giriş yapılamadı.");
      router.replace(nextPath);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Giriş yapılamadı.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-7 space-y-4" noValidate aria-busy={busy}>
      <div><label htmlFor="email" className="text-sm font-semibold text-slate-700">E-posta</label><div className="relative mt-2"><Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input id="email" name="email" type="email" autoComplete="username" maxLength={254} className="h-11 w-full rounded-md border border-slate-300 bg-white pl-10 pr-3 text-sm outline-none hover:border-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100" placeholder="kullanici@gsbinsight.local" /></div></div>
      <div><label htmlFor="password" className="text-sm font-semibold text-slate-700">Şifre</label><div className="relative mt-2"><LockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" maxLength={256} className="h-11 w-full rounded-md border border-slate-300 bg-white pl-10 pr-11 text-sm outline-none hover:border-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100" placeholder="Şifrenizi girin" /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-slate-500 hover:bg-slate-100" aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}>{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div></div>
      {error ? <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</p> : null}
      <button type="submit" disabled={busy} className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-blue-700 px-4 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-400">{busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <LockKeyhole className="size-4" aria-hidden="true" />}{busy ? "Giriş yapılıyor" : "Güvenli giriş yap"}</button>
    </form>
  );
}

import { ArrowLeft, ShieldX } from "lucide-react";
import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-4 py-12">
      <div className="max-w-lg text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-md bg-red-50 text-red-700">
          <ShieldX className="size-6" />
        </span>
        <p className="mt-5 text-sm font-semibold text-red-700">403 · Yetkisiz erişim</p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-950">Bu sayfaya erişim yetkiniz bulunmuyor.</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500">
          Mevcut kullanıcı rolünüz bu işlemi gerçekleştirmek için gerekli izne sahip değil.
        </p>
        <Link
          href="/"
          className="mx-auto mt-6 flex h-10 w-fit items-center gap-2 rounded-md bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800"
        >
          <ArrowLeft className="size-4" />
          Dashboard&apos;a dön
        </Link>
      </div>
    </main>
  );
}

import { Inbox } from "lucide-react";

export function EmptyState({ message = "Görüntülenecek veri bulunamadı." }: { message?: string }) {
  return (
    <div className="grid min-h-64 place-items-center px-6 text-center">
      <div>
        <span className="mx-auto grid size-11 place-items-center rounded-lg bg-slate-100 text-slate-500">
          <Inbox className="size-5" aria-hidden="true" />
        </span>
        <p className="mt-3 text-sm font-medium text-slate-600">{message}</p>
      </div>
    </div>
  );
}

"use client";

import { Check, FileDown, LoaderCircle, TriangleAlert } from "lucide-react";
import { useState } from "react";

const REPORT_FILENAME = "gsb-insight-ilce-analiz-raporu.pdf";

type DownloadState = "idle" | "loading" | "success" | "error";

export function PdfReportButton({ districts }: { districts: string[] }) {
  const [state, setState] = useState<DownloadState>("idle");

  async function downloadReport() {
    if (state === "loading") return;
    setState("loading");

    try {
      const query = new URLSearchParams({ districts: districts.join(",") });
      const response = await fetch(`/api/analytics/district-report?${query}`, { cache: "no-store" });
      if (!response.ok || !response.headers.get("content-type")?.includes("application/pdf")) throw new Error("Invalid PDF response");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = REPORT_FILENAME;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setState("success");
    } catch {
      setState("error");
    }
  }

  return (
    <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:items-end">
      <button type="button" disabled={state === "loading"} onClick={downloadReport} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-md bg-blue-700 px-4 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 disabled:cursor-wait disabled:opacity-70 sm:w-auto">
        {state === "loading" ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <FileDown className="size-4" aria-hidden="true" />}
        {state === "loading" ? "PDF hazırlanıyor" : "PDF Raporu Oluştur"}
      </button>
      <p className={`flex min-h-4 items-center justify-center gap-1 text-xs sm:justify-end ${state === "error" ? "text-red-700" : "text-emerald-700"}`} aria-live="polite">
        {state === "success" ? <><Check className="size-3.5" aria-hidden="true" />PDF indirildi.</> : null}
        {state === "error" ? <><TriangleAlert className="size-3.5" aria-hidden="true" />Rapor oluşturulamadı. Yeniden deneyin.</> : null}
      </p>
    </div>
  );
}

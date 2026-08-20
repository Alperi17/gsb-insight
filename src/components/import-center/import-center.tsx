"use client";

import { AlertTriangle, CheckCircle2, FileSpreadsheet, History, LoaderCircle, ShieldCheck, UploadCloud } from "lucide-react";
import { useRef, useState } from "react";

import type { ImportGroupKey, ImportIssue, ImportPreview, ImportResult } from "@/lib/import-center/types";

type GroupOption = { key: ImportGroupKey; label: string; columns: Array<{ key: string; label: string; required: boolean }> };
type HistoryRow = { id: number; importedAt: string; dataGroup: string; fileName: string; totalRows: number; insertedRows: number; updatedRows: number; skippedRows: number; errorRows: number; status: string };
type Props = { groups: GroupOption[]; initialHistory: HistoryRow[] };

const number = new Intl.NumberFormat("tr-TR");
const dateTime = new Intl.DateTimeFormat("tr-TR", { dateStyle: "short", timeStyle: "short" });

async function responseData<T>(response: Response): Promise<T> {
  const body = await response.json();
  if (!response.ok) throw new Error(body.error?.message ?? "İşlem tamamlanamadı.");
  return body.data as T;
}

function Stat({ label, value, tone = "slate" }: { label: string; value: number; tone?: "slate" | "green" | "red" | "blue" }) {
  const colors = { slate: "text-slate-950", green: "text-emerald-700", red: "text-red-700", blue: "text-blue-700" };
  return <div className="border-r border-slate-200 px-4 py-2 first:pl-0 last:border-0"><p className="text-xs text-slate-500">{label}</p><p className={"mt-1 text-xl font-semibold tabular-nums " + colors[tone]}>{number.format(value)}</p></div>;
}

export function ImportCenter({ groups, initialHistory }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [group, setGroup] = useState<ImportGroupKey>("facilities");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [history, setHistory] = useState(initialHistory);
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState<"preview" | "import" | null>(null);
  const [error, setError] = useState<string | null>(null);

  function resetSelection(nextFile: File | null, nextGroup = group) {
    setFile(nextFile);
    setGroup(nextGroup);
    setPreview(null);
    setResult(null);
    setConfirmed(false);
    setError(null);
  }

  function formData(includeConfirmation = false) {
    const data = new FormData();
    if (file) data.set("file", file);
    data.set("group", group);
    if (includeConfirmation) {
      data.set("confirmed", "true");
      data.set("dataSource", "real");
    }
    return data;
  }

  async function handlePreview() {
    if (!file) return setError("Önce bir XLSX veya CSV dosyası seçin.");
    setBusy("preview"); setError(null); setResult(null);
    try {
      setPreview(await responseData<ImportPreview>(await fetch("/api/import/preview", { method: "POST", body: formData() })));
    } catch (caught) {
      setPreview(null); setError(caught instanceof Error ? caught.message : "Dosya doğrulanamadı.");
    } finally { setBusy(null); }
  }

  async function handleImport() {
    if (!file || !preview || !confirmed) return;
    setBusy("import"); setError(null);
    try {
      const imported = await responseData<ImportResult>(await fetch("/api/import/execute", { method: "POST", body: formData(true) }));
      setResult(imported);
      setPreview(null);
      setConfirmed(false);
      setHistory(await responseData<HistoryRow[]>(await fetch("/api/import/history", { cache: "no-store" })));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Import tamamlanamadı.");
    } finally { setBusy(null); }
  }

  const selectedGroup = groups.find((item) => item.key === group)!;
  const importDisabled = !confirmed || !preview || preview.validRows === 0 || preview.missingColumns.length > 0 || preview.blockedColumns.length > 0 || busy !== null;
  const activeStep = result ? 4 : preview && confirmed ? 3 : preview ? 2 : file ? 1 : 0;
  const steps = ["Dosya seçimi", "Doğrulama", "Onay", "Sonuç"];

  return (
    <div className="space-y-6">
      <ol aria-label="Import adımları" className="grid grid-cols-2 overflow-hidden rounded-lg border border-slate-200 bg-white sm:grid-cols-4">
        {steps.map((step, index) => (
          <li key={step} aria-current={activeStep === index ? "step" : undefined} className={`relative flex min-h-16 items-center gap-3 border-b border-slate-100 px-4 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0 ${index <= activeStep ? "bg-blue-50/60" : "bg-white"}`}>
            <span className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ${index < activeStep ? "bg-emerald-600 text-white" : index === activeStep ? "bg-blue-700 text-white" : "bg-slate-100 text-slate-500"}`}>{index < activeStep ? "✓" : index + 1}</span>
            <span className={`text-xs font-semibold ${index === activeStep ? "text-blue-900" : "text-slate-600"}`}>{step}</span>
          </li>
        ))}
      </ol>
      <section className="grid gap-4 lg:grid-cols-[1fr_1.25fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-md bg-blue-50 text-blue-700"><FileSpreadsheet className="size-5" /></span><div><h2 className="font-semibold text-slate-950">Dosya ve veri grubu</h2><p className="mt-1 text-xs leading-5 text-slate-500">En fazla 5 MB boyutunda XLSX veya CSV dosyası yükleyin.</p></div></div>
          <label className="mt-5 block text-xs font-medium text-slate-600" htmlFor="import-group">Veri grubu</label>
          <select id="import-group" value={group} onChange={(event) => resetSelection(file, event.target.value as ImportGroupKey)} className="mt-2 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
            {groups.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
          </select>
          <input ref={inputRef} className="sr-only" type="file" accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv" onChange={(event) => resetSelection(event.target.files?.[0] ?? null)} />
          <button type="button" onClick={() => inputRef.current?.click()} className="mt-4 flex min-h-32 w-full flex-col items-center justify-center rounded-md border-2 border-dashed border-slate-300 bg-slate-50 px-4 text-center hover:border-blue-400 hover:bg-blue-50/40">
            <UploadCloud className="size-6 text-blue-700" /><span className="mt-2 text-sm font-medium text-slate-800">{file ? file.name : "Dosya seç"}</span><span className="mt-1 text-xs text-slate-500">{file ? number.format(file.size) + " bayt" : "XLSX veya CSV"}</span>
          </button>
          <button type="button" disabled={!file || busy !== null} onClick={handlePreview} className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-md bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300">
            {busy === "preview" ? <LoaderCircle className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />}Dosyayı doğrula
          </button>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="font-semibold text-slate-950">Beklenen kolonlar</h2><p className="mt-1 text-xs leading-5 text-slate-500">{selectedGroup.label} için desteklenen Türkçe kolon adları. Fazla kolonlar uyarı olarak gösterilir.</p>
          <div className="mt-4 flex flex-wrap gap-2">{selectedGroup.columns.map((item) => <span key={item.key} className={"rounded px-2 py-1.5 text-xs " + (item.required ? "bg-blue-50 font-medium text-blue-700" : "bg-slate-100 text-slate-600")}>{item.label}{item.required ? " *" : ""}</span>)}</div>
          <div className="mt-5 border-t border-slate-100 pt-4"><p className="text-xs font-medium text-red-700">Kabul edilmeyen kişisel veri kolonları</p><p className="mt-2 text-xs leading-5 text-slate-500">Kişi adı, ad soyad, telefon, e-posta ve TC kimlik alanları güvenlik politikası gereği importu durdurur.</p></div>
          <div className="mt-4 rounded-md bg-amber-50 px-3 py-3 text-xs leading-5 text-amber-800"><strong>Güvenli varsayılan:</strong> Doğrulama ve önizleme DB&apos;ye yazmaz. Yalnızca son onaydan sonra geçerli satırlar gerçek veri olarak eklenir veya benzersiz kayıt anahtarına göre güncellenir.</div>
        </div>
      </section>

      {error ? <div role="alert" className="flex items-start gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"><AlertTriangle className="mt-0.5 size-4 shrink-0" /><span>{error}</span></div> : null}

      {preview ? (
        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 p-5 sm:p-6"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start"><div><p className="text-xs font-medium text-blue-700">Import önizlemesi</p><h2 className="mt-1 text-lg font-semibold text-slate-950">{preview.fileName}</h2><p className="mt-1 text-xs text-slate-500">{preview.groupLabel} · İlk {Math.min(20, preview.previewRows.length)} geçerli kayıt gösteriliyor</p></div><span className="w-fit rounded bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">Kaynak: Gerçek veri</span></div>
            <div className="mt-5 grid grid-cols-2 gap-y-3 sm:grid-cols-3 xl:grid-cols-5"><Stat label="Toplam satır" value={preview.totalRows} /><Stat label="Geçerli" value={preview.validRows} tone="green" /><Stat label="Hatalı" value={preview.invalidRows} tone="red" /><Stat label="Güncellenecek" value={preview.updateRows} tone="blue" /><Stat label="Yeni eklenecek" value={preview.insertRows} tone="green" /></div>
          </div>
          {(preview.missingColumns.length || preview.blockedColumns.length || preview.extraColumns.length) ? <div className="grid gap-3 border-b border-slate-200 p-5 md:grid-cols-3">{preview.missingColumns.length ? <Notice title="Eksik kolonlar" values={preview.missingColumns} tone="red" /> : null}{preview.blockedColumns.length ? <Notice title="Engellenen kolonlar" values={preview.blockedColumns} tone="red" /> : null}{preview.extraColumns.length ? <Notice title="Fazla kolonlar" values={preview.extraColumns} tone="amber" /> : null}</div> : null}
          {preview.previewRows.length ? <div className="overflow-x-auto"><table className="min-w-full divide-y divide-slate-200 text-left text-xs"><thead className="bg-slate-50 text-slate-500"><tr>{Object.keys(preview.previewRows[0]).map((header) => <th key={header} className="whitespace-nowrap px-4 py-3 font-medium">{header}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{preview.previewRows.map((row, index) => <tr key={index} className="text-slate-700">{Object.entries(row).map(([key, value]) => <td key={key} className="max-w-64 whitespace-nowrap px-4 py-3">{value ?? "—"}</td>)}</tr>)}</tbody></table></div> : <div className="p-8 text-center text-sm text-slate-500">Önizlenecek geçerli kayıt yok.</div>}
          {preview.issues.length ? <IssueTable issues={preview.issues} /> : null}
          <div className="border-t border-slate-200 bg-slate-50 p-5 sm:p-6"><label className="flex cursor-pointer items-start gap-3 text-sm text-slate-700"><input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} className="mt-0.5 size-4 accent-blue-700" /><span>Özeti kontrol ettim. Geçerli kayıtların <strong>gerçek veri</strong> olarak eklenmesini ve eşleşen kayıtların güncellenmesini onaylıyorum.</span></label><button type="button" disabled={importDisabled} onClick={handleImport} className="mt-4 flex h-10 items-center justify-center gap-2 rounded-md bg-red-700 px-5 text-sm font-medium text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:bg-slate-300">{busy === "import" ? <LoaderCircle className="size-4 animate-spin" /> : <UploadCloud className="size-4" />}Importu tamamla</button></div>
        </section>
      ) : null}

      {result ? <section className="rounded-lg border border-emerald-200 bg-emerald-50 p-5 sm:p-6"><div className="flex items-start gap-3"><CheckCircle2 className="mt-0.5 size-5 text-emerald-700" /><div><h2 className="font-semibold text-emerald-950">Import tamamlandı</h2><p className="mt-1 text-xs text-emerald-800">İşlem #{result.historyId} güvenli transaction ile kaydedildi.</p></div></div><div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4"><Stat label="Eklenen" value={result.insertedRows} tone="green" /><Stat label="Güncellenen" value={result.updatedRows} tone="blue" /><Stat label="Atlanan" value={result.skippedRows} /><Stat label="Hatalı" value={result.errorRows} tone="red" /></div></section> : null}

      <HistoryTable groups={groups} rows={history} />
    </div>
  );
}

function Notice({ title, values, tone }: { title: string; values: string[]; tone: "red" | "amber" }) {
  return <div className={"rounded-md px-3 py-3 " + (tone === "red" ? "bg-red-50 text-red-800" : "bg-amber-50 text-amber-800")}><p className="text-xs font-semibold">{title}</p><p className="mt-1 text-xs leading-5">{values.join(", ")}</p></div>;
}

function IssueTable({ issues }: { issues: ImportIssue[] }) {
  return <div className="border-t border-slate-200 p-5 sm:p-6"><h3 className="text-sm font-semibold text-slate-950">Hata ve uyarılar</h3><div className="mt-3 max-h-64 overflow-auto rounded-md border border-slate-200"><table className="min-w-full divide-y divide-slate-200 text-left text-xs"><thead className="sticky top-0 bg-slate-50 text-slate-500"><tr><th className="px-3 py-2 font-medium">Satır</th><th className="px-3 py-2 font-medium">Kolon</th><th className="px-3 py-2 font-medium">Tür</th><th className="px-3 py-2 font-medium">Açıklama</th></tr></thead><tbody className="divide-y divide-slate-100 bg-white">{issues.slice(0, 200).map((issue, index) => <tr key={issue.row + "-" + issue.column + "-" + index}><td className="px-3 py-2 tabular-nums">{issue.row}</td><td className="px-3 py-2 font-medium text-slate-700">{issue.column}</td><td className={"px-3 py-2 font-medium " + (issue.severity === "warning" ? "text-amber-700" : "text-red-700")}>{issue.severity === "warning" ? "Uyarı" : "Hata"}</td><td className="px-3 py-2 text-slate-700">{issue.reason}</td></tr>)}</tbody></table></div></div>;
}

function HistoryTable({ groups, rows }: { groups: GroupOption[]; rows: HistoryRow[] }) {
  const labels = new Map(groups.map((item) => [item.key, item.label]));
  return <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_1px_2px_rgb(15_23_42_/_0.03)]"><div className="flex items-center gap-3 border-b border-slate-200 p-5"><span className="grid size-9 place-items-center rounded-md bg-blue-50"><History className="size-4.5 text-blue-700" /></span><div><h2 className="font-semibold text-slate-950">Import geçmişi</h2><p className="mt-0.5 text-xs text-slate-500">Son 50 tamamlanan import işlemi</p></div></div>{rows.length ? <div className="overflow-x-auto"><table className="min-w-full divide-y divide-slate-200 text-left text-xs"><thead className="bg-slate-50 text-slate-500"><tr>{["Tarih", "Veri grubu", "Dosya", "Toplam", "Eklenen", "Güncellenen", "Hatalı", "Durum"].map((label) => <th key={label} className="whitespace-nowrap px-4 py-3 font-semibold uppercase">{label}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{rows.map((row) => <tr key={row.id} className="text-slate-700 hover:bg-blue-50/30"><td className="whitespace-nowrap px-4 py-3">{dateTime.format(new Date(row.importedAt))}</td><td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">{labels.get(row.dataGroup as ImportGroupKey) ?? row.dataGroup}</td><td className="max-w-56 truncate px-4 py-3" title={row.fileName}>{row.fileName}</td><td className="px-4 py-3 tabular-nums">{number.format(row.totalRows)}</td><td className="px-4 py-3 font-medium tabular-nums text-emerald-700">{number.format(row.insertedRows)}</td><td className="px-4 py-3 font-medium tabular-nums text-blue-700">{number.format(row.updatedRows)}</td><td className="px-4 py-3 font-medium tabular-nums text-red-700">{number.format(row.errorRows)}</td><td className="px-4 py-3"><span className={"rounded px-2 py-1 font-medium " + (row.status === "SUCCESS" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700")}>{row.status === "SUCCESS" ? "Başarılı" : "Kısmi"}</span></td></tr>)}</tbody></table></div> : <div className="p-8 text-center text-sm text-slate-500">Henüz import geçmişi yok.</div>}</section>;
}

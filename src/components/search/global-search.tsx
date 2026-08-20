"use client";

import {
  Activity,
  AlertCircle,
  ArrowRight,
  BedDouble,
  Building2,
  CalendarDays,
  Dumbbell,
  LoaderCircle,
  MonitorCog,
  Search,
  SearchX,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import type { GlobalSearchResponse, SearchGroupType } from "@/lib/search/types";

type SearchStatus = "idle" | "loading" | "success" | "error";
type SearchEnvelope = { data: GlobalSearchResponse };

const groupIcons: Record<SearchGroupType, LucideIcon> = {
  facilities: Building2,
  dormitories: BedDouble,
  events: CalendarDays,
  youthCenters: Activity,
  sportBranches: Dumbbell,
  personnel: Users,
  supportTickets: MonitorCog,
};

export function GlobalSearch() {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const cacheRef = useRef(new Map<string, GlobalSearchResponse>());
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<SearchStatus>("idle");
  const [response, setResponse] = useState<GlobalSearchResponse | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const normalizedQuery = query.trim();
  const searchable = normalizedQuery.length >= 2;
  const items = useMemo(() => response?.groups.flatMap((group) => group.items) ?? [], [response]);

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }

    function handleGlobalKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable) return;
      event.preventDefault();
      inputRef.current?.focus();
      if (searchable) setOpen(true);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleGlobalKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleGlobalKey);
    };
  }, [searchable]);

  useEffect(() => {
    if (!searchable) return;
    const cached = cacheRef.current.get(normalizedQuery);
    if (cached) {
      const timer = window.setTimeout(() => {
        setResponse(cached);
        setStatus("success");
        setActiveIndex(cached.total ? 0 : -1);
      }, 0);
      return () => window.clearTimeout(timer);
    }

    const timer = window.setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const request = await fetch(`/api/search?q=${encodeURIComponent(normalizedQuery)}`, { signal: controller.signal });
        if (!request.ok) throw new Error("Search request failed");
        const payload = await request.json() as SearchEnvelope;
        cacheRef.current.set(normalizedQuery, payload.data);
        setResponse(payload.data);
        setStatus("success");
        setActiveIndex(payload.data.total ? 0 : -1);
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          setResponse(null);
          setStatus("error");
          setActiveIndex(-1);
        }
      }
    }, 250);

    return () => window.clearTimeout(timer);
  }, [normalizedQuery, searchable]);

  function handleChange(value: string) {
    setQuery(value);
    setOpen(Boolean(value.trim()));
    setActiveIndex(-1);
    if (value.trim().length < 2) {
      abortRef.current?.abort();
      setResponse(null);
      setStatus("idle");
    } else {
      setStatus("loading");
    }
  }

  function navigate(href: string) {
    if (!href.startsWith("/")) return;
    setOpen(false);
    inputRef.current?.blur();
    router.push(href);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      return;
    }
    if (!open || !items.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((current) => (current + 1) % items.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) => current <= 0 ? items.length - 1 : current - 1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      navigate(items[Math.max(activeIndex, 0)].href);
    }
  }

  const panelVisible = open && Boolean(normalizedQuery);

  return (
    <div ref={rootRef} className="relative w-full">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-blue-700" aria-hidden="true" />
      <input
        ref={inputRef}
        type="text"
        inputMode="search"
        value={query}
        maxLength={80}
        placeholder="Veri, tesis, yurt, etkinlik veya branş ara..."
        aria-label="Global arama"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={panelVisible}
        aria-controls="global-search-results"
        aria-activedescendant={activeIndex >= 0 && items[activeIndex] ? `search-result-${items[activeIndex].type}-${items[activeIndex].id}` : undefined}
        className="h-10 w-full rounded-md border border-slate-200 bg-slate-50 pl-9 pr-14 text-sm text-slate-900 outline-none placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
        onChange={(event) => handleChange(event.target.value)}
        onFocus={() => setOpen(Boolean(normalizedQuery))}
        onKeyDown={handleKeyDown}
      />
      {!query ? <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400 lg:block">/</kbd> : null}
      {query ? (
        <button type="button" title="Aramayı temizle" aria-label="Aramayı temizle" className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-slate-400 hover:bg-slate-200 hover:text-slate-700" onClick={() => { handleChange(""); inputRef.current?.focus(); }}>
          <X className="size-4" aria-hidden="true" />
        </button>
      ) : null}

      {panelVisible ? (
        <div id="global-search-results" role="listbox" className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-50 max-h-[min(70vh,34rem)] overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-xl shadow-slate-950/10">
          {!searchable ? <SearchMessage icon={Search} message="Aramak için en az 2 karakter girin." /> : null}
          {searchable && status === "loading" ? <SearchMessage icon={LoaderCircle} message="Veriler aranıyor..." spinning /> : null}
          {searchable && status === "error" ? <SearchMessage icon={AlertCircle} message="Arama sonuçları alınamadı." tone="error" /> : null}
          {searchable && status === "success" && response?.total === 0 ? <SearchMessage icon={SearchX} message={`“${response.query}” için sonuç bulunamadı.`} /> : null}
          {searchable && status === "success" && response?.groups.map((group) => {
            const Icon = groupIcons[group.type];
            return (
              <section key={group.type} className="border-b border-slate-100 last:border-b-0" aria-labelledby={`search-group-${group.type}`}>
                <div className="flex items-center gap-2 bg-slate-50 px-4 py-2.5">
                  <Icon className="size-4 text-blue-700" aria-hidden="true" />
                  <h2 id={`search-group-${group.type}`} className="text-xs font-semibold uppercase text-slate-600">{group.label}</h2>
                  <span className="ml-auto text-xs tabular-nums text-slate-400">{group.total}</span>
                </div>
                <div>
                  {group.items.map((item) => {
                    const index = items.findIndex((candidate) => candidate.type === item.type && candidate.id === item.id);
                    return (
                      <Link
                        id={`search-result-${item.type}-${item.id}`}
                        role="option"
                        aria-selected={activeIndex === index}
                        key={`${item.type}-${item.id}`}
                        href={item.href}
                        className={`flex items-center gap-3 px-4 py-3 outline-none hover:bg-blue-50 ${activeIndex === index ? "bg-blue-50" : ""}`}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => setOpen(false)}
                      >
                        <span className={`size-2 shrink-0 rounded-full ${item.isSynthetic ? "bg-slate-400" : "bg-blue-600"}`} aria-hidden="true" />
                        <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-slate-900">{item.title}</span><span className="mt-0.5 block truncate text-xs text-slate-500">{item.subtitle}</span></span>
                        <ArrowRight className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
                      </Link>
                    );
                  })}
                </div>
                {group.total > group.items.length ? (
                  <Link href={group.viewAllHref} className="flex items-center justify-between border-t border-slate-100 px-4 py-2.5 text-xs font-medium text-blue-700 hover:bg-slate-50" onClick={() => setOpen(false)}>
                    <span>{group.total} sonuç bulundu · Modülde görüntüle</span><ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                ) : null}
              </section>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function SearchMessage({ icon: Icon, message, spinning = false, tone = "default" }: { icon: LucideIcon; message: string; spinning?: boolean; tone?: "default" | "error" }) {
  return <div className={`flex min-h-28 flex-col items-center justify-center gap-3 px-5 text-center text-sm ${tone === "error" ? "text-red-700" : "text-slate-500"}`}><Icon className={`size-5 ${spinning ? "animate-spin" : ""}`} aria-hidden="true" /><p>{message}</p></div>;
}

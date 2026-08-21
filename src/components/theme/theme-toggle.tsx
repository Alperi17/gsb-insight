"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

export type ThemeMode = "light" | "dark";

function currentTheme(): ThemeMode {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function useThemeMode() {
  return useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("gsb-theme-change", onStoreChange);
      return () => window.removeEventListener("gsb-theme-change", onStoreChange);
    },
    currentTheme,
    () => "light",
  );
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useThemeMode();
  const dark = theme === "dark";

  function toggleTheme() {
    const next: ThemeMode = dark ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    document.documentElement.style.colorScheme = next;
    localStorage.setItem("gsb-insight-theme", next);
    window.dispatchEvent(new Event("gsb-theme-change"));
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={dark ? "Açık temaya geç" : "Koyu temaya geç"}
      aria-pressed={dark}
      title={dark ? "Açık tema" : "Koyu tema"}
      className={`grid size-10 shrink-0 place-items-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-950 ${className}`}
    >
      {dark ? <Sun className="size-4.5" aria-hidden="true" /> : <Moon className="size-4.5" aria-hidden="true" />}
    </button>
  );
}

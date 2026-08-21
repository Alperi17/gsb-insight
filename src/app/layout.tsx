import type { Metadata } from "next";
import "leaflet/dist/leaflet.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "GSB Insight | Kurumsal Veri Analitiği",
    template: "%s | GSB Insight",
  },
  description: "Çanakkale Gençlik ve Spor verilerini analiz etmek, karşılaştırmak ve raporlamak için geliştirilen kurumsal proje prototipi.",
  applicationName: "GSB Insight",
  icons: { icon: "/gsb-logo.png" },
};

const themeScript = `(() => {
  try {
    const stored = localStorage.getItem("gsb-insight-theme");
    const theme = stored === "dark" || stored === "light"
      ? stored
      : (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  } catch {}
})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className="h-full antialiased" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="min-h-full">{children}</body>
    </html>
  );
}

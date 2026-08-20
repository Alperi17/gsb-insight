import {
  Activity,
  BarChart3,
  BedDouble,
  Building2,
  CalendarDays,
  Dumbbell,
  LayoutDashboard,
  Map,
  MonitorCog,
  Upload,
  ShieldCheck,
  Users,
} from "lucide-react";

export const navigationItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard, enabled: true },
  { label: "Analiz", href: "/analiz", icon: BarChart3, enabled: true },
  { label: "Harita", href: "/harita", icon: Map, enabled: true },
  { label: "Veri Kalitesi", href: "/veri-kalitesi", icon: ShieldCheck, enabled: true },
  { label: "Veri Import", href: "/veri-import", icon: Upload, enabled: true, requiredRole: "DATA_MANAGER" },
  { label: "Spor Tesisleri", href: "/tesisler", icon: Building2, enabled: true },
  { label: "Gençlik Merkezleri", href: "/genclik-merkezleri", icon: Activity, enabled: true },
  { label: "Etkinlikler", href: "/etkinlikler", icon: CalendarDays, enabled: true },
  { label: "Spor Branşları", href: "/spor-branslari", icon: Dumbbell, enabled: true },
  { label: "Yurtlar", href: "/yurtlar", icon: BedDouble, enabled: true },
  { label: "Personel", href: "/personel", icon: Users, enabled: true },
  { label: "Bilgi İşlem Talepleri", href: "/bilgi-islem", icon: MonitorCog, enabled: true },
] as const;

export function getPageTitle(pathname: string) {
  return navigationItems.find((item) => item.href === pathname)?.label ?? "Dashboard";
}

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
  { label: "Dashboard", href: "/", icon: LayoutDashboard, enabled: true, section: "Genel Bakış" },
  { label: "Analiz", href: "/analiz", icon: BarChart3, enabled: true, section: "Genel Bakış" },
  { label: "Harita", href: "/harita", icon: Map, enabled: true, section: "Genel Bakış" },
  { label: "Spor Tesisleri", href: "/tesisler", icon: Building2, enabled: true, section: "Veri Modülleri" },
  { label: "Gençlik Merkezleri", href: "/genclik-merkezleri", icon: Activity, enabled: true, section: "Veri Modülleri" },
  { label: "Etkinlikler", href: "/etkinlikler", icon: CalendarDays, enabled: true, section: "Veri Modülleri" },
  { label: "Spor Branşları", href: "/spor-branslari", icon: Dumbbell, enabled: true, section: "Veri Modülleri" },
  { label: "Yurtlar", href: "/yurtlar", icon: BedDouble, enabled: true, section: "Veri Modülleri" },
  { label: "Personel", href: "/personel", icon: Users, enabled: true, section: "Veri Modülleri" },
  { label: "Bilgi İşlem Talepleri", href: "/bilgi-islem", icon: MonitorCog, enabled: true, section: "Veri Modülleri" },
  { label: "Veri Kalitesi", href: "/veri-kalitesi", icon: ShieldCheck, enabled: true, section: "Yönetim" },
  { label: "Veri Import", href: "/veri-import", icon: Upload, enabled: true, requiredRole: "DATA_MANAGER", section: "Yönetim" },
] as const;

export function getPageTitle(pathname: string) {
  return navigationItems.find((item) => item.href === pathname || (item.href !== "/" && pathname.startsWith(`${item.href}/`)))?.label ?? "Dashboard";
}

export function getPageSection(pathname: string) {
  return navigationItems.find((item) => item.href === pathname || (item.href !== "/" && pathname.startsWith(`${item.href}/`)))?.section ?? "Genel Bakış";
}

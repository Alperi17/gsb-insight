import {
  Activity,
  BedDouble,
  Building2,
  CalendarDays,
  Dumbbell,
  LayoutDashboard,
  MonitorCog,
  Users,
} from "lucide-react";

export const navigationItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard, enabled: true },
  { label: "Spor Tesisleri", href: "/tesisler", icon: Building2, enabled: false },
  { label: "Gençlik Merkezleri", href: "/genclik-merkezleri", icon: Activity, enabled: false },
  { label: "Etkinlikler", href: "/etkinlikler", icon: CalendarDays, enabled: false },
  { label: "Spor Branşları", href: "/spor-branslari", icon: Dumbbell, enabled: false },
  { label: "Yurtlar", href: "/yurtlar", icon: BedDouble, enabled: false },
  { label: "Personel", href: "/personel", icon: Users, enabled: false },
  { label: "Bilgi İşlem Talepleri", href: "/bilgi-islem", icon: MonitorCog, enabled: false },
] as const;

export function getPageTitle(pathname: string) {
  return navigationItems.find((item) => item.href === pathname)?.label ?? "Dashboard";
}

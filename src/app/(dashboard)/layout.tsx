import { AppShell } from "@/components/layout/app-shell";
import { verifySession } from "@/lib/auth/dal";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await verifySession();
  return <AppShell user={user}>{children}</AppShell>;
}

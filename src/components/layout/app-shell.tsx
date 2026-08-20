"use client";

import { useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import type { AuthUser } from "@/lib/auth/session";

export function AppShell({ children, user }: { children: React.ReactNode; user: AuthUser }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} role={user.role} />
      <div className="min-w-0 lg:pl-64">
        <Header onMenuOpen={() => setSidebarOpen(true)} user={user} />
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}

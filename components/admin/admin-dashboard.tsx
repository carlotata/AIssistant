"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { AdminSidebar } from "./admin-sidebar";
import { UserManagement } from "./user-management";
import { LogView } from "./log-view";

import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";

export function AdminDashboard() {
  const router = useRouter();
  const { logout, user } = useAuth();
  const [activeView, setActiveView] = useState("users");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-bg text-ink overflow-hidden relative">
      <AdminSidebar 
        onNavigate={(view) => {
            setActiveView(view);
            setSidebarOpen(false);
        }}
        onLogout={async () => await logout()}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        currentView={activeView}
      />
      
      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
          <div 
            className="fixed inset-0 z-20 bg-bg/70 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
      )}

      <main className="flex-1 overflow-hidden flex flex-col relative min-w-0 bg-bg/50">
        <header className="sticky top-0 z-10 border-b border-line bg-bg p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
                <button 
                    onClick={() => setSidebarOpen(true)}
                    className="grid min-h-11 min-w-11 place-items-center rounded-lg -ml-2 hover:bg-raised lg:hidden text-ink2 hover:text-ink transition-colors"
                    aria-label="Open sidebar"
                >
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>
                <p className="truncate text-base font-medium text-ink">{activeView === "users" ? "Users" : "Activity"}</p>
            </div>
        <ThemeToggle />
        </header>
        
        <div className="p-4 sm:p-8 lg:p-12 flex-1 overflow-y-auto scrollbar-hide">
            <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-200">
                {activeView === "users" ? (
                    <div className="space-y-6">
                        <div className="flex flex-col gap-1">
                            <h1 className="text-2xl sm:text-4xl font-medium text-ink">Platform users</h1>
                            <p className="text-ink2 text-sm">Review, manage and moderate all registered student and admin accounts.</p>
                        </div>
                        <UserManagement />
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="flex flex-col gap-1">
                            <h1 className="text-2xl sm:text-4xl font-medium text-ink">System logs</h1>
                            <p className="text-ink2 text-sm">Real-time audit trail of all administrative and system-wide actions.</p>
                        </div>
                        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-8">
                            <LogView />
                        </div>
                    </div>
                )}
            </div>
        </div>
      </main>
    </div>
  );
}

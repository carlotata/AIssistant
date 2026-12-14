import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import {
   ChatIcon,
   GridIcon,
   ListChecksIcon,
   TrendUpIcon,
   UsersIcon,
} from "../icons/dashboard-icons";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import type { DashboardTab } from "@/types/dashboard";

type DashboardHeaderProps = {
   tabs: DashboardTab[];
   activeTabId: string;
   onTabChange: (tabId: string) => void;
};

function TabIcon({ icon }: Pick<DashboardTab, "icon">) {
   const className = "h-4 w-4";

   if (icon === "dashboard") {
      return <GridIcon className={className} />;
   }

   if (icon === "chat") {
      return <ChatIcon className={className} />;
   }

   if (icon === "quiz") {
      return <ListChecksIcon className={className} />;
   }

   if (icon === "users") {
      return <UsersIcon className={className} />;
   }

   return <TrendUpIcon className={className} />;
}

export function DashboardHeader({
   tabs,
   activeTabId,
   onTabChange,
}: DashboardHeaderProps) {
   const { user, logout } = useAuth();
   const router = useRouter();
   const [menuOpen, setMenuOpen] = useState(false);
   const menuRef = useRef<HTMLDivElement>(null);

   useEffect(() => {
      function handleClickOutside(event: MouseEvent) {
         if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
            setMenuOpen(false);
         }
      }
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
         document.removeEventListener("mousedown", handleClickOutside);
      };
   }, []);

   const initials = user
      ? user.name
           .split(" ")
           .map((n) => n[0])
           .join("")
           .toUpperCase()
           .slice(0, 2)
      : "ST";

   async function handleLogout() {
      await logout();
      router.push("/login");
   }

   return (
      <header className="sticky top-0 z-50 border-b border-line bg-surface">
         <div className="mx-auto flex h-16 w-full max-w-350 items-center justify-between px-4 sm:px-8">
            <div className="flex items-center gap-8">
               <Logo size="md" />

               <nav
                  className="hidden items-center gap-1 rounded-xl bg-raised p-1 md:flex dark:bg-surface/50"
                  aria-label="Dashboard sections">
                  {tabs.map((tab) => {
                     const isActive = tab.id === activeTabId;

                     return (
                        <button
                           key={tab.id}
                           type="button"
                           onClick={() => onTabChange(tab.id)}
                           className={[
                              "relative inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors duration-150",
                              tab.id === activeTabId
                              ? "bg-accentfill text-onaccent shadow-[inset_0_-3px_0_0_var(--highlight)]"
                              : "text-ink2 hover:text-ink hover:bg-raised",
                           ].join(" ")}>
                           <TabIcon icon={tab.icon} />
                           <span>{tab.label}</span>
                        </button>
                     );
                  })}
               </nav>
            </div>

            <div className="relative" ref={menuRef}>
               <div className="flex items-center gap-4">
                  <ThemeToggle />
                  <button
                     type="button"
                     onClick={() => setMenuOpen(!menuOpen)}
                     className="flex items-center gap-3 rounded-lg border border-line bg-surface p-1.5 pr-4 transition-colors hover:bg-raised active:scale-[0.98]"
                     aria-label="Open profile">
                     <div className="grid h-9 w-9 place-items-center rounded-lg bg-accentfill text-sm font-medium text-onaccent">
                        {initials}
                     </div>
                     <div className="hidden flex-col items-start lg:flex">
                        <span className="text-sm font-medium text-ink">
                           {user?.name.split(" ")[0]}
                        </span>
                        <span className="text-xs text-muted">
                           {user?.role === "ADMIN" ? "Admin" : "Student"}
                        </span>
                     </div>
                  </button>
               </div>

               {menuOpen && (
                  <div className="absolute right-0 mt-3 w-72 origin-top-right overflow-hidden rounded-2xl border border-line2 bg-surface shadow-2xl ring-1 ring-black/5 animate-in fade-in slide-in-from-top-2 duration-150 dark:border-line2 dark:bg-surface">
                     <div className="bg-raised/50 p-6 dark:bg-raised/50">
                        <div className="flex items-center gap-4">
                           <div className="grid h-12 w-12 place-items-center rounded-2xl bg-accentfill text-lg font-medium text-onaccent">`n                              {initials}
                           </div>
                           <div className="min-w-0">
                              <p className="text-base font-medium text-ink truncate dark:text-ink">
                                 {user?.name}
                              </p>
                              <p className="text-xs font-medium text-muted truncate dark:text-ink2">
                                 {user?.email}
                              </p>
                           </div>
                        </div>
                     </div>
                     <div className="p-2">
                        <div className="my-1 border-t border-line2 dark:border-line2" />
                        <button
                           type="button"
                           onClick={handleLogout}
                           className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium text-neg transition-colors hover:bg-neg/10 hover:text-neg dark:hover:bg-neg/10">
                           <div className="grid h-8 w-8 place-items-center rounded-xl bg-neg/10 text-neg dark:bg-neg/20">
                              <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                              </svg>
                           </div>
                           Log Out
                        </button>
                     </div>
                  </div>
               )}
            </div>
         </div>
      </header>
   );
}


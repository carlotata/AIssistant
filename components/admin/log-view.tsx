"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

interface SystemLog {
  id: number;
  action: string;
  createdAt: string;
  user?: { name: string; email: string } | null;
}

export function LogView({ userId }: { userId?: number }) {
  const [filter, setFilter] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["logs", userId],
    queryFn: async () => {
      const url = userId ? `/admin/logs/${userId}` : "/admin/logs";
      const res = await apiFetch<{ logs: SystemLog[] }>(url);
      return res.logs;
    },
  });

  if (isLoading) return (
    <div className="flex items-center gap-3 p-4 text-sm text-muted" aria-busy="true">
      <LoaderCircle className="h-4 w-4 animate-spin text-accent" strokeWidth={1.5} />
      Loading logs
    </div>
  );

  const CATEGORIES = {
    AUTH: ["login", "logout", "registered", "logged"],
    CHAT: ["conversation", "message", "assistant"],
    SYSTEM: ["admin", "role", "created user", "deleted user", "deleted conversation"],
  };

  const filteredLogs = data?.filter(log => {
    const actionLower = log.action.toLowerCase();
    
    // Category Filter
    if (activeCategory) {
      const keywords = CATEGORIES[activeCategory as keyof typeof CATEGORIES];
      if (!keywords.some(k => actionLower.includes(k))) return false;
    }

    // Search Filter
    const searchStr = filter.toLowerCase();
    return (
      actionLower.includes(searchStr) ||
      log.user?.name.toLowerCase().includes(searchStr) ||
      log.user?.email.toLowerCase().includes(searchStr)
    );
  }) || [];

  return (
    <div className="space-y-3">
      {/* Header with Toggle */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted">
          {filteredLogs.length} records found
        </span>
        {(filter || activeCategory) && (
          <button
            type="button"
            onClick={() => { setActiveCategory(null); setFilter(""); }}
            className="min-h-11 rounded-lg border border-line2 bg-surface px-3 text-xs font-medium text-ink2 transition-colors duration-150 hover:bg-raised active:scale-[0.98]">
            Clear filters
          </button>
        )}
      </div>

      {/* Filter Section (Toggleable) */}
      {(
        <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
          {/* Quick Filter Chips */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: null, label: 'All' },
              { id: 'AUTH', label: 'Auth' },
              { id: 'CHAT', label: 'AI chat' },
              { id: 'SYSTEM', label: 'System' }
            ].map((cat) => (
              <button
                key={cat.label}
                onClick={() => setActiveCategory(cat.id)}
                aria-pressed={activeCategory === cat.id} className={`min-h-11 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-150 ${
                  activeCategory === cat.id 
                    ? 'bg-accentsoft text-accent ring-1 ring-accent/50' 
                    : 'bg-bg text-muted hover:text-ink2'
                }`}>
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative group">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              aria-label="Search logs" placeholder="Search"
              className="w-full rounded-lg bg-bg px-9 py-2 text-xs text-ink border border-line outline-none focus:border-accent transition-colors placeholder:text-muted"
            />
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        {filteredLogs.length === 0 ? (
          <div className="text-muted p-4  text-center">No logs match these filters.</div>
        ) : (
          filteredLogs.map((log) => (
            <div key={log.id} className="flex flex-col sm:flex-row sm:items-start justify-between bg-surface/50 p-3 rounded-lg text-xs gap-2 border border-line">
              <div className="min-w-0 flex-1">
                <p className="text-ink2 font-medium wrap-break-word">{log.action}</p>
                {log.user && (
                  <p className="text-muted mt-0.5 break-all">
                    {log.user.name} • {log.user.email}
                  </p>
                )}
              </div>
              <div className="text-muted shrink-0 tabular-nums text-xs sm:text-right">
                {new Date(log.createdAt).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

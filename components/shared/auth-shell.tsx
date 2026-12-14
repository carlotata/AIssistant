import type { ReactNode } from "react";
import { Logo } from "./logo";
import { ProductPreview } from "./product-preview";
import { ThemeToggle } from "./theme-toggle";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-bg lg:grid-cols-[1fr_560px]">
      {/* Visual panel, desktop only */}
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-line bg-bg p-10 lg:flex xl:p-14">
        <Logo size="md" />
        <div className="mx-auto w-full max-w-lg">
          <ProductPreview />
        </div>
        <div>
          <p className="font-display text-3xl font-medium leading-tight text-ink xl:text-4xl">
            Turn lectures into mastery.
          </p>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-ink2">
            Answers from your files, quizzes from your topics, and a quiet record of what sticks.
          </p>
        </div>
      </aside>

      {/* Form column */}
      <main className="flex flex-col px-6 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo size="md" className="lg:hidden" />
          <span className="lg:hidden"><ThemeToggle /></span>
        </div>
        <p className="mt-6 max-w-sm text-sm leading-relaxed text-ink2 lg:hidden">Answers from your files, quizzes from your topics — mastery by topic.</p>
        <div className="flex flex-1 items-start justify-center py-8 lg:items-center lg:py-12">
          <div className="w-full max-w-md">{children}</div>
        </div>
        <p className="text-center text-xs text-muted lg:text-left">
          AIssistant — study from your own files
        </p>
      </main>
    </div>
  );
}

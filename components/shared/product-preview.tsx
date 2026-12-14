import { FileText } from "lucide-react";

export function ProductPreview() {
  return (
    <>
      <p className="sr-only">
        Example preview: a student asks a question about an uploaded lecture PDF, gets an answer with the key phrase highlighted, and sees quiz mastery at 84 percent.
      </p>
      <div aria-hidden="true" data-preview-window className="overflow-hidden rounded-2xl border border-line2 bg-surface shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
        {/* Window bar */}
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <span className="text-xs font-medium text-muted">Example preview</span>
          <span className="font-mono text-xs text-muted">Week 12</span>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          {/* Attachment */}
          <div data-pp="attach" className="flex items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-raised text-ink2">
              <FileText className="h-4.5 w-4.5" strokeWidth={1.5} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-ink">Cellular respiration.pdf</span>
              <span className="block text-xs text-muted">Lecture 4 · 18 pages</span>
            </span>
            <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-pos" />
              Ready
            </span>
          </div>

          {/* Question */}
          <div data-pp="question" className="ml-auto w-fit max-w-[85%] rounded-xl rounded-br-sm bg-accentfill px-4 py-3 text-sm text-onaccent">
            What does the electron transport chain do?
          </div>

          {/* Answer */}
          <div data-pp="answer">
            <p className="text-xs text-muted">Answer from your file</p>
            <p className="mt-2 text-sm leading-relaxed text-ink2">
              It moves electrons from NADH and FADH2 to oxygen,{" "}
              <span
                data-pp="highlight"
                className="text-ink"
                style={{
                  backgroundImage: "linear-gradient(var(--highlight), var(--highlight))",
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "0 88%",
                  backgroundSize: "100% 38%",
                }}
              >
                pumping protons
              </span>{" "}
              across the inner membrane so ATP synthase can form ATP.
            </p>
          </div>

          {/* Quiz mastery */}
          <div className="rounded-xl border border-line bg-raised/60 p-4">
            <div className="flex items-baseline justify-between">
              <p className="text-sm font-medium text-ink">Cellular respiration quiz</p>
              <p className="text-sm font-medium tabular-nums text-accent"><span data-pp="percent">84%</span></p>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-sm bg-surface">
              <div data-pp="bar" className="h-full w-[84%] origin-left rounded-sm bg-highlight" />
            </div>
            <p className="mt-2 text-xs text-muted">12 of 14 correct · mastery by topic</p>
          </div>
        </div>
      </div>
    </>
  );
}

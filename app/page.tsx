"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, FileText, ListChecks, MessageSquare, TrendingUp } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Logo } from "@/components/shared/logo";
import { ProductPreview } from "@/components/shared/product-preview";

const STEPS = [
  {
    n: "01",
    title: "Attach the material",
    body: "Upload a lecture PDF or slide deck. The text is extracted and kept with your chat, ready to ask about.",
  },
  {
    n: "02",
    title: "Ask, then quiz",
    body: "Answers come from your files, and quizzes are built from the topics in them — not generic trivia.",
  },
  {
    n: "03",
    title: "Track what sticks",
    body: "Every quiz updates your mastery by topic, so weak spots stay visible until they aren't.",
  },
];

const FEATURES = [
  {
    icon: FileText,
    title: "Files first",
    body: "PDF and PPTX uploads stay attached to the conversation they belong to.",
  },
  {
    icon: MessageSquare,
    title: "Answers in context",
    body: "Ask follow-ups about a specific page or slide without re-uploading.",
  },
  {
    icon: ListChecks,
    title: "Quizzes that adapt",
    body: "Easy, medium, and hard sets drawn from your material, scored by topic.",
  },
  {
    icon: TrendingUp,
    title: "Mastery by topic",
    body: "A quiet record of accuracy and study time, lesson by lesson.",
  },
];

export default function RootPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (user) {
        router.replace(user.role === "ADMIN" ? "/admin" : "/dashboard");
      }
    }
  }, [user, loading, router]);

  if (loading || user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-accent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg text-ink">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-line bg-surface/80 backdrop-blur-sm">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
          <Logo size="md" />
          <nav className="hidden items-center gap-8 text-sm text-ink2 md:flex" aria-label="Sections">
            <a href="#how" className="transition-colors duration-150 hover:text-ink">How it works</a>
            <a href="#features" className="transition-colors duration-150 hover:text-ink">Features</a>
          </nav>
          <div className="flex items-center gap-6">
            <Link href="/login" className="text-sm font-medium text-ink2 transition-colors duration-150 hover:text-ink">
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-accentfill px-4 py-2 text-sm font-medium text-onaccent transition-colors duration-150 hover:bg-accentfill/90 active:scale-[0.98]"
            >
              Create account
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 pb-20 pt-16 lg:grid-cols-12 lg:pb-28 lg:pt-24">
        <div className="animate-rise lg:col-span-5">
          <h1 className="font-display text-5xl font-medium leading-[1.05] tracking-[-0.01em] text-ink lg:text-6xl">
            Study from your own files. See what{" "}
            <span className="shadow-[inset_0_-0.22em_0_0_var(--highlight)]">sticks</span>.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink2">
            AIssistant turns your lectures, PDFs, and slides into answers and practice
            quizzes — then shows, topic by topic, what you have actually mastered.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-accentfill px-6 py-3.5 text-sm font-medium text-onaccent transition-colors duration-150 hover:bg-accentfill/90 active:scale-[0.98]"
            >
              Create account
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-line2 bg-surface px-6 py-3.5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-raised active:scale-[0.98]"
            >
              Sign in
            </Link>
          </div>
          <p className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
            <span>PDF and PPTX uploads</span>
            <span aria-hidden="true">·</span>
            <span>Quizzes from your topics</span>
            <span aria-hidden="true">·</span>
            <span>Web search when you need it</span>
          </p>
        </div>
        <div className="animate-rise lg:col-span-7" style={{ animationDelay: "120ms" }}>
          <ProductPreview />
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-y border-line bg-surface">
        <div className="mx-auto w-full max-w-6xl px-6 py-20 lg:py-24">
          <h2 className="font-display text-3xl font-medium text-ink lg:text-4xl">
            From file to mastery in three steps
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="rounded-2xl border border-line bg-bg p-6">
                <p className="font-display text-xl text-accent">{s.n}</p>
                <h3 className="mt-4 text-lg font-medium text-ink">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink2">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto w-full max-w-6xl px-6 py-20 lg:py-24">
        <h2 className="font-display text-3xl font-medium text-ink lg:text-4xl">
          Built for study, not chat
        </h2>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-2xl border border-line bg-surface p-6">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-raised text-ink2">
                <f.icon className="h-5 w-5" strokeWidth={1.5} />
              </span>
              <h3 className="mt-4 text-base font-medium text-ink">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink2">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto w-full max-w-6xl px-6 pb-24">
        <div className="flex flex-col gap-8 rounded-2xl border border-line bg-surface p-8 lg:flex-row lg:items-center lg:justify-between lg:p-12">
          <div>
            <h2 className="font-display text-3xl font-medium text-ink lg:text-4xl">
              Start with one lecture.
            </h2>
            <p className="mt-3 text-base text-ink2">
              Upload a file, ask one question, take one quiz.
            </p>
          </div>
          <Link
            href="/register"
            className="inline-flex w-fit items-center gap-2 rounded-lg bg-accentfill px-6 py-3.5 text-sm font-medium text-onaccent transition-colors duration-150 hover:bg-accentfill/90 active:scale-[0.98]"
          >
            Create account
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8">
          <div className="flex items-center gap-3">
            <Logo size="sm" />
            <span className="text-sm text-muted">Study from your own files.</span>
          </div>
          <div className="flex items-center gap-6 text-sm">
            <Link href="/login" className="text-ink2 transition-colors duration-150 hover:text-ink">Sign in</Link>
            <Link href="/register" className="text-ink2 transition-colors duration-150 hover:text-ink">Create account</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

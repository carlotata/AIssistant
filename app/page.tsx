"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, FileText, ListChecks, MessageSquare, TrendingUp } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useAuth } from "@/lib/auth-context";
import { Logo } from "@/components/shared/logo";
import { PageLoading } from "@/components/shared/page-loading";
import { ProductPreview } from "@/components/shared/product-preview";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { prefersReducedMotion } from "@/lib/motion";

const STEPS = [
  {
    n: "01",
    title: "Attach the material",
    body: "Upload a lecture PDF or slide deck. The text is extracted and kept with your chat.",
  },
  {
    n: "02",
    title: "Ask, then quiz",
    body: "Answers come from your files, and quizzes are built from the topics in them rather than generic trivia sets.",
  },
  {
    n: "03",
    title: "Track what sticks",
    body: "Every quiz updates mastery by topic, so weak spots stay visible until they clear.",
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
    body: "Ask follow-ups about a specific page or slide — the file stays in context.",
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
  const scopeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loading && user) {
      router.replace(user.role === "ADMIN" ? "/admin" : "/dashboard");
    }
  }, [user, loading, router]);

  // Focal motion: the preview assembles like a study moment — file in,
  // question asked, answer highlighted, mastery bar filled. One authored
  // sequence; the rest of the page stays still.
  useEffect(() => {
    if (loading || user || !scopeRef.current || prefersReducedMotion()) return;
    gsap.registerPlugin(ScrollTrigger);

    const pctStart = scopeRef.current?.querySelector("[data-pp='percent']");
    if (pctStart) pctStart.textContent = "0%";

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-hero] > *", { y: 24, opacity: 0, duration: 0.7, stagger: 0.09 })
        .from("[data-preview-window]", { y: 28, opacity: 0, duration: 0.6 }, "-=0.45")
        .from("[data-pp='attach']", { x: -16, opacity: 0, duration: 0.4 }, "-=0.25")
        .from("[data-pp='question']", { x: 16, opacity: 0, duration: 0.4 }, "-=0.15")
        .from("[data-pp='answer']", { y: 10, opacity: 0, duration: 0.45 }, "-=0.15")
        .fromTo(
          "[data-pp='highlight']",
          { backgroundSize: "0% 38%" },
          { backgroundSize: "100% 38%", duration: 0.5, ease: "power2.inOut" },
          "-=0.1",
        );

      const pct = { v: 0 };
      const pctEl = scopeRef.current?.querySelector("[data-pp='percent']");
      tl.fromTo("[data-pp='bar']", { scaleX: 0 }, { scaleX: 1, duration: 0.8 }, "-=0.2")
        .to(pct, {
          v: 84,
          duration: 0.8,
          ease: "power3.out",
          onUpdate: () => {
            if (pctEl) pctEl.textContent = `${Math.round(pct.v)}%`;
          },
        }, "<");

      gsap.fromTo(
        "[data-steps-line]",
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-steps]", start: "top 78%", once: true },
        },
      );
      gsap.from("[data-feature-row]", {
        y: 16,
        opacity: 0,
        duration: 0.5,
        ease: "power3.out",
        stagger: 0.08,
        scrollTrigger: { trigger: "[data-features]", start: "top 78%", once: true },
      });
    }, scopeRef);

    return () => ctx.revert();
  }, [loading, user]);

  if (loading || user) {
    return <PageLoading />;
  }

  return (
    <div ref={scopeRef} className="min-h-screen bg-bg text-ink">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-line bg-surface">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
          <Logo size="md" />
          <nav className="hidden items-center gap-8 text-sm text-ink2 md:flex" aria-label="Sections">
            <a href="#how" className="transition-colors duration-150 hover:text-ink">How it works</a>
            <a href="#features" className="transition-colors duration-150 hover:text-ink">Features</a>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hidden text-sm font-medium text-ink2 transition-colors duration-150 hover:text-ink sm:inline">
              Sign in
            </Link>
            <ThemeToggle />
            <Link
              href="/register"
              className="inline-flex min-h-11 items-center rounded-lg bg-accentfill px-4 py-2 text-sm font-medium text-onaccent transition-colors duration-150 hover:bg-accentfill/90 active:scale-[0.98]"
            >
              Create account
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 pb-20 pt-16 lg:grid-cols-12 lg:pb-28 lg:pt-24">
        <div data-hero className="lg:col-span-5">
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
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accentfill px-6 py-3.5 text-sm font-medium text-onaccent transition-colors duration-150 hover:bg-accentfill/90 active:scale-[0.98]"
            >
              Create account
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center rounded-lg border border-line2 bg-surface px-6 py-3.5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-raised active:scale-[0.98]"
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
        <div className="lg:col-span-7">
          <ProductPreview />
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-y border-line bg-surface">
        <div data-steps className="mx-auto w-full max-w-6xl px-6 py-20 lg:py-24">
          <h2 className="font-display text-3xl font-medium text-ink lg:text-4xl">
            From file to mastery in three steps
          </h2>
          <div className="mt-10 h-px w-full bg-line" aria-hidden="true">
            <div data-steps-line className="h-full w-full origin-left bg-highlight" />
          </div>
          <div className="mt-10 grid gap-10 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n}>
                <p className="font-display text-2xl text-accent">{s.n}</p>
                <h3 className="mt-4 text-lg font-medium text-ink">{s.title}</h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink2 [text-wrap:pretty]">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto w-full max-w-6xl px-6 py-20 lg:py-24">
        <div data-features>
          <h2 className="font-display text-3xl font-medium text-ink lg:text-4xl">
            Built for study, not chat
          </h2>
          <ul className="mt-12 divide-y divide-line border-y border-line">
            {FEATURES.map((f) => (
              <li key={f.title} data-feature-row className="flex gap-5 py-6">
                <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-raised text-ink2">
                  <f.icon className="h-5 w-5" strokeWidth={1.5} />
                </span>
                <div>
                  <h3 className="text-base font-medium text-ink">{f.title}</h3>
                  <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink2 [text-wrap:pretty]">{f.body}</p>
                </div>
              </li>
            ))}
          </ul>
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
            className="inline-flex min-h-11 w-fit items-center gap-2 rounded-lg bg-accentfill px-6 py-3.5 text-sm font-medium text-onaccent transition-colors duration-150 hover:bg-accentfill/90 active:scale-[0.98]"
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
            <a href="#how" className="text-ink2 transition-colors duration-150 hover:text-ink">How it works</a>
            <Link href="/login" className="text-ink2 transition-colors duration-150 hover:text-ink">Sign in</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

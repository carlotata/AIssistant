# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: university students studying their own course material (uploaded lecture PDFs, slide decks, and documents). They arrive with files in hand and a study goal — understand this topic, be ready for the quiz or exam. Secondary: admins who manage student accounts and review system activity logs.

## Product Purpose

AIssistant turns a student's uploaded files into answers, practice quizzes, and a visible record of mastery by topic. Success means the student can prove what they know: quiz accuracy and completed topics tracked per subject, not just questions answered.

## Positioning

Files-first is the mechanism a neighboring product cannot truthfully copy: answers and quizzes are generated from the student's own uploaded material (PDF/PPTX extraction, with web search as support), and mastery is tracked per topic. It is a study system built around the student's files, not a generic chatbot.

## Operating Context

Core loop: attach files (PDF/PPTX) → ask questions in chat with those files in context → generate a quiz from the topic → review scored results → watch mastery and study time accumulate by topic. Surfaces: public landing page, sign-in/register, student dashboard (home, chat, quiz, progress), and an admin console (user management, activity logs). Frontend runs on Vercel, backend API on Render.

## Capabilities and Constraints

- Confirmed: file upload with PDF/PPTX text extraction, chat with attachment context and optional live web search, quizzes at easy/medium/hard drawn from topics, per-topic mastery and study-time tracking (session heartbeats), student/admin roles, light theme by default with a working dark theme.
- Constraints: landing and auth must stay honest — no invented testimonials, user counts, or pricing claims (none exist). Email verification and password reset are **not** built yet (schema prep exists locally on the backend only; no endpoints, mailer, or pages) — undecided, do not design as if live.
- Voice in UI copy: plain and quiet — sentence case, no exclamation marks, no greeting headlines (titles name the context).

## Brand Commitments

- Name: AIssistant. Wordmark and notebook-with-highlight mark (see `DESIGN.md` to be captured by `document`).
- Identity confirmed by the owner: warm paper-and-ink world, amber highlighter accent, quiet chrome with richness in content. Future design work preserves this identity unless the owner redirects it.
- Personality: quiet, studious, exact.

## Evidence on Hand

- Working product itself (landing, auth, dashboard, admin) and internal study data (quiz scores, mastery, study minutes) — the only proof assets. The landing product preview is a coded mock of the real dashboard patterns, not a screenshot.
- Absences not to fabricate: testimonials, user counts, institutional logos, pricing, benchmarks.

## Product Principles

1. The student's files are the source of truth; generic knowledge supports, never replaces, them.
2. Prove mastery, don't just answer — every study action should leave a visible record.
3. Quiet chrome, rich content: color and motion concentrate in answers, quizzes, and data.
4. Accessible by default (WCAG 2.2 AA) without making the interface feel clinical.

## Accessibility & Inclusion

Target: WCAG 2.2 AA (confirmed). Includes contrast, visible focus, keyboard operation, reduced-motion support, and legible small text.

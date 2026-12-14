---
name: AIssistant
description: "Paper-and-ink study system — quiet chrome, rich annotated content"
colors:
  highlighter-amber: "#b45309"
  highlighter-amber-deep: "#92400e"
  highlighter-stroke: "#e9a33b"
  paper: "#f7f4ee"
  card: "#fdfbf7"
  raised: "#efe9df"
  press: "#e6ddcd"
  ink: "#1f1b16"
  ink-secondary: "#5e554a"
  ink-muted: "#6d6353"
  positive: "#16a34a"
  negative: "#dc2626"
typography:
  display:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "3.75rem"
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "2.25rem"
    fontWeight: 500
    lineHeight: 1.15
  title:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 500
    lineHeight: 1.2
  body:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.25
  meta-mono:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.33
rounded:
  sm: "4px"
  md: "8px"
  lg: "12px"
  xl: "16px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  section: "96px"
components:
  button-primary:
    backgroundColor: "{colors.highlighter-amber}"
    textColor: "#ffffff"
    rounded: "{rounded.md}"
    padding: "0 24px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "#b45309e6"
  button-secondary:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 24px"
    height: "48px"
  input:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "24px"
---

# Design System: AIssistant

## Overview

**Creative North Star: "The Margin Notebook"**

AIssistant looks like a well-kept notebook on a study desk: warm paper surfaces, graphite ink text, and one amber highlighter that marks what matters. The chrome stays quiet — navigation, buttons, and labels sit in tinted neutrals — while the richness lives in the content: an answer with the key phrase highlighted, a quiz score, a mastery bar.

The system is light-first (warm paper) with a full dark theme (warm graphite, #161513 page / #1c1a18 card / #efe9de ink) driven by the same semantic tokens. Nothing glows, nothing is frosted glass, and no surface carries a hue gradient. Every screen should feel like it could only belong to a student studying from their own files.

Confirmed anti-references: purple-to-blue gradients, gradient text, blurred color blobs, glassmorphism cards, glowing pills and badges, emoji iconography, greeting headlines, and exclamation-heavy UI copy.

**Key Characteristics:**
- Warm paper/ink neutrals; surfaces never read as a color of their own
- One amber accent reserved for the primary action, the active section, and the one key figure
- The highlighter stroke is the signature detail, used sparingly and consistently
- Serif display type for headlines only; Geist for all interface text; Geist Mono for meta figures
- Flat tonal depth: surface steps and hairlines, shadows rare

## Colors

A warm, low-saturation paper ramp carries every surface; amber appears only where it means something.

### Primary
- **Highlighter Amber** (#b45309): primary button fill and the one key figure per screen. Text on it is white (light theme) or ink on the dark theme's off-white fill (#efe9de), per token.
- **Highlighter Amber Deep** (#92400e): accent used as text or ink on light surfaces, where it meets AA contrast.
- **Highlighter Stroke** (#e9a33b): decorative only — the signature underline/highlight stroke. Never text, never a fill behind body copy.

### Neutral
- **Paper** (#f7f4ee): page background (light). Dark equivalent: warm graphite #161513.
- **Card** (#fdfbf7): raised surfaces, panels, menus. Dark: #1c1a18.
- **Raised** (#efe9df): inputs, chips, active rows, hover steps. Dark: #262421.
- **Press** (#e6ddcd): one step beyond raised for pressed/hover-down states. Dark: #2f2b28.
- **Ink** (#1f1b16): primary text. **Ink Secondary** (#5e554a): body-secondary and labels. **Ink Muted** (#6d6353): meta and captions only, held near 4.5:1.
- **Hairlines:** ink at 8% (standard) and 16% (strong) opacity — borders are always hairlines from the ink ramp, never colored.

### Semantic
- **Positive** (#16a34a light / #4cc38a dark) and **Negative** (#dc2626 / #e5484d): carry meaning only (correct, ready, destructive), toned to sit inside the ramp.

### Named Rules
**The One Accent Rule.** Amber marks the primary action, the selection, and one key figure per screen. If everything is amber, nothing is.
**The Highlighter Rule.** The amber stroke appears only in content — under one highlighted phrase or hero word, swept in like a marker. One stroke per view, never decoration, and never as a side-bar on a rounded box.

## Typography

**Fonts:** Newsreader (display serif), Geist (interface), Geist Mono (figures/meta). Geist is the precise, calm workhorse; Newsreader is reserved for large headlines where it supplies the notebook's editorial voice; Geist Mono carries counts, weeks, and meta labels with tabular figures.

### Hierarchy
- **Display** (Newsreader 500, 3.75rem/1.05, -0.01em): landing hero headline only.
- **Headline** (Newsreader 500, 2.25rem/1.15): section headings on marketing and auth surfaces.
- **Title** (Geist 500, 1.25rem/1.2): page titles and card headings.
- **Body** (Geist 400, 0.875rem/1.5): interface text, answers, descriptions. Long-form paragraphs use 1rem–1.125rem at relaxed leading.
- **Label** (Geist 500, 0.875rem/1.25): form labels, nav items, buttons — always sentence case.
- **Meta Mono** (Geist Mono 400, 0.75rem): counts, dates, week markers; always tabular where numbers align.

**The Serif Rule.** Newsreader appears at display sizes only — never labels, buttons, body text, or data.

## Layout

- Marketing container: max 1152px (72rem) with 24px gutters; app container: max 1280px (80rem), fluid within.
- App shell: 288px sidebar on large screens (off-canvas below), 64px header, page padding 24–32px.
- Spacing rhythm: 4px base scale (4/8/12/16/20/24/32/40/48/64/96). Related items sit 8–16px apart; groups 24px; sections 80–128px. Navigation rows are 36–40px tall with the section label closer to its own items than to the group above.
- Landing hero is an asymmetric split (text 5fr, product preview 7fr), vertically centered; everything stacks in reading order on mobile with the visual after the actions.
- Auth is a split shell: form column (max 448px) beside a visual panel (preview card + serif headline) on large screens; single column on mobile.

## Elevation & Depth

Flat tonal layering does the work: page → card → raised → press steps plus ink hairlines separate every surface. Shadows are rare and functional.

**Shadow Vocabulary:**
- Preview/floating (`0 8px 24px rgba(0,0,0,0.06)`): the product preview window and other objects floating over a page.
- Modal (`0 25px 50px -12px rgba(0,0,0,0.25)`): dialogs only.
- Small (`0 1px 2px rgba(0,0,0,0.05)`): stat cards and similar raised tiles, used sparingly.

**The Flat Tonal Rule.** Depth comes from surface steps and hairlines. A shadow that appears on flat content is decoration and should be removed.

## Shapes

- Radius by role: 4px micro (keycaps, bars), 8px controls and inputs, 12px cards, 16px panels/modals/windows.
- **The Nested Radius Rule.** Inner radius = outer radius minus the padding between them, never below 4px.
- Full pills are reserved for dots, progress bars, and avatars — never buttons, cards, or badges.
- Borders are 1px hairlines (ink 8–16%); focus is an accent border plus a 2px accent ring at 20%.

## Components

**Primary Button** — the one amber fill per view. 48px tall, 8px radius, 24px side padding, medium sentence-case label. Hover: fill at 90% opacity. Active: scale 0.98. Disabled: 50% opacity. On dark themes the fill becomes off-white with ink text and amber shrinks to smaller marks.

**Secondary Button** — card surface with a strong hairline border and ink text; hover steps to raised. Used for the single secondary action beside a primary.

**Inputs** — raised fill, strong hairline, 8px radius, 12px vertical padding. Focus: amber-deep border + soft accent ring. Labels are sentence-case 14px medium above the field; helper text is 12px muted below. Errors announce via `role="alert"`; password visibility is a labelled icon button with a Caps Lock hint.

**Cards** — card surface, hairline border, 16px radius, 24px padding. Stat cards are number-first (label, figure tabular, one quiet subline); icon tiles are raised with ink-secondary glyphs — icons never carry their own colors.

**Navigation** — quiet rows; the active item is a full accent tint (accent-soft fill, accent text, inset accent ring) in sidebars, or the solid accent fill in header tabs. Inactive items use ink-secondary, hover to ink on raised.

**Chips and Tags** — attachment chips (raised, file icon, truncated name, status dot in positive), difficulty chips (semantic fills only when selected: positive / accent-soft / negative), all 8px radius, never glowing pills.

**Signature Component: ProductPreview** — the coded dashboard window (attachment, question, highlighted answer, mastery bar with animated fill). It is the visual moment on landing and auth surfaces; the mastery bar animates `transform: scaleX` on mount.

## Do's and Don'ts

### Do:
- Do build every surface from the paper/ink token ramp, light or dark, and keep backgrounds near-neutral.
- Do reserve Highlighter Amber for the primary action, active section, and one key figure.
- Do use the highlighter stroke exactly once per view, in content: one highlighted phrase or word.
- Do set headlines in Newsreader and everything else in Geist; figures in tabular Geist Mono where they align.
- Do write labels and buttons sentence case, without trailing periods or exclamation marks.
- Do animate transform and opacity only, 150–600ms on one ease-out curve, and honor `prefers-reduced-motion`.

### Don't:
- Don't use hue gradients, gradient text, colored glows/shadows, blurred blobs, or frosted glass anywhere.
- Don't use emoji as icons, sparkle motifs for AI, or icons in multiple sizes/colors.
- Don't set labels in uppercase with wide tracking, or body text below 12px.
- Don't use weight above 600 for hierarchy — size and color roles carry it.
- Don't add pills for counts, plans, or status; use quiet mono text or a status dot.
- Don't invent testimonials, numbers, or claims on marketing surfaces.

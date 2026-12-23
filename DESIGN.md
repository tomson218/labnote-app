---
name: labnote.
description: A private lab notebook at night — dark glass, ivory numbers, a rose accent.
colors:
  night-ink: 'oklch(0.13 0.008 270)'
  ivory: 'oklch(0.95 0.01 80)'
  smoked-glass: 'oklch(0.17 0.01 275)'
  rose-lipstick: 'oklch(0.76 0.11 5)'
  rose-ink: 'oklch(0.16 0.02 350)'
  graphite: 'oklch(0.24 0.015 280)'
  ash: 'oklch(0.22 0.01 275)'
  pewter: 'oklch(0.7 0.015 280)'
  champagne: 'oklch(0.85 0.06 75)'
  champagne-ink: 'oklch(0.18 0.02 60)'
  warning-red: 'oklch(0.65 0.2 22)'
  hairline: 'oklch(1 0 0 / 9%)'
  field-line: 'oklch(1 0 0 / 12%)'
  flag-low: 'oklch(0.75 0.11 235)'
  flag-high: 'oklch(0.74 0.16 38)'
  flag-normal: 'oklch(0.8 0.1 160)'
  chart-line: 'oklch(0.88 0.02 80)'
  chart-low: 'oklch(0.62 0.14 250)'
  chart-high: 'oklch(0.65 0.19 22)'
typography:
  display:
    fontFamily: 'Cormorant Garamond, ui-serif, Georgia, serif'
    fontSize: '3rem'
    fontWeight: 500
    lineHeight: 1
    letterSpacing: '-0.025em'
  headline:
    fontFamily: 'Cormorant Garamond, ui-serif, Georgia, serif'
    fontSize: '2.25rem'
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: '-0.025em'
  title:
    fontFamily: 'Cormorant Garamond, ui-serif, Georgia, serif'
    fontSize: '1.5rem'
    fontWeight: 500
    lineHeight: 1.33
    letterSpacing: '-0.025em'
  brand:
    fontFamily: 'Cormorant Garamond, ui-serif, Georgia, serif'
    fontSize: '1.875rem'
    fontWeight: 600
    lineHeight: 1.2
  body:
    fontFamily: 'Inter Variable, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.5
  body-small:
    fontFamily: 'Inter Variable, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 400
    lineHeight: 1.43
  eyebrow:
    fontFamily: 'Inter Variable, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.75rem'
    fontWeight: 500
    lineHeight: 1.33
    letterSpacing: '0.25em'
  numeric:
    fontFamily: 'Inter Variable, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 400
    lineHeight: 1.43
    fontFeature: 'tnum'
rounded:
  sm: 'calc(0.9rem - 4px)'
  md: 'calc(0.9rem - 2px)'
  lg: '0.9rem'
  xl: 'calc(0.9rem + 4px)'
  pill: '9999px'
spacing:
  xs: '8px'
  sm: '12px'
  md: '20px'
  lg: '24px'
  xl: '32px'
  hero: '40px'
components:
  button-primary:
    backgroundColor: '{colors.rose-lipstick}'
    textColor: '{colors.rose-ink}'
    typography: '{typography.body-small}'
    rounded: '{rounded.md}'
    padding: '8px 16px'
    height: '36px'
  button-primary-large:
    backgroundColor: '{colors.rose-lipstick}'
    textColor: '{colors.rose-ink}'
    rounded: '{rounded.md}'
    padding: '0 24px'
    height: '40px'
  button-secondary:
    backgroundColor: '{colors.graphite}'
    textColor: '{colors.ivory}'
    rounded: '{rounded.md}'
    padding: '8px 16px'
    height: '36px'
  button-ghost-hover:
    backgroundColor: '{colors.champagne}'
    textColor: '{colors.champagne-ink}'
  nav-link:
    textColor: '{colors.pewter}'
    typography: '{typography.body-small}'
    rounded: '{rounded.pill}'
    padding: '6px 12px'
  nav-link-active:
    backgroundColor: '{colors.graphite}'
    textColor: '{colors.ivory}'
  surface:
    backgroundColor: '{colors.smoked-glass}'
    rounded: '{rounded.xl}'
    padding: '24px'
  stat-value:
    textColor: '{colors.ivory}'
    typography: '{typography.display}'
---

# Design System: labnote.

## Overview

**Creative North Star: "The Night Lab Notebook"**

A private notebook read by lamplight. The page is night ink with a faint blue-black and rose glow at its edges; on it sit panes of smoked glass that hold the user's numbers in ivory. Headings are set in an elegant serif, as if written by hand into a good notebook; every number is set in a clean sans with tabular figures, so values line up and can be trusted at a glance. One rose accent, like lipstick on a page, marks what you can act on and where you are.

The mood is calm, precise, warm and elegant. Calm: an out-of-range value is stated plainly with its direction and distance from the norm, never with alarm colours flooding the screen. Precise: numbers, ranges and flags lead; decoration never competes with a value. Warm: ivory instead of pure white, rose instead of clinical blue, plain human words. Elegant: serif display type, soft glass depth, generous space.

It rejects the clinical hospital-portal look (white, blue, dense grids of form fields) and the alarmed health-app look (red banners, warning icons everywhere). On paper it becomes a plain black-on-white document a doctor can read.

**Key Characteristics:**

- Dark night-ink canvas with two soft radial glows (rose top right, blue-black top left), fixed while scrolling.
- Smoked-glass surfaces with a diagonal sheen, a hairline border and a deep, soft drop shadow.
- Cormorant Garamond for headings, the brand and big stat numbers; Inter for everything you read or compare.
- A single rose accent for primary actions, the eyebrow and the brand's full stop.
- Eyebrows name a section of the app ("For your doctor", "Edit result"). A detail page that shows one record (a result) has no eyebrow: its title and date say what it is, with a back link above.
- Low / high / normal each have their own colour and always a second signal (label, ▲/▼, position on a meter).
- Print turns everything into black on white.

## Colors

A near-black, slightly blue canvas, warm ivory text and one rose accent; result flags are the only other saturated colours.

### Primary

- **Rose Lipstick** (oklch(0.76 0.11 5)): primary buttons, the eyebrow above page titles, the brand's full stop, focus rings (at 60%), the reading-progress bar. Text on it is **Rose Ink** (oklch(0.16 0.02 350)).

### Secondary

- **Champagne** (oklch(0.85 0.06 75)): hover fill for ghost and outline buttons, with **Champagne Ink** (oklch(0.18 0.02 60)) text. Used only as a hover response, never at rest.

### Neutral

- **Night Ink** (oklch(0.13 0.008 270)): the page background.
- **Smoked Glass** (oklch(0.17 0.01 275)): cards, popovers and every surface (shown at 80% with blur).
- **Graphite** (oklch(0.24 0.015 280)): secondary buttons and the active navigation pill.
- **Ash** (oklch(0.22 0.01 275)): muted fills, meter tracks, progress tracks.
- **Ivory** (oklch(0.95 0.01 80)): all primary text and numbers.
- **Pewter** (oklch(0.7 0.015 280)): secondary text, ledes, hints, inactive navigation, unknown flags.
- **Hairline** (white at 9%) for borders; **Field Line** (white at 12%) for inputs.
- **Warning Red** (oklch(0.65 0.2 22)): destructive buttons and form errors only.

### Result flags and charts

- **Flag Low** (oklch(0.75 0.11 235)), **Flag High** (oklch(0.74 0.16 38)), **Flag Normal** (oklch(0.8 0.1 160)): badges, the "beyond the norm" figure, comparison cells. Flag High sits at hue 38, well away from Rose Lipstick (hue 5), so a High badge next to the primary button never reads as the same colour.
- **Chart Low** (oklch(0.62 0.14 250)) and **Chart High** (oklch(0.65 0.19 22)): checked for colour-blind separation on the dark surface (ΔE 18.9). **Chart Line** (oklch(0.88 0.02 80)) for history; the normal band uses Flag Normal.

### Named Rules

**The One Rose Rule.** Rose Lipstick marks action and location only. If more than one or two rose elements compete on a screen, one of them is wrong.

**The Never Colour Alone Rule.** A flag colour always travels with a second signal: a word (low / high), a ▲/▼ marker, a position on a meter or a signed percentage. A screenshot in greyscale must still say which values are out of range.

**The Paper Rule.** Under `@media print` the palette becomes black on white with darker flag colours (low #1d5fa8, high #b3261e, normal #1e6b3a, accent #8a1f3d); glows, sheen, header, footer and meters disappear.

## Typography

**Display Font:** Cormorant Garamond (500, and 600 italic for the brand), with ui-serif and Georgia as fallback. A high-contrast book serif that gives headings a written, personal tone.
**Body Font:** Inter Variable, with ui-sans-serif and system-ui as fallback. Neutral and highly legible at small sizes; it carries all data.

Both fonts are self-hosted through `@fontsource`; no external font requests.

### Hierarchy

- **Display** (500, 3rem, line-height 1, tight tracking): page titles from the small breakpoint up and big stat numbers.
- **Headline** (500, 2.25rem): page titles on phones.
- **Title** (500, 1.5rem): section titles inside a page.
- **Brand** (600 italic, 1.875rem): the "labnote." wordmark only, its full stop in rose.
- **Body** (400, 1rem, line-height 1.5): running text; ledes are Pewter and limited to a readable measure (max-width: 65ch).
- **Body Small** (400, 0.875rem): navigation, tables, buttons, hints and errors.
- **Eyebrow** (500, 0.75rem, 0.25em tracking, uppercase, Rose Lipstick): the small label above a page title.
- **Numeric** (tabular figures, right-aligned): every value column, chart axis and stat, so digits line up.

**The Serif Speaks, The Sans Counts Rule.** Headings and the brand are serif; any number the user compares is sans with tabular figures. Never set a result value in Cormorant inside a table.

## Layout

- One centred column, max-width 72rem (`max-w-6xl`), side padding 20px on phones and 32px from 640px.
- Pages are a vertical stack with 32px between blocks and 64px of bottom space.
- Card grids: one column, two from 640px, three from 1024px, 16px gaps. Forms: one column, two from 640px, 20px gaps; label to control 8px.
- Surfaces pad 24px; the hero and the auth card pad 40px from 640px.
- Breakpoints follow Tailwind: 640 / 768 / 1024 / 1280px. Below 1280px the header collapses into a hamburger panel (itself a glass surface).
- Spacing follows a 4px base; the steps actually in use are 8, 12, 16, 20, 24, 32, 40px.

## Elevation & Depth

Depth comes from glass, not stacked shadows: every surface is the same height above the night canvas.

**Shadow Vocabulary:**

- **Glass drop** (`0 20px 60px -30px rgb(0 0 0 / 0.8)`): every surface (cards, stats, hero, forms, report sheet, header panel). Large, soft and offset downward so the pane seems to float.
- **Tooltip lift** (Tailwind `shadow-lg`): chart tooltips only.
- **Hairline press** (`shadow-xs`): outline buttons only.

Surfaces add `backdrop-filter: blur` and the **Sheen** (a 135° gradient: blue-black at 45% → transparent → rose at 18% → transparent), which reads as light on glossy black.

**The One Pane Rule.** Glass surfaces never nest inside each other. Inside a surface, group content with spacing, hairline dividers or a muted fill (Ash at 40%), not a second pane.

## Shapes

- Softly rounded throughout from one base radius (0.9rem): surfaces use xl (0.9rem + 4px), list frames use lg, buttons and inputs md (0.9rem − 2px), tooltips md.
- Pills (fully rounded) for navigation links, the language switch, range meters and progress bars.
- Borders are hairlines (white at 9%); no heavy outlines.
- Attachment thumbnails sit inside a rounded tile at a 3:4 ratio and are never cropped (`object-contain`).

## Components

### Buttons

Quiet, compact and rounded; only the primary one is coloured.

- **Primary:** Rose Lipstick fill, Rose Ink text, 36px high (40px for the large form-submit size), 16px side padding, md radius. Hover: fill at 90%.
- **Secondary:** Graphite fill, Ivory text. Hover: fill at 80%.
- **Outline:** Field Line border on a faint input fill. Hover: Champagne fill with Champagne Ink text.
- **Ghost:** no fill. Hover: Champagne at 50%.
- **Destructive:** Warning Red at 60% with white text.
- **Link:** Rose Lipstick text, underline on hover.
- **States:** focus-visible shows a 3px ring in the ring colour; disabled drops to 50% opacity and ignores the pointer; the submit button says "Saving…" while busy (`SubmitButton`).

### Inputs and fields

A field is a vertical stack: label, control, then a hint (0.75rem, Pewter) or an error (0.875rem, Warning Red, `role="alert"`). Inputs use the Field Line border and md radius; invalid inputs get a Warning Red border and ring. Value inputs accept digits and one decimal separator only.

### Navigation

Header: the italic serif brand on the left; navigation links as small Pewter text in pills, the active one filled with Graphite; an uppercase, widely tracked language switch. Below 1280px everything moves into a hamburger panel.

### Surfaces and cards

Every content block (stat, trend card, visit card, report sheet, explanation panel, empty state) is one glass surface with 24px padding. Stats pair a Display-size serif number with a Body Small Pewter label. Empty states centre their text with 56px of vertical padding.

### Signature components

- **Flag badge:** an outline badge in the flag colour with the flag's word: the only place that maps a flag to a colour (`flag-badge.tsx`).
- **Norm source:** a norm still equal to the catalogue's is a "general" one (`general-norms.ts`, derived, not stored). The result page tags those rows only when general and lab norms are mixed and otherwise says it once under the table; the report always tags them, because a doctor must never mistake a typical norm for the lab's.
- **Range scale:** 96px wide and 6px high: an Ash track, the norm drawn as a Flag Normal band (45%), the value as an ivory tick that turns Flag High or Flag Low outside the norm (`range-meter.tsx`). One-sided norms run to the edge. Hidden from screen readers and in print.
- **Trend chart:** a normal band in Flag Normal, dashed limits, a solid Chart Line history, a dashed projection, ▲/▼ markers for high/low, and a table toggle showing the same numbers.

## Do's and Don'ts

### Do:

- **Do** keep tokens in `:root` in `src/styles/app.css` and reusable looks as classes in `@layer components`; components use the classes.
- **Do** set every compared number with tabular figures, right-aligned (`.num`).
- **Do** pair every flag colour with a word, ▲/▼ or a signed percentage.
- **Do** put any control on a printable page in `.no-print`.
- **Do** use Rose Lipstick for the one primary action on a screen.
- **Do** write calm, factual labels: "12% above the norm", not "Danger".

### Don't:

- **Don't** nest a glass surface inside another; use spacing, dividers or Ash at 40%.
- **Don't** use pure white (#fff) or pure black for text or backgrounds on screen; use Ivory and Night Ink (pure colours are for print only).
- **Don't** flood a screen with Warning Red or Flag High; red marks a single value, a destructive button or an error message.
- **Don't** set data in Cormorant Garamond or headings in Inter.
- **Don't** add new hues outside the flag, chart and accent roles above.
- **Don't** load fonts from a CDN; self-host through `@fontsource`.

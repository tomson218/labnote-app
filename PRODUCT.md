# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Who judges it:** Labnote is a portfolio project. Its first audience is employers and recruiters who open the repository, the README screenshots or a running copy to judge the author's craft, so the product must hold up to a careful look on desktop and phone.
- **Who it is for, in the story it tells:** one person (in Poland, English or Polish) who gets blood work and other lab tests from different labs over the years, wants to see what is out of range and how values change, and takes that to their doctors. They use it at home to enter results and on a phone in the waiting room or at the visit.

## Product Purpose

A personal lab-results notebook. The user stores examination results, sees each value against its reference range (low / normal / high, and how far beyond the norm), follows trends per parameter, plans doctor visits with the examinations to discuss, and prints a report for the doctor. Success: the user understands their results without a doctor's vocabulary and arrives at a visit prepared; a reviewer sees a complete, careful product, not a demo.

## Positioning

- **Your data, your database:** results stay in the user's own MongoDB, never in a company cloud.
- **All labs in one place:** results from different labs (Diagnostyka, ALAB, …) side by side, with trends over years.
- **Ready for the doctor:** visits link the examinations to discuss; the report prints cleanly or saves as PDF.
- **Made for Polish lab reports:** reads pasted report text or a photo of a printed report (OCR in the browser), with Polish names, units and decimal commas.

## Operating Context

- Results arrive as printed or PDF lab reports; the user pastes their text, photographs them, or types values by hand.
- Doctor visits: planned ahead, notes written before and after, a printed report handed over.
- Used on desktop for entry and review, on a phone around visits.

## Capabilities and Constraints

- Results: manual entry, text import, photo import (OCR, no AI), photo kept as an attachment, edit and delete.
- Catalogue of common Polish tests (two blood counts: basic `MORF` and 5-diff `MORF5`); reference ranges are generic and the range printed on the user's report wins.
- Trends: chart and table per parameter, a straight-line projection, a watch list of values out of or leaving their range. The projection is a line, not a health prediction, and the page says so.
- Doctor visits, printable report / PDF, comparison of one examination over time.
- Optional AI explanation (Claude) of values in plain words; off without an API key; it is not a doctor and says so.
- Accounts: e-mail + password or Google; every page except sign-in and sign-up needs a session.
- English and Polish throughout, including examination and parameter names, dates and numbers.
- Terminology: examination (one performed test), parameter (one measured value), reference range / norm, beyond the norm, visit.
- Not medical advice: the app must never present itself as diagnosing.

## Brand Commitments

- Name: **labnote.** (lowercase, with the full stop).
- Voice: plain, calm, factual words a non-doctor understands; honest about limits (generic ranges, straight-line projection, AI is not a doctor).
- An existing dark visual theme ("Noir", see `ai/docs/ui.md`) is in place; any redesign is a separate decision.

## Evidence on Hand

- Screenshots in `docs/screenshots/` (desktop and phone) used in the README.
- Seeded exam catalogue (`src/features/exams/lib/catalog.ts`).
- No real users, testimonials, metrics or press. Do not invent them.

## Product Principles

1. **Clarity over alarm:** show where a value stands and by how much, without frightening or diagnosing.
2. **The user's data stays theirs:** private by default, nothing shared or sent without a clear reason.
3. **Every screen is portfolio-grade:** finished states, empty states, errors and print included.
4. **Two languages are equal:** nothing works only in English.
5. **Help the conversation with the doctor:** the visit and the report are the payoff, not an afterthought.

## Accessibility & Inclusion

- Baseline: WCAG 2.2 AA.
- Colour-blind users: low / high is never shown by colour alone (the charts already use ▲/▼ markers and a table view).
- Phone first around visits: every page works at phone width with touch-sized controls.
- Older users (parents, grandparents): readable text sizes, simple steps, plain words.

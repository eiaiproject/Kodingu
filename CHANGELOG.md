# Changelog

All notable changes to Kodingu are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Curriculum 2.0 lesson reviews: every module now offers an optional recall prompt with a hidden answer, and every lesson has a verified solution, aligned quiz, and actionable hint.
- A standalone website guide with a tested three-file example, local-server guidance, developer-tools checks, and troubleshooting. It is linked from Progress and included in the offline shell and sitemap.
- Curriculum contract checks for stable lesson IDs, 17 module reviews, quiz answer balance, distinct options, and representative wrong-solution failures.
- Checks panel guidance that names the next step for not run, checking, stale, failed, interrupted, and passed states. Requirements and automated checks are separate lists because one requirement can need more than one check.
- Regression coverage for the skip link, centered confirmation dialog, phone action order, mobile landscape reflow, keyboard-safe sticky bar, and prose measure.

### Fixed

- Box-model grading measures a real rendered box; the checker frame is off-screen instead of hidden, so geometry checks no longer read zero width.
- Long code samples in static reading pages scroll inside their block instead of widening the article on phones.
- Confirmation dialogs are centered and, on phones, place Cancel and the backup action before the destructive button.
- Generated reading pages use Learn in the navigation, breadcrumb, and footer, matching the application.
- Challenge, project, and practice section labels align with the reading column instead of sitting at the far edge of the wide shell.
- Course pages no longer show a global header action beside the course's own Start, Continue, or Review action.
- Preset preview widths now trigger matching media queries on phones. Preview feedback distinguishes an edited draft, a syntax error, and a current render.
- Continue actions use recent lesson visits and drafts consistently. Delete learning data describes the affected drafts and clears the last lesson visit.
- Resetting a project with saved self-checks asks for confirmation. Finishing keeps the editor available if a draft write fails.
- The HTML video lesson accepts the original fallback markup and the current example.

### Changed

- All 70 lessons were reviewed for technical accuracy, prerequisite order, objective and assessment alignment, transfer practice, and quiz quality. Lesson IDs, XP, progress, drafts, and certificate semantics are unchanged.
- Interactive checks increased from 371 to 419, with 385 in lessons. Quiz answer positions are balanced at 23/23/24 overall.
- Lesson prose is capped at `68ch` and left-aligned inside the wide stage, while code examples, the editor, and the preview keep the full workspace width.
- The editor adds an automatic line-number gutter, adjustable desktop text size, source download, and single-session restore after a lesson or challenge reset.
- Offline recovery checks the active worker's cache before offering a saved lesson, and keeps cached reading available independently.
- Reading measure now covers goals, requirements, project summaries, footnotes, and notes; project footnotes get vertical breathing room.
- Control borders now meet 3:1 contrast, and no interface text is smaller than `0.75rem`.
- Spacing, type, radius, motion, and preview colors use shared tokens; responsive rules use 600, 860, and 1080px.
- Spacing now follows three section tiers and three grid tiers, documented in `SPACING.md`; raw spacing is limited to optical and print exceptions.
- Note callouts have an accessible name, and the offline page has a skip link and a navigation landmark.
- The public navigation label is Learn; the catalog route and URLs are unchanged.
- Data controls are labelled Back up progress, Restore backup, and Delete learning data. The export still excludes code drafts and says so; restore warns before replacing progress.
- Four accessible concept diagrams now explain the document tree, box model, flex axes, and event flow, each with a visible text alternative and a static reading version.
- The service worker cache advances to v52 for the curriculum review, guide, concept diagrams, and static reading fixes and still preserves visited reading pages and lesson data across updates.
- Local screenshot bundles and review notes are gone. Verification relies on `lint`, `verify`, `audit:ui`, and the browser smoke checks.

### Removed

- The UI/UX working plan, tracker, review notes, screenshot capture harness, and the short-lived CI evidence job.

## [1.0.0] - 2026-11-01

### Added

- Three courses, 70 lessons, four guided projects, and six extra challenges.
- In-browser editor with checks, previews, drafts, and progress in `localStorage`.
- Static reading pages, sitemap, share image, offline shell, and certificates.

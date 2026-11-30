# Changelog

All notable changes to Kodingu are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Contributor guide, code of conduct, changelog, issue forms, pull request template, and code owners.
- CodeQL analysis and a gitleaks history scan in CI.
- Dependency audit and UI audit scripts in the verification workflow.
- Lessons now use Learn, Quiz, Code, and Complete stages with a keyboard-accessible stage control, deep links through the URL hash, and a one-action jump from reading to code.
- The lesson outline is grouped by module with per-module completion, the current module open, and a desktop collapse control.
- The workspace has a preview width control (real 375, 768, and 1024px iframe viewports), expand/restore, a refresh action, and a mockup-free status label for running, current, stale, and failed output.
- On phones and narrow tablets the workspace switches between Code, Preview, and Checks panels with a sticky action bar.
- The editor adds auto-indent, indentation shortcuts, a shortcut reference, and a More menu for reset.
- The last-visited lesson preference gives header and home Continue links the true visit order, even within one day.
- A global `[hidden]` rule keeps hidden components out of layout and the tab order.
- The homepage now explains the three outcomes, shows the ordered learning path from canonical data, and names four project examples; the demo is a short editable fragment.
- The catalog is an ordered learning path with actual lesson, module, duration, and XP totals, Not started/In progress/Complete state, and a per-course resume action.
- Course overviews use native module disclosures, completion counts, global lesson numbers, and a named next lesson.
- Guided projects show a written outcome preview, canonical skills, related course and lesson links, and checklist state. No stock image is used; project solutions are not published, so no screenshot is claimed.
- Progress leads with a Resume card, per-course next actions, certificate remainders, and recent activity with the full history behind a disclosure.
- Data management now uses a native confirmation dialog with exact scope, a backup offer, no deletion on dismiss, and focus restoration in Chromium, Firefox, and WebKit.
- Firefox and WebKit smoke checks for the pages, dialogs, and native course disclosures.

### Fixed

- Preset preview widths now trigger matching media queries on phones. Preview feedback distinguishes an edited draft, a syntax error, and a current render.
- Continue actions use recent lesson visits and drafts consistently. Delete learning data describes the affected drafts and clears the last lesson visit.
- Resetting a project with saved self-checks asks for confirmation. Finishing keeps the editor available if a draft write fails.
- The HTML video lesson accepts the original fallback markup and the current example.

### Changed

- UI/UX 2.1 gives prose a readable line measure, preserves a full-width coding workspace, and distinguishes working surfaces in both themes.
- The editor adds an automatic line-number gutter, adjustable desktop text size, source download, and single-session restore after a lesson or challenge reset.
- Offline recovery checks the active worker's cache before offering a saved lesson, and keeps cached reading available independently.

- Reading measure now covers goals, requirements, project summaries, footnotes, and notes; project footnotes get vertical breathing room.
- Control borders now meet 3:1 contrast, and no interface text is smaller than `0.75rem`.
- Spacing, type, radius, motion, and preview colors use shared tokens; responsive rules use 600, 860, and 1080px.
- Spacing now follows three section tiers and three grid tiers, documented in `SPACING.md`; raw spacing is limited to optical and print exceptions.
- Note callouts have an accessible name, and the offline page has a skip link and a navigation landmark.
- The certificate note sits under its heading instead of floating to the right on wide screens.
- Lesson and course pages show a loading state while their data modules resolve.
- Static reading pages center the reading column and keep one primary action.
- Framed surfaces share the 4px radius; controls and chips keep 2px.
- The JavaScript preflight runs in a worker created inside a sandboxed frame, so it is isolated and still interruptible.
- Font files are cached for one year and the site sends `Cross-Origin-Opener-Policy`.
- The icon set only includes the 20 icons the site uses.
- Icons now come from Lucide instead of Reicon, keeping a consistent 2px stroke.
- The theme follows the system by default and uses `light-dark()` tokens; the toggle returns to the system choice when it matches.
- Copy buttons keep their label and announce the result in a status region.
- Critical text fonts are preloaded.
- Certificate and page renderers use escaped HTML templates and smaller helpers.
- README claims now match the shipped UI, sitemap, reset behavior, and content files.
- The service worker cache advances to v47 and preserves visited reading pages and lesson data across updates.
- Lesson, challenge, and project workspaces share one full-width editor, preview, and check surface. Reading stays in a narrow measure; the workspace no longer inherits it.
- Draft save status follows the actual `localStorage` write instead of a timer, and a failed write tells the learner to copy or download the code.
- Restored JavaScript drafts and project scripts no longer run automatically; Run is explicit. The preview is labeled as a snapshot where that is the honest description.
- Preview requests are sequenced so an older render cannot overwrite a newer one.
- A wrong quiz answer no longer reveals the explanation; it asks for a retry and keeps the explanation for the correct answer.
- The public navigation label is Learn; the catalog route and URLs are unchanged.
- Data controls are labelled Back up progress, Restore backup, and Delete learning data. The export still excludes code drafts and says so; restore warns before replacing progress.

### Removed

- The historical review document, the UI/UX working plan and its evidence note, the anti-slop audit report, and local audit artifacts.

## [1.0.0] - 2026-11-01

### Added

- Three courses, 70 lessons, four guided projects, and six extra challenges.
- In-browser editor with checks, previews, drafts, and progress in `localStorage`.
- Static reading pages, sitemap, share image, offline shell, and certificates.

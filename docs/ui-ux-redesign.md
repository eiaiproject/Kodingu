# Kodingu UI/UX redesign 2.0: implementation report

Date: 2026-11-29
Direction: Quiet Modern Learning Workspace
Scope: the learning workspace, shared challenge/project workspace, page-by-page redesign, data-management recovery, and automated QA.

## What changed

### Learning workspace

- Lessons use Learn, Quiz, Code, and Complete stages with a tab control, roving focus, URL-hash deep links, and back/forward support. A new lesson opens on Learn; one Code action opens the workspace.
- Reading keeps a 760px measure. The workspace uses a separate shell up to 1560px.
- The lesson outline is grouped by module with global lesson numbers, per-module completion, the current module open, active-item scrolling, and a persisted desktop collapse control.
- The editor, preview, and checks share one workspace component across lessons, challenges, and projects. The preview has a real 375/768/1024px viewport control, expand/restore, refresh, sequenced renders, and explicit running, current, stale, and failed states.
- Below 900px the workspace shows one panel at a time with a sticky Run and Check bar. Editor text is 16px on phones.
- Save status follows an actual `localStorage` write. Restored JavaScript drafts and project scripts require an explicit Run.
- The editor adds auto-indent, indent/outdent shortcuts, a shortcut reference, and reset in a More menu.

### Public and progress pages

- **Homepage:** the full-document demo became a short editable fragment with a rendered result. Three outcomes, the ordered learning path, and four project examples replace the repeated method/fact sections.
- **Learn/catalog:** three courses are presented in the recommended sequence with actual lesson, module, duration, and XP totals. Each course shows Not started, In progress, or Complete, its next lesson, and a direct resume action.
- **Course overview:** course outcomes come from canonical module descriptions. Modules are native disclosures with completion counts; the active module opens by default. Lesson numbers are global and match the workspace.
- **Project library:** each project shows a written outcome preview, canonical skills, relevant course and lesson links, authored duration/XP, checklist state, and Start/Continue/Review. No stock or external image is used.
- **Progress:** a Resume card leads with the actual next lesson. Course rows have their own next action, certificates show remaining lessons and a continue link, recent activity is separated from the full history disclosure, and data management is lower on the page.
- **Data management:** “Back up progress”, “Restore backup”, and “Delete learning data” replace the old labels. A native dialog explains the exact overwrite/delete scope, offers a backup before deletion, starts on Cancel, and restores focus on cancel or Escape.

## Task traceability

| ID | Status | Evidence / note |
| --- | --- | --- |
| UX-01 | verified | Code stage opens the full workspace; `#panel-code` is not inside a 760px cap. |
| UX-02 | verified | Mobile workspace tabs at 390 and 320; one panel visible; source preserved across switches. |
| UX-03 | verified | Chromium verifies actual 375, 768, and 1024px iframe widths and the matching media queries at a 390px viewport. Desktop expand, hide, and restore are keyboard-operable. |
| UX-04 | verified | Global `[hidden]` rule; verification asserts hidden stage `display: none` and hidden panels count. |
| UX-05 | verified | The suite simulates quota errors, verifies retry and recovery controls, and checks that reverting to saved code clears the pending state. |
| UX-06 | verified | Auto-indent, indent/outdent shortcuts, selection preservation, shortcut help. Line numbers and syntax highlighting are optional and deferred. |
| UX-07 | verified | Staged learning chrome, course exit, outline control; the global Start CTA is hidden on learning pages. |
| UX-08 | verified | Learn stays visually active on course and lesson routes. The catalog alone receives the Learn link’s `aria-current="page"` state. |
| UX-09 | verified | Four stages, ARIA tabs, roving focus, hash deep links; completion rules unchanged. |
| UX-10 | verified | Module disclosures, counts, global numbering, active item; outline collapse persisted in `kodingu.ui.outline`. |
| UX-11 | verified | Requirements and named checks retain separate labels. A runtime error appears inline in the active Checks panel. HTML-25 accepts both the original and current forms. |
| UX-12 | verified | One resolver serves global and per-course actions. Tests cover same-day visits, a first draft with no completion, and deletion of the last-visit preference. |
| UX-13 | verified | Snapshot labels describe JS output. A rejected render keeps the last output and shows the error in app chrome. Earlier requests and edited revisions cannot publish a current status. |
| UX-14 | verified | Reset is in More. Confirmation covers changed code and a project checklist with saved ticks. |
| UX-15 | verified | UI audit reports 0 contrast failures in light and dark. |
| UX-16 | verified | Reading/display/UI/code type roles preserved; workspace code starts at 14px desktop and 16px mobile. |
| UX-17 | verified | UI audit reports 0 small touch-target renders at 1024px and below or on coarse pointers. |
| UX-18 | verified | Short real demo; outcomes, ordered learning path, project examples, and resume CTA all render from canonical data. |
| UX-19 | verified | Actual lesson/module/duration/XP totals; Not started/In progress/Complete and per-course resume tested in fresh, partial, and complete states. |
| UX-20 | verified | Course outcomes and native module disclosures; active module open; global numbering 01–32 tested; review/certificate states tested. |
| UX-21 | verified | Four local written outcome previews, skills, related course links, duration/XP, and checklist status. No canonical solution images exist, so no screenshot is claimed. |
| UX-22 | verified | Resume card, course actions, certificate remainder, course completion, and recent/full history tested in fresh, partial, and complete states. |
| UX-23 | verified | Wrong answers offer retry and a collapsed explanation. Correct answers show the canonical explanation. |
| UX-24 | verified | Finish eligibility, XP once, focus on the completion heading, next-lesson action. |
| UX-25 | verified | Backup/restore/delete labels; included and excluded data stated; native dialog with scope, Cancel-first focus, backup offer, Escape dismiss, and focus restoration in Chromium, Firefox, and WebKit. |
| UX-26 | partial | Automated Chromium, Firefox, and WebKit smoke plus keyboard/dialog checks. No physical iOS/Android device and no screen-reader session were available. |
| UX-27 | verified | The offline fallback uses the existing Code mark, matching the site shell and favicon. |
| UX-28 | verified | `DESIGN.md` and `SPACING.md` cover the workspace, path rows, module disclosures, resume card, and data dialog. |
| UX-29 | verified | Offline suite passes; service worker cache advanced to `kodingu-v32`. |
| UX-30 | verified | Comparable workspace screenshots at 1440/390 in light and dark, a 362-render audit, and regression checks for the reported failures. |
| ENG-UX-01 | verified | Preview requests are sequenced; stale results cannot overwrite a newer render. |
| ENG-UX-02 | implemented | Restored JS lesson drafts and project drafts require an explicit Run. |
| ENG-UX-03 | verified | Save status is tied to a successful write. |
| ENG-UX-04 | implemented | New UI preference keys are read defensively; progress schema and draft keys are unchanged. |
| ENG-UX-05 | verified | `sw.js` cache bumped to v32; offline tests pass. |

## Verification evidence

| Command | Result |
| --- | --- |
| `npm run lint` | exit 0 |
| `npm run verify` | 916/916 checks passed; 70 lessons, 6 challenges, 4 projects, 2,410 XP, 3 certificates, offline shell |
| `npm run audit:ui` | 362 renders; 0 overflow, outside, contrast, duplicate-id, H1, grid-gap, wide-text, focus, or small-touch-target findings; 210 static-page renders |
| `npm run smoke:browsers` | Firefox and WebKit: 30/30 checks passed, including native module disclosure and dialog Escape/focus restoration |
| `npm run audit:deps` | 0 vulnerabilities (`--omit=dev`) |

The audit matrix covers 320, 360, 390, 414, 768, 1024, 1080, 1280, 1440, and 1920 widths in both themes, plus 390×500 and 320×480 short viewports. Screenshots are written to `artifacts/audit/light|dark/{width}/`.

## Before and after

A baseline was captured from `HEAD` before the page redesigns in a detached worktree, using the same Chromium settings as the current audit. The worktree was removed after capture.

| Page | 1440 before | 1440 after | 390 before | 390 after |
| --- | ---: | ---: | ---: | ---: |
| Home | 3447 | 4023 | 4670 | 5859 |
| Catalog | 1803 | 1724 | 2464 | 2891 |
| Course | 4481 | 2630 | 5768 | 3756 |
| Projects | 1348 | 1973 | 1869 | 3382 |
| Progress | 1850 | 2506 | 2599 | 3500 |

Heights are CSS pixels from full-page screenshots at 900px viewport height. Home and projects grew because they now show outcomes, path metadata, skills, and related links. Course shrank because seven of eight modules start collapsed. Progress grew because it now shows a resume card, per-course actions, certificate remainders, and a full-history disclosure.

Baseline files:

- `artifacts/audit/baseline/light/1440/` and `dark/1440/`
- `artifacts/audit/baseline/light/390/` and `dark/390/`
- `artifacts/audit/baseline/manifest.json`

Current key screenshots:

- `artifacts/audit/light/1440/home.png`
- `artifacts/audit/light/1440/catalog.png`
- `artifacts/audit/light/1440/course-html.png`
- `artifacts/audit/light/1440/projects.png`
- `artifacts/audit/light/1440/progress.png`
- `artifacts/audit/dark/1440/` equivalents
- `artifacts/audit/light/390/progress.png`

Visual review decisions:

- The homepage keeps its asymmetric copy/demo hero, but the demo is now two editable lines instead of a full document.
- The catalog remains a vertical list rather than cards; sequence, real totals, state, and resume carry the hierarchy.
- Course modules stay native disclosures; only the active module opens, which shortens the desktop page by 1,851px and the phone page by 2,012px.
- The project library uses a small written outcome block, not a fake browser mockup or stock image. The duplication visible in the first draft was removed.
- Mobile full-page screenshots can leave an offscreen demo iframe unpainted. Viewport screenshots and browser runs confirm it renders; this is a capture artifact, not a CSS bug.

## Invariants

- Static HTML, CSS, and ES modules; no framework, build step, or runtime dependency added.
- This follow-up keeps the current CSP and JavaScript execution boundary. The working tree already included media-specific headers and an iframe download allowance for HTML-25.
- `kodingu.progress.v1`, draft keys, quiz state, certificate name, XP, and completion rules are unchanged.
- The last lesson, outline, and preview width use additive UI keys. Deleting learning data clears the last lesson visit.
- The legacy course routes remain available alongside the dedicated canonical course pages. The reading pages remain generated and the certificate keeps its print identity.
- The service worker cache is `kodingu-v32`.

## Remaining limitations

- No physical iOS/Android device or screen-reader session was available. Real-device virtual-keyboard behavior and WCAG manual review remain release validation, not verified claims.
- The visual comparison is a reviewed baseline/after set, not an automated pixel-diff. Future runs can compare against the current screenshots.
- Line numbers and syntax highlighting remain deferred because a dependency-free, accessible overlay was not verified.
- Project solution screenshots cannot be produced from the public data because project solutions are not shipped. The library uses honest written outcome previews and records this blocker.
- Live interactive JavaScript preview remains out of scope. The preview is a snapshot and says so.
- The theme split preview keeps learner output on a neutral white document; dark mode does not restyle learner pages.

## Follow-up verification

The follow-up used the 30-item backlog in the master specification. Twenty-nine items have repository and browser evidence. UX-26 remains partial until the physical iOS and Android keyboard checks and a human screen-reader session are complete. The current count is **29 of 30 verified (96.7%)**.

The workspace captures were repeated against commit `6130dff` and the working tree using the respective dev servers. Each set contains 28 screenshots at 1440 and 390 CSS pixels in light and dark themes. On desktop with the outline open, the editor and preview measured 417 and 341 px before, and 530 and 531 px after. On the 390 px capture, the editor keeps its 348 px width and the other panel is hidden until selected.

- [Baseline captures](../artifacts/audit/redesign-baseline/manifest.json)
- [Current captures](../artifacts/audit/redesign-current/manifest.json)
- [Current 390px light workspace](../artifacts/audit/redesign-current/light/390/lesson-workspace.png)
- [Current 1440px dark workspace](../artifacts/audit/redesign-current/dark/1440/lesson-workspace.png)
- [One-page certificate PDF from synthetic progress](../artifacts/audit/redesign-current/certificate.pdf)

The Chromium suite checks keyboard stage navigation, the accessible quiz group, desktop text resize to 200%, and reflow at 320 CSS pixels. The responsive regression verifies media queries inside the iframe, draft-only resume and deletion, a failed write during project completion, and the original HTML-25 solution. Firefox and WebKit smoke tests use desktop browser contexts.

Five local Chromium loads of HTML-01 per version measured 278,932 bytes at the baseline and 343,942 bytes in the working tree for same-origin response bodies, excluding the favicon. The increase comes mainly from the shared stylesheet and workspace code. Median load-event time was 38 ms for both versions on the local server. Production network timing remains unmeasured.

## Release assessment

Conditional. Local verification covers the known implementation regressions, including the destructive dialog and preview status. The remaining sign-off is a human screen-reader pass and physical iOS/Android virtual keyboard testing.

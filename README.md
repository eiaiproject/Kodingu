# Kodingu

Kodingu is a static, local-first learning site for HTML, CSS, and JavaScript. It teaches one idea at a time through short readings, a quiz, and a code exercise that runs in the browser. There is no account, backend, framework, build step, or AI tutor. Progress, quiz answers, and code drafts stay in the learner's browser.

[Open the site](https://kodingu.pages.dev/) · [Browse the learning path](https://kodingu.pages.dev/catalog) · [Start the first HTML lesson](https://kodingu.pages.dev/lesson?course=html&lesson=html-01)

## Contents

- [Overview](#overview)
- [Quick start](#quick-start)
- [Curriculum](#curriculum)
- [How a lesson works](#how-a-lesson-works)
- [Architecture](#architecture)
- [Repository layout](#repository-layout)
- [Routes](#routes)
- [Authoring content](#authoring-content)
- [Verification and quality gates](#verification-and-quality-gates)
- [Deployment](#deployment)
- [Accessibility, privacy, and security](#accessibility-privacy-and-security)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

## Overview

Kodingu is built for learners who want to understand the web platform by writing it, not by watching a simulation of it. Every coding exercise is checked against the learner's current document, stylesheet, or JavaScript source. The site explains its limits instead of hiding them: previews are sandboxed snapshots, certificates are local records, and automated accessibility checks are not a formal WCAG certification.

The production site is plain HTML, CSS, and native ES modules. `package.json` exists for local serving, content generation, and verification tooling. The deployed site has no runtime dependency and no build command.

### Design principles

- **One concept per lesson.** The reading explains it, the quiz checks recall, and the code task applies it.
- **Evidence over imitation.** HTML, CSS, and JavaScript checks inspect the learner's real draft. They do not replace coding with multiple choice.
- **Local-first by default.** No account, analytics, or learning-data API. The browser owns the data.
- **Readable without JavaScript.** Every lesson has a generated static reading page.
- **Explicit boundaries.** Sandbox limitations, certificate scope, and unsupported native states are stated in the interface and documentation.
- **No hidden build.** What is committed is what is served.

## Quick start

### Requirements

- Node.js 22 or newer
- npm
- A current Chromium, Firefox, or WebKit browser for verification

### Run locally

```sh
git clone https://github.com/eiaiproject/Kodingu.git
cd Kodingu
npm ci --ignore-scripts
npm run dev
```

Open [http://localhost:4173](http://localhost:4173).

`npm run dev` serves the repository root and applies `_headers`, so local pages run with the same Content Security Policy as production. The site itself needs no install step; the dependencies are only for the development server, generators, and test harness.

### First verification

```sh
npx playwright install chromium firefox webkit
npm run lint
npm run verify
```

`npm run verify` is the main gate. It drives Chromium through the catalogue, every lesson, challenge, project, static page, storage migration, and offline flow.

`npm run verify:pedagogy` checks structural coverage of recall prompts, advisory module preparation, quiz hints and exercise requirement mappings. For independent content review, export the actual curriculum with `node scripts/verify-pedagogy.mjs --inventory`. See [Pedagogical Validation 2.0](docs/pedagogical-validation-2.0.md) and the [learner study toolkit](docs/pedagogy-learner-study.md). Optional recall is ungraded; neither this verification nor XP measures independent mastery. [Pedagogical Validation 2.1](docs/pedagogical-validation-2.1.md) adds no-script reading parity, cumulative module review and progressive cues. Use [the participant task sheets](docs/pedagogy-participant-tasks.md) separately from [the evaluator calibration guide](docs/pedagogy-scoring-guide.md). After changing lesson recall, run `npm run pages` and refresh the offline release fingerprints.

## Curriculum

| Course | Modules | Lessons | Lesson XP | Scope |
| --- | ---: | ---: | ---: | --- |
| HTML | 8 | 32 | 815 | Document structure, semantic content, links, forms, media, metadata, and accessible page structure |
| CSS | 4 | 19 | 490 | Selectors, cascade, typography, box model, flexbox, grid, responsive layout, and components |
| JavaScript | 5 | 19 | 490 | Values, functions, arrays, objects, DOM updates, events, state, JSON, async shape, and local storage |

That is **70 lessons** and **1,795 lesson XP**.

Six optional practice challenges and four guided projects add **615 XP**, for **2,410 XP** across the site. Lesson, challenge, and project XP are separate. Optional practice does not change course completion or certificate eligibility.

The interface and lesson content are written in English.

### Practice and projects

[Practice](https://kodingu.pages.dev/practice) contains six optional challenges, two per language. Each challenge has a starter, preview, automated checks, and its own XP.

[Projects](https://kodingu.pages.dev/projects) contains four guided builds:

- a recipe page;
- a reading room;
- a field notes counter;
- a small studio page.

Each project is a single HTML file with a brief, workspace, and self-check list. The learner downloads the file to test real interactions in a normal browser, then verifies the requirements they can observe. Project XP is independent of course completion.

## How a lesson works

A lesson has four stages: **Learn**, **Quiz**, **Code**, and **Complete**.

1. **Learn** explains one idea with examples and a stated goal.
2. **Quiz** checks understanding. A wrong answer asks the learner to try again; the explanation appears after a correct answer.
3. **Code** opens the workspace with the task, requirements, preview, and automated checks. **Run** refreshes the preview. **Check code** reports which criteria pass. Hints and an explained solution are available.
4. **Complete** opens when the quiz is correct and every check passes for the current draft. Finishing records the lesson and adds its XP.

The stage tabs are keyboard accessible, and the URL hash keeps the current stage addressable. A course page lists every module and lesson, keeps the next action in one place, and offers an optional module review with a hidden answer. Reviews add no XP and do not gate completion.

### Static reading pages

Every lesson has a generated reading page, for example [A page is a tree](https://kodingu.pages.dev/lessons/html-01). It includes the explanation, examples, and task hint, plus any concept diagram and its text alternative. The page works without JavaScript.

Four accessible concept diagrams cover the document tree, the CSS box model, flex axes, and event flow. Each has a caption and a visible text alternative.

### The workspace

On screens wider than 900px, the editor and preview sit side by side with the checks panel below. The **Split** menu gives more room to the code or preview. **Expand** widens the preview; **Hide** removes it temporarily.

The preview supports **Fit**, **375 px**, **768 px**, and **1024 px** widths. A preset width triggers the same media queries a phone or tablet would see.

At 900px and below, the workspace becomes **Code**, **Preview**, and **Checks** tabs. The action bar is sticky at the bottom of the viewport but becomes static while the editor has focus, so the on-screen keyboard does not cover it.

The editor includes a line-number gutter, three text sizes, automatic draft saving, undo and redo, reset, and **Download code**. Reset returns the starter and clears the draft. In lessons and challenges, the previous code can be restored until the learner edits, resets again, or leaves the page. Resetting a project is permanent. The interface states which behavior applies.

JavaScript and project previews run once and show a snapshot of the result. The sandbox is intentionally isolated: network access and persistent page storage behave differently from a normal website. Learners download the file to test live interactions in their own browser.

## Architecture

Kodingu is a static application with a small runtime layer:

```text
Browser
  ├── HTML page shell
  ├── CSS design system
  ├── ES modules
  │   ├── page controllers
  │   ├── editor and workspace
  │   ├── sandboxed preview runner
  │   └── storage, navigation, theme, SEO
  └── service worker
        └── offline shell and reading pages

Authored data (assets/js/data/data*.js)
  ├── course index generator ──► assets/js/data/course-index.js
  ├── lesson data generator  ──► assets/js/data/lessons/*.js
  ├── page generator         ──► lessons/*.html
  └── sitemap generator      ──► sitemap.xml
```

### Runtime boundaries

- **No framework or bundler.** Page controllers import native ES modules directly.
- **No server.** Cloudflare Pages serves static files from the repository root.
- **No learner account.** Progress, quiz results, drafts, and the certificate name live in `localStorage` under `kodingu.progress.v1`.
- **No third-party analytics or runtime libraries.** Fonts and icons are self-hosted.
- **Sandboxed previews.** HTML and JavaScript exercises run in an isolated frame with a restricted result protocol.
- **Explicit result handling.** Checks must return booleans in the expected envelope; malformed, duplicate, reordered, pending, or timed-out results are treated as interruptions rather than passes.

### Data flow

1. Authored course, lesson, challenge, project, and quiz data live in `assets/js/data/`.
2. Generators derive the course index, per-lesson modules, static reading pages, and sitemap.
3. Page controllers load only what the current route needs.
4. The editor stores drafts locally and sends the current source to the checker.
5. HTML checks read a script-disabled document. CSS checks can inspect declarations, computed styles, geometry, and fixed viewport widths. JavaScript checks run in a fresh isolated frame with a worker preflight.
6. Completion requires a correct quiz and a passing Check for the current draft. Existing completions remain recorded when checks change.

## Repository layout

```text
.
├── *.html                    Page shells (home, catalog, course, lesson, practice, project, progress, certificate, offline, 404)
├── lessons/                  Generated static reading pages
├── guides/                   Hand-authored reading guides
├── assets/
│   ├── css/                  Design tokens, application styles, static reading styles
│   ├── fonts/                Self-hosted WOFF2 files
│   └── js/
│       ├── core/             Navigation, theme, storage, SEO, preview, diagrams
│       ├── pages/            One controller per interactive page
│       ├── editor/           Editor, history, workspace, JavaScript runner
│       └── data/             Authored course data and generated lesson modules
├── scripts/                  Local server, generators, verification harness, assessment corpus
├── sw.js                     Service worker and cache manifest
├── _headers                  Hosting and security headers
└── package.json              Local tooling only; the site has no runtime dependency
```

## Routes

Public routes use clean URLs:

| Route | Page |
| --- | --- |
| `/` | Home |
| `/catalog` | Learning path |
| `/course-html`, `/course-css`, `/course-js` | Course pages |
| `/lesson?course=html&lesson=html-01` | Interactive lesson |
| `/lessons/html-01` | Static reading page |
| `/practice` | Extra challenges |
| `/projects` | Guided projects |
| `/progress` | Local progress |
| `/certificate?course=html` | Local certificate |
| `/guides/your-own-website` | Standalone website guide |
| `/offline` | Offline fallback |

The header hides its global learning action on course pages so the course's own Start, Continue, or Review control is the single resume action. On course and lesson pages, the current course context stays visible.

## Authoring content

Course and lesson copy lives in `assets/js/data/data.js` and the related `data-*.js` modules. Those authored files are the source of truth.

Do **not** edit these generated outputs by hand:

- `assets/js/data/course-index.js`
- `assets/js/data/lessons/`
- `lessons/`
- `sitemap.xml`

### Regenerate derived files

After changing lesson text, titles, minutes, XP, checks, or module reviews:

```sh
npm run course-index
npm run pages
npm run sitemap
```

- `npm run course-index` regenerates the course index and the per-lesson modules.
- `npm run pages` regenerates the static reading pages.
- `npm run sitemap` updates the sitemap.

Commit the authored source and generated output together.

### Lesson data extensions

- A module may include an optional `review` object with `prompt` and `answer`. It renders as a disclosure on the course page and adds no XP.
- Lesson theory may include a `diagram` block with `name`, `caption`, and `text`. The renderer supports `tree`, `box-model`, `flex-axes`, and `event-flow`. A new name must be added to `assets/js/core/diagram.js` and the verification contract before it is used.
- Lesson challenges must keep hints, solutions, tests, and starter inputs aligned. A requirement should be visible before the solution.
- Progress schema changes need a migration for `kodingu.progress.v1`.
- Bump the cache name in `sw.js` whenever the application shell changes.
- Use the spacing scale and layout rhythm in [SPACING.md](SPACING.md); do not add raw margin, padding, or gap values.

The guide in `guides/` is hand-authored, so it is not regenerated. When adding or moving one, update its sitemap entry and the service worker shell.

## Verification and quality gates

Install the browser engines once:

```sh
npx playwright install chromium firefox webkit
```

Then run the checks that match the change:

| Command | What it covers |
| --- | --- |
| `npm run dev` | Serve the site locally with production CSP from `_headers` |
| `npm run lint` | ESLint over site modules and tooling scripts |
| `npm run verify` | Curriculum data, generated output, headers and CSP, SEO, storage migrations, offline behavior, every lesson, challenge, project, and the standalone guide |
| `npm run verify:assessment` | Run labeled assessment fixtures against the learner checker in Chromium |
| `npm run assessment:evidence` | Regenerate the ignored assessment ledgers, fixture manifest, and acceptance reports |
| `npm run audit:ui` | Layout, overflow, prose measure, contrast, focus, touch targets, duplicate IDs, and reduced-motion behavior |
| `npm run smoke:browsers` | Key page and interaction checks in Firefox and WebKit |
| `npm run audit:deps` | Audit development and runtime dependencies at high severity; the site has no runtime dependencies |
| `npm run audit:runtime` | Runtime-only dependency audit |
| `npm run verify:cache-security` | Service worker response, size, time budget and migration regressions |
| `node scripts/verify-header-policy.mjs` | Offline fixtures for production header parity |
| `npm run verify:headers -- https://kodingu.pages.dev` | Owner-run read-only production header and MIME parity |
| `git diff --check` | Whitespace errors in the working diff |

`npm run verify` is the main gate and takes several minutes because it drives Chromium through every learning flow. The UI audit includes negative fixtures, so a broken prose or overflow detector is caught as well as a real layout failure.

### Assessment corpus

The assessment harness uses independently labeled fixtures for authored solutions, valid alternatives, starters, wrong implementations, and edge cases. Fixtures must not import the checker's expected result. The corpus reports true positives, true negatives, false positives, false negatives, and interruptions separately.

`npm run assessment:evidence` writes a local evidence bundle to `.assessment-evidence/`. That directory is ignored by Git and is not deployed. It includes per-check disposition ledgers, exercise contracts, quiz review records, fixture manifests, command logs, compatibility notes, and acceptance reports. Evidence is regression evidence for the labeled corpus, not a population-wide accuracy claim or a measure of learner mastery.

### Continuous integration

GitHub Actions runs:

- the main verification suite on Node.js 22 and 24;
- the labeled assessment corpus in Chromium, Firefox, and WebKit;
- CodeQL analysis;
- a gitleaks history scan.

Hosted CI results are only claimed when the corresponding workflow run is linked. Local passing commands do not prove that an unpushed branch passed CI.

## Deployment

Cloudflare Pages serves the repository root as static files with an empty build command. `_headers` supplies the security policy, cache rules, and media headers required by the HTML lessons. There is no server process to deploy.

Keep the deployment footprint limited to static assets. Do not weaken the CSP, sandbox attributes, or header rules to make a preview work. If a lesson needs a new runtime capability, document the boundary and verify it in the browser instead.

## Accessibility, privacy, and security

Kodingu is built to be usable with a keyboard and readable without JavaScript. The site includes skip links, visible focus styles, labelled controls, semantic landmarks, reduced-motion handling, and contrast-checked colors. Automated checks cover focus, overflow, touch targets, prose measure, and contrast; they are not a formal WCAG certification or a screen-reader study.

Learning records are stored in the browser. See the [privacy and safety notice](https://kodingu.pages.dev/privacy) for local data, hosting request metadata, backup privacy, deletion scope, and execution limits. The site does not require an account or send learning data to a server. **Back up progress** downloads a JSON file containing progress and the certificate name; drafts are not included. **Restore backup** replaces progress and leaves drafts untouched. **Back up drafts** exports saved code separately (up to 16 MiB); **Restore drafts** adds missing drafts without overwriting different existing drafts. Download unsaved code from the editor. Oversized or multiple recovery records can be downloaded separately as non-importable evidence. Close other Kodingu tabs first. If a failed write leaves progress in memory and the stored revision changes, automatic saves stop rather than overwriting the other tab; back up both versions separately. Restore reports a failed write or a partial certificate-name update, and existing unreadable recovery records are retained until explicitly deleted. **Delete learning data** removes progress, drafts, the last lesson visit, and the certificate name after confirmation.

The site ships a Content Security Policy and sandboxed previews. It does not load third-party analytics or runtime libraries. Interactive checks run only against the learner's current document. A downloaded project runs outside the Kodingu sandbox, and the project UI says so.

Report security issues privately using [SECURITY.md](SECURITY.md).

## Troubleshooting

**Port 4173 is already in use.** Stop the process using that port, then run `npm run dev` again.

**Playwright reports a missing browser.** Run `npx playwright install chromium firefox webkit`. The verification suite does not download browsers automatically.

**A generated file is out of date.** Run `npm run course-index`, `npm run pages`, and `npm run sitemap` in that order, then rerun `npm run verify`.

**The browser serves an old shell after a change.** A new service worker waits for existing controlled Kodingu tabs to close. Save work, close all Kodingu tabs, and reopen the site. Every deployment that changes the shell, including a rollback, needs a new cache version. The cache retains the required shell and at most 192 runtime entries, subject to a conservative 192 MiB runtime reservation budget. The service worker checks release fingerprints before storing executable or document content. On the offline page, **Repair saved pages** can refill missing resources from the same release without clearing learning data. Browser storage can still be evicted. Unvisited lessons and evicted resources may need a connection. Do not clear site data without backing up progress and drafts.

**A lesson check fails unexpectedly.** Confirm the draft is the current source, the quiz is correct, and the check is not interrupted. Use the checks panel to distinguish a failed criterion from a runtime interruption.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a change. For interface work, read [DESIGN.md](DESIGN.md) and [SPACING.md](SPACING.md). Notable changes are recorded in [CHANGELOG.md](CHANGELOG.md). Participation is governed by [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

When changing lesson content, edit the authored data files and regenerate the derived outputs. When changing assessment behavior, keep the authored contract and the labeled fixtures aligned, and report false positives or false negatives instead of loosening a check.

## License

Kodingu is released under the [MIT license](LICENSE). Font and icon licenses are listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

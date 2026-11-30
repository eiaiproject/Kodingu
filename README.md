# Kodingu

Kodingu is a free, static learning site for HTML, CSS, and JavaScript. Each lesson introduces one idea, then asks the learner to write code in the browser, run it, and pass a set of checks. The whole learning loop stays in the browser.

[![Verify](https://github.com/eiaiproject/Kodingu/actions/workflows/verify.yml/badge.svg)](https://github.com/eiaiproject/Kodingu/actions/workflows/verify.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Live site:** [kodingu.pages.dev](https://kodingu.pages.dev/) · **Source:** [eiaiproject/Kodingu](https://github.com/eiaiproject/Kodingu)

![Kodingu: learn the web by writing it](assets/og-image.png)

> **Privacy:** there is no account, backend, or AI tutor. Progress, drafts, and preferences stay in `localStorage` on the current browser. No learner code is uploaded.

## Contents

- [Overview](#overview)
- [At a glance](#at-a-glance)
- [Features](#features)
- [How it works](#how-it-works)
- [Courses](#courses)
- [Practice](#practice)
- [Pages](#pages)
- [Stack](#stack)
- [Project structure](#project-structure)
- [Run locally](#run-locally)
- [Quality checks](#quality-checks)
- [Content workflow](#content-workflow)
- [Design and accessibility](#design-and-accessibility)
- [Local data](#local-data)
- [Search and sharing](#search-and-sharing)
- [Deploy](#deploy)
- [Contributing](#contributing)
- [Credits](#credits)
- [License](#license)

## Overview

Kodingu is for learners who want to build pages, not watch a course. A lesson has one objective, a short explanation, a quiz, and a code task. The browser previews the result, runs the checks, and tells the learner what still needs work.

The site is plain HTML, CSS, and ES modules. It has no framework, build step, or runtime dependency. Lesson reading pages are generated and committed, so search engines and readers without JavaScript still get the full lesson text.

## At a glance

| Area | Current state |
| --- | --- |
| Courses | 3: HTML, CSS, and JavaScript |
| Lessons | 70: 32 HTML, 19 CSS, 19 JavaScript |
| Lesson XP | 1,795: 815 HTML, 490 CSS, 490 JavaScript |
| Practice | 4 guided projects and 6 extra challenges |
| Practice XP | 615: 430 projects and 185 challenges |
| Total XP | 2,410 |
| Pages | 12 application pages, 3 course overviews, and 70 lesson reading pages |
| Storage | `localStorage` on the learner's browser |
| Runtime | Static HTML, CSS, and ES modules |
| Build | None; the repository root is the deploy output |
| Hosting | Cloudflare Pages |

## Features

- **Browser-native workspace:** edit HTML, CSS, or JavaScript beside a sandboxed preview. Lessons keep reading, quiz, code, and completion in four stages, and the workspace uses the screen width instead of the reading column.
- **A path with a next step:** the catalog orders HTML, CSS, and JavaScript with actual lesson, module, duration, and XP totals. Every course shows its learner state and a direct resume action, and the progress page leads with the real next lesson.
- **One panel at a time on a phone:** Code, Preview, and Checks tabs switch the workspace panel without scrolling through a stacked editor, preview, and check list.
- **Honest workspace status:** the draft label changes only after a real save, the preview labels stale or failed output, and viewport presets use a real 375, 768, or 1024px iframe width.
- **Checks that explain:** HTML checks parse the document, CSS checks read the stylesheet and preview, and JavaScript checks run in a sandboxed frame.
- **Complete courses:** 70 lessons with quizzes, code tasks, hints, and documented solutions.
- **Extra practice:** four guided projects with build steps and self-checks, plus six standalone challenges.
- **Progress and certificates:** XP, streak, history, course completion, and printable local certificates.
- **Reading pages:** every lesson has a static page for search, sharing, and reading without JavaScript.
- **Offline shell:** the app shell, styles, scripts, and visited pages are cached after the first visit.
- **System-aware theme:** follows the operating system by default, with System, Light, and Dark choices in the header.
- **Accessible by default:** semantic landmarks, skip links, labelled controls, visible focus, 44px control and label targets, WCAG AA contrast checks, and reduced-motion support.
- **No account or upload:** learner code and progress stay in the browser.

## How it works

1. A page shell loads the shared chrome, the page controller, and the generated course index. A lesson loads only its own data module.
2. The controller reads the query string, resolves the lesson, challenge, or project, and renders the workspace. A lesson opens on Learn; opening Code shows the same editor without a page reload.
3. The editor writes the preview into a sandboxed iframe. HTML checks parse the markup; CSS checks read the stylesheet and preview; JavaScript checks run after a sandboxed preflight. A restored JavaScript draft does not run until the learner chooses Run.
4. A lesson is complete when the quiz is correct and every check passes. A challenge needs every check, and a project needs its manual self-check list.
5. Progress is written to `localStorage`. Nothing is sent to a server.

The JavaScript preflight runs the learner's script in a worker created inside a hidden sandboxed frame, with network access stubbed out. The worker's opaque origin keeps site storage out of reach, and running off the page thread lets the preflight terminate a script that never finishes. Once preflight succeeds, the runner checks the code against a real DOM and displays its result in the preview. If the checker is unavailable, Run and Check can retry.

Generated files keep the site fast and consistent:

- `assets/js/data/course-index.js` lets list pages avoid importing every lesson.
- `assets/js/data/lessons/` holds one runtime module per lesson.
- `lessons/` holds one static reading page per lesson.
- `sitemap.xml` lists the public URLs.

The data files remain the source of truth. The commands that refresh the generated files are covered in [Content workflow](#content-workflow).

## Courses

| Course | Modules | Lessons | Lesson XP | Coverage |
| --- | ---: | ---: | ---: | --- |
| HTML | 8 | 32 | 815 | Document structure, metadata, semantic sections, links, lists, media, forms and native validation, tables, landmarks, iframes, canvas, SVG, and a capstone page. |
| CSS | 4 | 19 | 490 | Selectors and cascade, color and contrast, typography, the box model, flexbox, grid, responsive layout, custom properties, positioning, motion, components, and fluid type. |
| JavaScript | 5 | 19 | 490 | Values, functions, conditions, loops, DOM updates, events, objects, arrays, errors, closures, classes, JSON, async, forms, local storage, debugging, and a small interactive page. |

Every course lesson has a quiz and a code challenge. A lesson is complete when the quiz is correct and every challenge check passes.

## Practice

### Guided projects

Four projects each open in a single-file workspace with a preview, a download button, build steps, and a manual self-check list.

| Project | Language | Focus |
| --- | --- | --- |
| A recipe page | HTML | Semantic structure, lists, an aside, and a same-page link. |
| A reading room | CSS | Measure, line height, quotation styling, and a narrow-screen step. |
| A field notes counter | JavaScript | State, event handlers, plural labels, and an honest reset. |
| A small studio page | HTML, CSS, and JavaScript | A responsive page with a skip link, focus styles, and one interaction. |

Projects are optional. They add XP, but their checks are manual because a finished page is more than a passing test.

### Extra challenges

Six short challenges sit outside the courses:

- HTML: a session card and a data table.
- CSS: a ticket stub and a responsive quote.
- JavaScript: a tab switcher and a word count.

Challenges use the same editor and checks as lessons. They add XP without changing course progress or certificates.

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | Landing page and working demo. |
| `catalog.html` | Ordered learning path with real totals, progress state, and per-course resume. |
| `course-{id}.html` | Course metadata and syllabus with links to the reading pages. |
| `course.html` | Course directory and compatibility route for saved `?course=` links. |
| `lesson.html` | Staged lesson player with Learn, Quiz, Code, and Complete, driven by `?course=` and `?lesson=`. |
| `practice.html` | List of extra challenges. |
| `challenge.html` | Challenge workspace, driven by `?challenge=`. |
| `projects.html` | Guided projects with written outcome previews, skills, related lessons, and checklist status. |
| `project.html` | Project workspace, driven by `?project=`. |
| `progress.html` | XP, streak, lessons, projects, history, and certificates. |
| `certificate.html` | Printable course certificate, driven by `?course=`. |
| `offline.html` | Offline fallback with a skip link and a small navigation landmark. |
| `404.html` | Custom not found page. |
| `lessons/{id}.html` | Static reading page for every lesson, generated from the lesson data. |

On Cloudflare Pages, URLs are served without the `.html` extension. Examples:

- `/course-css` (older `/course?course=css` links also work)
- `/lessons/html-01`
- `/lesson?course=html&lesson=html-01`
- `/project?project=project-recipe`
- `/challenge?challenge=extra-js-01`
- `/certificate?course=html`

## Stack

- Plain HTML, CSS, and JavaScript with ES modules.
- No framework, bundler, transpiler, build step, or runtime dependency.
- Node.js 22 or newer for the local server and verification tooling.
- ESLint for the site modules and tooling scripts.
- Playwright with Chromium for the full verification suite and UI audit, plus Firefox and WebKit for the smoke pass.
- Three self-hosted font families, shipped as five Latin woff2 files.
- 20 icons generated from Lucide.
- A service worker for the offline shell.
- A strict Content Security Policy and other security headers in `_headers`.

The site targets modern evergreen browsers with ES modules and service workers. Without a service worker it still works online; offline support is an additional layer.

## Project structure

```text
.
├── .editorconfig
├── .github/
│   ├── CODEOWNERS             Default reviewer for every path
│   ├── PULL_REQUEST_TEMPLATE.md
│   ├── ISSUE_TEMPLATE/        Bug and content issue forms
│   ├── dependabot.yml         Weekly npm and Actions updates
│   └── workflows/
│       ├── verify.yml         CI: lint, verify, and audits on Node 22 and 24
│       ├── codeql.yml         CodeQL analysis
│       └── secret-scan.yml    gitleaks scan of repository history
├── .sonarcloud.properties     SonarCloud scope for course-data duplication
├── .gitignore
├── README.md                  Project overview and development guide
├── CHANGELOG.md               Release notes
├── CONTRIBUTING.md            Setup, checks, and contribution workflow
├── CODE_OF_CONDUCT.md         Community expectations
├── SECURITY.md                Private vulnerability reporting
├── THIRD-PARTY-NOTICES.md     Font and icon attribution
├── LICENSE                    MIT
├── AGENTS.md                  Repository rules for coding agents
├── DESIGN.md                  Visual direction and design decisions
├── SPACING.md                 Spacing scale, layout rhythm, and exceptions
├── index.html                 Landing page
├── catalog.html               Course catalog and learning path
├── course.html                Course directory and legacy query route
├── course-html.html           Generated HTML course overview
├── course-css.html            Generated CSS course overview
├── course-js.html             Generated JavaScript course overview
├── lesson.html                Lesson player
├── practice.html              Extra challenge list
├── challenge.html             Challenge workspace
├── projects.html              Guided project list
├── project.html               Project workspace
├── progress.html              Progress and certificates
├── certificate.html           Printable certificate
├── offline.html               Offline fallback
├── 404.html                   Not found page
├── lessons/                   Generated reading page per lesson
├── cover.jpg                  Poster image for the video lesson
├── field-notes.jpg            Responsive image example for the media lesson
├── field-notes-480.jpg        Narrow source for the responsive image example
├── field-notes-960.jpg        Wide source for the responsive image example
├── tour.mp4                   Sample video for the video lesson
├── tour-en.vtt                Captions for the sample video
├── notes/field-notes.html     Script-free document used by the iframe lesson
├── images/seal.svg            Inline SVG example for the graphics lesson
├── _headers                   Cloudflare Pages security headers
├── sw.js                      Offline cache worker
├── robots.txt                 Crawler rules and sitemap pointer
├── sitemap.xml                Generated list of public URLs
├── favicon.svg                Brand mark and favicon
├── assets/
│   ├── og-image.png           Generated 1200x630 share image
│   ├── fonts/                 Self-hosted Latin woff2 subsets
│   ├── css/
│   │   ├── base.css           Tokens, reset, typography, utilities
│   │   ├── fonts.css          Generated @font-face rules
│   │   ├── static.css         Reading layout for generated lesson pages
│   │   └── app.css            Components and page layouts
│   └── js/
│       ├── core/              Shared chrome, storage, SEO, preview, icons, theme
│       ├── data/              Courses, projects, challenges, test helpers
│       │   └── lessons/       Generated per-lesson runtime data
│       ├── editor/            Editor workspace, lesson media, preview, and sandbox runner
│       └── pages/             One controller per HTML page
├── scripts/
│   ├── dev-server.mjs         Local server that applies _headers
│   ├── verify.mjs             Data and browser verification harness
│   ├── verify-regressions.mjs Behaviour checks used by verify.mjs
│   ├── audit-ui.mjs           Layout, contrast, and focus audit
│   ├── smoke-browsers.mjs     Firefox and WebKit smoke pass
│   ├── fetch-fonts.mjs        Download the Latin font subsets and write fonts.css
│   ├── fetch-icons.mjs        Regenerate core/icons.js from Lucide
│   ├── make-favicon.mjs       Regenerate favicon.svg
│   ├── make-og-image.mjs      Regenerate the share image
│   ├── make-sitemap.mjs       Regenerate sitemap.xml from the course data
│   ├── make-pages.mjs         Regenerate the course pages and lesson reading pages
│   ├── make-course-index.mjs  Regenerate the course index and per-lesson data
│   ├── make-lesson-data.mjs   Regenerate data/lessons/ from the lesson data
│   ├── series.mjs             Shared sequential task helper
│   └── templates/course.html  Shell used by the generated course pages
├── LICENSES/                  Full OFL texts for the bundled fonts
├── package.json               Dev tooling only; the site ships no dependencies
├── package-lock.json          Locked tooling versions
└── eslint.config.js           ESLint rules for the site and tooling
```

## Run locally

Requirements: Node.js 22 or newer and npm. The site itself runs in a modern browser; Node is only for the local server and verification tooling.

```bash
npm install
npx playwright install chromium firefox webkit
npm run dev
```

Open [http://localhost:4173/](http://localhost:4173/).

The dev server reads `_headers`, so the browser runs the same CSP as production, and it resolves `/lesson` to `lesson.html` and `/lessons/html-01` to `lessons/html-01.html` the way Cloudflare Pages does. `PORT` and `HOST` override the defaults.

`python3 -m http.server 4173` also works for a quick look, but it ignores `_headers` and extensionless URLs, so it cannot test the production CSP or routing.

## Quality checks

| Command | What it does |
| --- | --- |
| `npm run lint` | Runs ESLint over the site modules and tooling scripts. |
| `npm run verify` | Runs the data checks and drives Chromium through every lesson, challenge, project, page state, and the offline shell. The current suite reports 916 checks. |
| `npm run audit:ui` | Runs a separate Chromium pass for layout, contrast, focus, overflow, and compact-control findings at 320–1920 and short viewport heights. |
| `npm run smoke:browsers` | Smoke-tests the redesigned pages, native course disclosure, and data dialog in Firefox and WebKit. |
| `npm run audit:deps` | Runs `npm audit --omit=dev`; the site ships no runtime dependencies. |
| `node scripts/verify.mjs --only=data` | Runs one verification group. |

The verification groups are `data`, `headers`, `seo`, `regressions`, `unit`, `lessons`, `challenges`, `projects`, `pages`, `totals`, and `offline`.

`npm run verify` checks the content data, generated course index, generated per-lesson data, and generated reading pages. It then writes each documented solution into the editor, runs the checks, answers the quiz, finishes the work, and asserts the totals on the progress page. It also covers the CSP headers, extensionless URLs, sitemap, skip-link focus, offline worker, home demo, page states, and data-dialog cancellation.

The browser audit needs Chromium. If Chromium cannot start, run `npx playwright install-deps chromium` with an account that can install packages.

CI runs `npm run audit:deps`, `npm run lint`, `npm run verify`, and `npm run audit:ui` on Node 22 and 24. Separate workflows run CodeQL analysis and a gitleaks history scan. Run `npm run smoke:browsers` locally after UI changes; it needs the Firefox and WebKit Playwright browsers.

## Content workflow

Course and lesson data live in `assets/js/data/`:

- `data.js`: course definitions and the first HTML module.
- `data-html-content.js`: content with meaning, forms and tables, and page structure.
- `data-html-meta-media.js`: search metadata, sharing, responsive images, video, and landmarks.
- `data-html-forms-embeds.js`: form groups, validation, iframes, canvas, SVG, and characters with paths.
- `data-css.js`: CSS foundations.
- `data-css-layout.js`: CSS layout lessons.
- `data-css-modern.js`: custom properties, positioning, and motion.
- `data-css-components.js`: borders, shadows, states, sizing, and fluid type.
- `data-js.js`: JavaScript lessons.
- `data-js-data.js`: objects, array methods, and error handling.
- `data-js-modern.js`: types, strict equality, closures, classes, JSON, and async.
- `data-js-practice.js`: destructuring, form data, local storage, and console debugging.
- `data-projects.js`: guided projects.
- `data-challenges.js`: extra challenges.

A lesson has an `id`, title, estimated minutes, XP, objective, theory blocks, quiz, and challenge. Challenge tests receive `{ doc, raw, css }`:

- HTML lessons receive a parsed document and the source string.
- CSS lessons receive the stylesheet in `raw` and `css`, plus a preview document.
- JavaScript lessons run in a sandboxed runner frame.

After changing lesson text, titles, minutes, XP, or checks:

```bash
npm run course-index
npm run pages
npm run sitemap
npm run verify
```

`npm run course-index` refreshes the catalog, progress data, and per-lesson modules. `npm run pages` regenerates the course directory, three course overviews, and 70 reading pages, and `npm run sitemap` refreshes the public URL list. `npm run verify` fails when a generated page or data module is stale.

Do not edit these generated files by hand:

- `assets/js/data/course-index.js`
- `assets/js/data/lessons/`
- `lessons/`
- `course.html` and `course-{html,css,js}.html` (shell template in `scripts/templates/course.html`)
- `sitemap.xml`

Other generators:

- `npm run icons` rebuilds `assets/js/core/icons.js` from Lucide.
- `npm run fonts` downloads the Latin font subsets and writes `assets/css/fonts.css`.
- `npm run favicon` rebuilds `favicon.svg`.
- `npm run og-image` rebuilds the 1200x630 share image.
- `npm run lesson-data` refreshes only the per-lesson runtime modules.

After changing the shell (`index.html`, CSS, JavaScript, fonts, or icons), bump `CACHE` in `sw.js`.

## Design and accessibility

- [DESIGN.md](DESIGN.md) records the visual direction and the design decisions behind the interface.
- [SPACING.md](SPACING.md) is the spacing contract: a 4px-based scale, three section tiers, three grid tiers, and the small optical/print exceptions.

The theme follows the OS by default, uses `light-dark()` tokens, and offers System, Light, and Dark choices. The static reading pages include the same theme bootstrap, so they do not flash a different palette.

All four lesson stages fill the lesson column in the learning shell, which can reach 1560px. Paragraphs use the available width within each stage. At 900px and below the workspace shows one panel at a time, with a sticky Run and Check bar that clears the phone safe area.

The UI audit reports long lines in full-width lesson paragraphs as informational. The line-length limit still applies to other audited text and static reading pages.

The site uses one `main` and one `h1` per page, labelled navigation and complementary landmarks, a skip link, keyboard-operable controls, visible focus, and reduced-motion support. Buttons, primary navigation, and form-control labels use at least 44px targets at 1024px and below or on coarse pointers; native radio and checkbox inputs sit inside those labels. `npm run audit:ui` checks contrast, overflow, focus, symmetric shells, grid gaps, and line length in light and dark themes, including short phone viewports. `npm run smoke:browsers` repeats the key page and dialog flows in Firefox and WebKit.

## Local data

Kodingu stores these keys in `localStorage`:

- `kodingu.progress.v1`: XP, streak, history, and completed lessons, challenges, and projects.
- `kodingu.progress.corrupt.v1`: the raw saved record kept when progress cannot be read, so it can be exported for recovery.
- `kodingu.theme`: the selected light or dark theme.
- `kodingu.draft.<lessonId>`: the current lesson draft.
- `kodingu.challengeDraft.<challengeId>`: the current challenge draft.
- `kodingu.projectDraft.<projectId>`: the current project draft.
- `kodingu.certificate.name`: the name used on a certificate.
- `kodingu.ui.lastLesson`: the last lesson that loaded successfully, used for an accurate same-day Continue target.
- `kodingu.ui.outline`: whether the desktop lesson outline is shown.

Clear site data to remove progress, drafts, the theme, and the certificate name. **Delete learning data** on the progress page clears XP, streak, completed work, saved drafts, and the certificate name, but keeps the theme. The confirmation dialog states this scope, starts on Cancel, and can download a backup first. There is no server copy to restore.

**Back up progress** writes a JSON file with the progress, schema version, export date, and certificate name. Code drafts are not included; save code separately by copying editor drafts or downloading the project HTML. **Restore backup** replaces progress in another browser and leaves drafts alone. Imports are limited to 1 MB, checked for the Kodingu format and a supported schema version, and filtered against the lessons, challenges, and projects that exist here. The imported XP total is recalculated from the surviving entries, so a file cannot invent progress. `migrateProgress()` carries unversioned legacy data forward to version 2.

If the browser blocks local storage, progress stays in memory for the current page and is lost on reload.

## Search and sharing

Every indexable page carries a description, canonical URL, Open Graph and Twitter tags, and a robots rule. The offline and 404 pages are noindex and carry only the metadata they need. The home page and catalog also carry JSON-LD.

- `assets/og-image.png` is the 1200x630 share image. Rebuild it with `npm run og-image`.
- `lessons/{id}.html` is the readable version of every lesson. It carries the theory, goal, challenge prompt, previous and next links, and `LearningResource` JSON-LD. It works without JavaScript. Rebuild these pages with `npm run pages`.
- The interactive workspace at `/lesson?course=...` canonicalizes to its reading page at `/lessons/{id}`. Search engines see one lesson URL, and every reading page links to the workspace.
- `sitemap.xml` lists the public home, catalog, practice and projects indexes, course pages, and lesson reading pages. Project, challenge, progress, certificate, offline, and 404 pages are noindex or excluded.
- `robots.txt` points crawlers at the sitemap.

The reading pages are generated files, not request-time prerendering. They are committed and served as-is, so the deploy still has no build step.

## Deploy

The live site is deployed on Cloudflare Pages at [https://kodingu.pages.dev/](https://kodingu.pages.dev/).

To deploy the same static site, connect the repository to Cloudflare Pages with these settings:

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Build command | Leave empty |
| Output directory | Repository root |

`_headers` adds the security policy. `sw.js` registers on HTTPS or localhost and provides the offline shell.

### Rollback

Cloudflare Pages keeps every deployment. Open the project's **Deployments** tab, choose the last known good deployment, and use **Rollback to this deployment**. The site has no build step, so the rollback serves the committed files from that deployment.

### Security and caching

`_headers` sets a strict Content Security Policy. `style-src 'unsafe-inline'` stays because progress bars write an inline width and the preview injects its base stylesheet into a sandboxed frame. `frame-ancestors 'none'` and `X-Frame-Options: DENY` both block framing; the header stays for older browsers. The script-free field-notes exercise document permits framing by the same site. `object-src 'none'` blocks plugin content. The policy also sets `Cross-Origin-Opener-Policy: same-origin` and a restrictive `Permissions-Policy`.

HSTS is not set for the `pages.dev` host. When the site moves to a custom domain that is HTTPS-only, add `Strict-Transport-Security: max-age=31536000; includeSubDomains` to `_headers`.

HTML, scripts, and styles keep revalidating because their file names are not hashed. Font files carry a one-year immutable cache; rename a font file when its contents change. The service worker migrates previously cached lesson pages and data on upgrades and uses network-first requests for scripts and styles, so a deploy is picked up without a year-long stale cache.

## Contributing

The repository is [eiaiproject/Kodingu](https://github.com/eiaiproject/Kodingu). Read [CONTRIBUTING.md](CONTRIBUTING.md) for setup, checks, and the content workflow. Participation is covered by [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md); report vulnerabilities through [SECURITY.md](SECURITY.md). Release notes live in [CHANGELOG.md](CHANGELOG.md).

Before opening a pull request, run:

```bash
npm run lint
npm run verify
npm run audit:ui
npm run smoke:browsers
npm run audit:deps
```

Keep the site free of a build step and runtime dependencies. Use the spacing tokens in `SPACING.md`, keep progress storage compatible with `kodingu.progress.v1`, and add a migration for schema changes. [AGENTS.md](AGENTS.md) lists the repository rules.

## Credits

- Icons: [Lucide](https://lucide.dev) (ISC).
- Fonts: Shippori Mincho, Public Sans, and IBM Plex Mono, self-hosted as Latin woff2 subsets.
- Syllabus references: [MDN Web Docs](https://developer.mozilla.org/en-US/) and [W3Schools](https://www.w3schools.com/).
- Design and copy rules: [anti-slop](https://github.com/miqdadbadjuber/anti-slop).
- Source: [eiaiproject/Kodingu](https://github.com/eiaiproject/Kodingu).

## License

MIT. See [LICENSE](LICENSE). The bundled fonts are under the SIL Open Font License 1.1; see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

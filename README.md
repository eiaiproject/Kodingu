# Kodingu

Kodingu is a small, static school for the web. It teaches HTML, CSS, and JavaScript through short lessons that a learner reads, practices, and checks in the browser. There is no account, backend, runtime framework, or AI tutor. Progress, quiz answers, and code drafts stay in the learner's browser.

[Open the site](https://kodingu.pages.dev/) · [Browse the learning path](https://kodingu.pages.dev/catalog) · [Start the first HTML lesson](https://kodingu.pages.dev/lesson?course=html&lesson=html-01)

## At a glance

| Course | Modules | Lessons | Lesson XP | Scope |
| --- | ---: | ---: | ---: | --- |
| HTML | 8 | 32 | 815 | Document structure, semantic content, links, forms, media, metadata, and accessible page structure |
| CSS | 4 | 19 | 490 | Selectors, cascade, typography, box model, flexbox, grid, responsive layout, and components |
| JavaScript | 5 | 19 | 490 | Values, functions, arrays, objects, DOM updates, events, state, JSON, async shape, and local storage |

That is **70 lessons**. Six optional practice challenges and four guided projects add **615 XP**, for **2,410 XP** across the site. Lesson XP, project XP, and challenge XP are separate; optional practice does not change course completion or certificate eligibility.

The interface and lesson content are written in English.

## What makes it different

- **One idea per lesson.** The reading explains a concept, the quiz checks it, and the code task applies it.
- **Real browser checks.** HTML, CSS, and JavaScript exercises run against the learner's current code, not a multiple-choice imitation of it.
- **No hidden setup.** The site is plain HTML, CSS, and native ES modules. There is no build step and no runtime dependency.
- **Local-first learner data.** Progress and drafts are stored in `localStorage`; the site does not require an account or send learning data to a server.
- **A visible reading path.** Every lesson has a static reading page that works without JavaScript, and every module ends with an optional recall prompt.
- **Honest boundaries.** The preview is a sandboxed snapshot. The certificate is a local record, not a verified credential. Those limits are stated in the interface, not hidden.

## How a lesson works

A lesson has four stages: **Learn**, **Quiz**, **Code**, and **Complete**.

1. **Learn** explains one idea, with examples and a stated goal.
2. **Quiz** checks understanding. A wrong answer asks the learner to try again; the explanation appears only after a correct answer.
3. **Code** opens the workspace with the task, requirements, preview, and automated checks. **Run** refreshes the preview. **Check code** reports which checks pass. A hint and an explained solution are available.
4. **Complete** opens when the quiz is correct and every check passes for the current code. Finishing records the lesson and adds its XP.

The stage tabs are keyboard accessible, and the URL hash keeps the current stage addressable. A course page lists every module and lesson, keeps the next action in one place, and offers an optional module review with a hidden answer. Reviews add no XP and do not gate completion.

Each lesson also has a generated reading page, for example [A page is a tree](https://kodingu.pages.dev/lessons/html-01). The static page includes the explanation, examples, and the task hint; when a lesson has a concept diagram, the static page includes that diagram and its text alternative too. The page does not need JavaScript to be read.

Four accessible concept diagrams cover the document tree, the CSS box model, flex axes, and event flow. Each diagram has a caption and a visible text alternative.

## Practice and projects

[Practice](https://kodingu.pages.dev/practice) contains six optional challenges, two per language. Each has a starter, a preview, automated checks, and its own XP. Challenges are separate from course progress.

[Projects](https://kodingu.pages.dev/projects) contains four guided builds:

- a recipe page;
- a reading room;
- a field notes counter;
- a small studio page.

Each project is a single HTML file with a brief, a workspace, and a self-check list. The learner downloads the file to test real interactions in their own browser, then checks the requirements they can verify. Project solutions are described from the brief; they are not published as screenshots. Project XP is independent of course completion.

## The workspace

On screens wider than 900px, the editor and preview sit side by side, with the checks panel below them. The **Split** menu can give more room to the code or the preview. **Expand** widens the preview across the workspace, and **Hide** removes it temporarily.

The preview can use **Fit**, **375 px**, **768 px**, or **1024 px** widths. A preset width triggers the same media queries that a phone or tablet would see, so responsive behavior can be checked without leaving the lesson.

At 900px and below, the workspace becomes **Code**, **Preview**, and **Checks** tabs. The action bar is sticky at the bottom of the viewport, but becomes static while the editor has focus so the on-screen keyboard does not cover it. **Return to code** is available from the result panels.

The editor includes a line-number gutter, a three-step text size, automatic draft saving, undo and redo, reset, and **Download code**. Reset returns the starter and clears the draft. In lessons and challenges, the previous code can be restored until the learner edits, resets again, or leaves the page. Resetting a project is permanent. The interface says which behavior applies.

JavaScript and project previews run once and show a snapshot of the result. The sandbox is intentionally isolated: network access and persistent page storage behave differently from a normal website. To test live interactions, the learner downloads the file and opens it in their own browser.

## Progress, certificates, and offline use

[Progress](https://kodingu.pages.dev/progress) starts with the next place to continue, then shows XP, streak, course completion, certificates, and recent activity. It ends with data management and a link to the standalone website guide.

Completing every lesson in a course opens a **local certificate**. The learner adds a name and uses **Print or save as PDF**. The certificate is explicitly described as a local record, not a verified credential.

### Learner data

All learner data stays in this browser.

- **Back up progress** downloads a JSON file containing learning progress and the certificate name. Code drafts are not included; they can be downloaded separately from the editor or a project.
- **Restore backup** replaces progress in this browser with the selected file. Drafts are left untouched, and the confirmation dialog warns before replacing anything.
- **Delete learning data** removes progress, lesson, challenge, and project drafts, the last lesson visit, and the certificate name. The dialog states that scope, warns that it cannot be undone, and offers a backup first.

The site follows the system theme by default. The header control offers **System**, **Light**, and **Dark**.

### Offline use

After a first visit, the service worker can serve saved pages offline. The offline page checks the active cache and lists reading pages and the last lesson that are actually available. Media may still need a connection. **Retry** reloads after reconnecting.

## From Kodingu to a real website

The exercises run inside a restricted preview. [From Kodingu to your own website](https://kodingu.pages.dev/guides/your-own-website) is a hand-authored guide that turns one complete example into three real files:

```text
field-notes/
  index.html
  styles.css
  script.js
```

The guide covers file structure, relative paths, running the page locally, rebuilding the supplied HTML fixture for a CSS or JavaScript lesson, browser developer tools, keyboard checks, and common failures. The guide is linked from Progress. `npm run verify` extracts the displayed examples into three temporary files and checks them in Chromium over local HTTP and from disk.

## Accessibility and trust

Kodingu is built to be usable with a keyboard and readable without JavaScript. The site includes skip links, visible focus styles, labelled controls, semantic landmarks, reduced-motion handling, and contrast-checked colors. Automated checks cover focus, overflow, touch targets, prose measure, and contrast; they are not a formal WCAG certification or a screen-reader study.

The site ships a Content Security Policy and sandboxed previews. It does not load third-party analytics or runtime libraries. The interactive checks run only against the learner's current document. A downloaded project runs outside the Kodingu sandbox, and the project UI says so.

## Run the site locally

Requirements: **Node.js 22 or newer**.

```sh
git clone https://github.com/eiaiproject/Kodingu.git
cd Kodingu
npm ci --ignore-scripts
npm run dev
```

Open [http://localhost:4173](http://localhost:4173). The development server applies `_headers`, so local pages use the same Content Security Policy as production.

The site itself has no install step. npm packages are used only for the local server, content generators, and verification.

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
├── scripts/                  Local server, generators, verification harness
├── sw.js                     Service worker and cache manifest
└── _headers                  Hosting and security headers
```

### Routes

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

The header hides its global learning action on course pages so the course's own Start, Continue, or Review control is the single resume action. On course and lesson pages the current course context is kept visible.

## Content workflow

Course and lesson copy lives in `assets/js/data/data.js` and the related `data-*.js` modules. Those authored files are the source of truth.

Do **not** edit these generated outputs by hand:

- `assets/js/data/course-index.js`
- `assets/js/data/lessons/`
- `lessons/`
- `sitemap.xml`

After changing lesson text, titles, minutes, XP, checks, or module reviews, regenerate the derived files:

```sh
npm run course-index
npm run pages
npm run sitemap
```

`npm run course-index` regenerates the course index and the per-lesson data modules. `npm run pages` regenerates the static reading pages. `npm run sitemap` updates the sitemap. Commit the authored source and generated output together.

The guide in `guides/` is hand-authored, so it is not regenerated. When adding or moving one, update its sitemap entry and the service worker shell. Bump the cache name in `sw.js` whenever the application shell changes.

### Lesson data extensions

- A module may include an optional `review` object with `prompt` and `answer`. It renders as a disclosure on the course page and adds no XP.
- Lesson theory may include a `diagram` block with `name`, `caption`, and `text`. The current renderer supports `tree`, `box-model`, `flex-axes`, and `event-flow`. A new name must be added to `assets/js/core/diagram.js` and the verification contract before it is used.
- Lesson challenges must keep their hints, solutions, tests, and starter inputs aligned. A requirement should be visible before the solution.

## Verification

Install the browser engines once:

```sh
npx playwright install chromium firefox webkit
```

Then run the checks that match the change:

| Command | What it covers |
| --- | --- |
| `npm run lint` | ESLint over site modules and tooling scripts |
| `npm run verify` | Curriculum data, generated output, headers and CSP, SEO, storage migrations, offline behavior, every lesson, challenge, project, and the guide |
| `npm run audit:ui` | Layout, overflow, prose measure, contrast, focus, touch targets, duplicate ids, and reduced-motion behavior |
| `npm run smoke:browsers` | Key page and interaction checks in Firefox and WebKit |
| `npm run audit:deps` | Production dependency audit; the site has no runtime dependencies |
| `git diff --check` | Whitespace errors in the working diff |

`npm run verify` is the main gate and takes several minutes because it drives Chromium through every learning flow. The UI audit includes negative fixtures, so a broken prose or overflow detector is caught as well as a real layout failure.

GitHub Actions runs the main suite on Node.js 22 and 24, the browser smoke checks on Firefox and WebKit, CodeQL analysis, and a gitleaks history scan.

## Deployment

Cloudflare Pages serves the repository root as static files with an empty build command. `_headers` supplies the security policy, cache rules, and the media headers needed by the HTML lessons. There is no server process to deploy.

Do not weaken the CSP, sandbox attributes, or header rules to make a preview work. If a lesson needs a new runtime capability, document the boundary and verify it in the browser instead.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a change. For interface work, read [DESIGN.md](DESIGN.md) and [SPACING.md](SPACING.md). Report security issues privately using [SECURITY.md](SECURITY.md). Notable changes are recorded in [CHANGELOG.md](CHANGELOG.md).

## License

Kodingu is released under the [MIT license](LICENSE). Font and icon licenses are listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

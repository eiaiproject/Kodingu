# Kodingu

Kodingu teaches HTML, CSS, and JavaScript through short lessons that you read, practise, and check in the browser. There is no account, no backend, and no AI tutor. Progress and drafts stay in your browser.

[Open Kodingu](https://kodingu.pages.dev/) · [Browse the catalog](https://kodingu.pages.dev/catalog) · [Start the first HTML lesson](https://kodingu.pages.dev/lesson?course=html&lesson=html-01)

## What you can learn

| Course | Modules | Lessons | XP | Topics |
| --- | ---: | ---: | ---: | --- |
| HTML | 8 | 32 | 815 | Document structure, semantic markup, links, forms, media, and accessible page structure. |
| CSS | 4 | 19 | 490 | Selectors, the cascade, typography, layout, responsive design, and components. |
| JavaScript | 5 | 19 | 490 | Language fundamentals, DOM updates, events, application state, and browser storage. |

That is 70 lessons. Six extra practice challenges and four guided projects add 615 XP, so the full site offers 2,410 XP.

## How a lesson works

Choose **Learn** to see every course with its size, estimated time, progress, and the next action. A course page lists all lessons by module and keeps one place to start, continue, or review. Each lesson has four stages:

1. **Learn** explains one idea with examples and a goal.
2. **Quiz** checks understanding. A wrong answer asks you to retry; the explanation appears after a correct answer.
3. **Code** opens the editor with the task, requirements, live preview, and automated checks. **Run** refreshes the preview; **Check code** reports which checks pass. Hints and a solution are available here.
4. **Complete** unlocks when the quiz is correct and every check passes for the current code. Finishing records the lesson and adds XP.

The stage control is keyboard accessible, and the URL hash keeps a stage addressable. Each lesson also has a static reading page, for example [A page is a tree](https://kodingu.pages.dev/lessons/html-01), which works without JavaScript.

## Practice and projects

[Practice](https://kodingu.pages.dev/practice) has six optional challenges, two per language. Each challenge has a task and automated checks, and awards XP without affecting course completion.

[Projects](https://kodingu.pages.dev/projects) has four guided builds: a recipe page, a reading room, a field notes counter, and a small studio page. Each project runs in one HTML file and pairs a written outcome with a checklist. Use **Download** to test the saved file in a browser, then mark the requirements you can verify. Project XP is independent of course completion.

## The workspace

On wide screens the editor and preview share one row. Use **Split** to give either side more room, and **Expand** to work on the preview alone. The preview offers **Fit**, **375 px**, **768 px**, and **1024 px** widths so fixed breakpoints can be tested honestly.

Below 900px the workspace becomes **Code**, **Preview**, and **Checks** tabs. The action bar leaves its sticky position while you type, so the keyboard does not cover it, and **Return to code** takes you back from the results. A preset width of 375px, 768px, or 1024px triggers the same media queries on a phone.

The editor saves drafts when browser storage is available. **More** holds text size, keyboard shortcuts, undo and redo, reset, and **Download code**. Resetting a lesson or challenge can be undone until you edit again, reset again, or leave the page. Resetting a project is permanent.

JavaScript and project previews run once and show a snapshot. The sandbox is intentionally isolated; to test interactive project behaviour, download the file and open it in your own browser.

## Progress, backups, and offline use

[Progress](https://kodingu.pages.dev/progress) starts with where to resume, then shows course completion, XP, streaks, and recent activity. Completing every lesson in a course unlocks an unverified local certificate: add your name and use **Print or save as PDF**.

- **Back up progress** downloads a JSON file containing progress and your certificate name. Code drafts are not included; download them separately from the editor or project.
- **Restore backup** replaces progress in this browser with the selected file. Drafts are left untouched, and the dialog warns before replacing anything.
- **Delete learning data** removes progress, drafts, the last lesson visit, and the certificate name. The confirmation dialog states that scope and offers a backup before deletion.

After a first visit, the service worker can serve saved pages offline. The offline page lists the pages it can verify in the active cache and offers the last lesson when its page and modules are available. Media may still require a connection; use **Retry** after reconnecting.

The site follows your system theme by default. The header control offers **System**, **Light**, and **Dark**.

## Run the site locally

Use Node.js 22 or newer.

```sh
git clone https://github.com/eiaiproject/Kodingu.git
cd Kodingu
npm ci --ignore-scripts
npm run dev
```

Open [http://localhost:4173](http://localhost:4173). The development server applies `_headers`, so local pages use the same content security policy as production.

## Architecture

The site is plain HTML, CSS, and native JavaScript modules. There is no build step, framework, bundler, or runtime dependency. npm packages exist only to run the local server, generators, and verification. Cloudflare Pages serves the repository root as static files.

| Path | Purpose |
| --- | --- |
| Root HTML files | Page shells for the catalog, lesson, practice, projects, progress, certificate, offline page, and error page. |
| `assets/js/pages/` | One controller per interactive page. |
| `assets/js/core/` | Shared navigation, theme, storage, SEO, and preview helpers. |
| `assets/js/editor/` | Editor controls, history, workspace layout, and sandboxed execution. |
| `assets/js/data/` | Course, lesson, challenge, and project source data, plus generated lesson modules. |
| `assets/css/` | Design tokens, application styles, and static reading styles. |
| `lessons/` | Generated reading pages. |
| `scripts/` | Local server, content generators, and verification harness. |
| `sw.js` and `_headers` | Offline caching and hosting headers. |

Public routes use extensionless URLs such as `/course-html` and `/lessons/html-01`. The header hides its global action on course pages, so the course's own Start, Continue, or Review button is the only resume action.

## Edit lesson content

Course and lesson copy lives in `assets/js/data/data.js` and the related `data-*.js` modules. Do not edit `assets/js/data/course-index.js`, `assets/js/data/lessons/`, or the files in `lessons/` by hand.

After changing lesson text, titles, minutes, XP, or checks, regenerate the derived files:

```sh
npm run course-index
npm run pages
npm run sitemap
```

Commit the source edits and generated output together. Bump the cache name in `sw.js` whenever the application shell changes.

## Verify changes

```sh
npx playwright install chromium firefox webkit
npm run lint
npm run verify
npm run audit:ui
npm run smoke:browsers
npm run audit:deps
```

- `lint` runs ESLint over the site modules and tooling scripts.
- `verify` checks curriculum data and drives Chromium through every lesson, challenge, project, route, and offline behaviour. It also covers the reading measure, dialogs, keyboard paths, and responsive workspace.
- `audit:ui` checks layout, prose line length, contrast, focus, touch targets, and reduced motion. Fixtures must catch overlong or clipped prose as well as accept a correctly capped column.
- `smoke:browsers` repeats key page and interaction checks in Firefox and WebKit.
- `audit:deps` runs the npm audit without development dependencies.

GitHub Actions runs the main suite on Node.js 22 and 24, and the browser smoke checks on Firefox and WebKit. CodeQL and a gitleaks history scan run alongside.

## Deployment

Cloudflare Pages deploys `main` from the repository root with an empty build command. All URLs are static, and `_headers` supplies the security policy, cache rules, and the media headers needed by the HTML lessons.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) for the workflow, [DESIGN.md](DESIGN.md) and [SPACING.md](SPACING.md) before changing the interface, and [SECURITY.md](SECURITY.md) to report a vulnerability privately. Notable changes are recorded in [CHANGELOG.md](CHANGELOG.md).

## License

Kodingu is released under the [MIT license](LICENSE). Font and icon licenses are listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

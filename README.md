# Kodingu

Kodingu teaches HTML, CSS, and JavaScript through short lessons you can read, edit, and check in your browser. The site runs without an account. Progress and drafts stay in the browser you use for learning.

[Open Kodingu](https://kodingu.pages.dev/) · [Browse courses](https://kodingu.pages.dev/catalog) · [Start the first HTML lesson](https://kodingu.pages.dev/lesson?course=html&lesson=html-01)

## Learn and practice

| Course | Modules | Lessons | Topics |
| --- | ---: | ---: | --- |
| HTML | 8 | 32 | Document structure, semantic markup, links, forms, media, and accessible page structure. |
| CSS | 4 | 19 | Selectors, the cascade, typography, layout, responsive design, and CSS components. |
| JavaScript | 5 | 19 | Language fundamentals, DOM updates, events, application state, and browser storage. |

Start in **Learn** to choose a course. The catalog shows the course size, estimated time, progress, and where to start or resume. Each lesson has four stages.

1. **Learn** explains the lesson goal with examples.
2. **Quiz** checks your understanding. You can retry and read the explanation after answering correctly.
3. **Code** opens the editor with the task, requirements, preview, and checks. Use **Run** to refresh the preview and **Check code** to see which checks passed. Hints and a solution are available in this stage.
4. **Complete** lets you finish after the quiz is correct and all checks pass for your current code. Finishing records the lesson and adds XP.

[Practice](https://kodingu.pages.dev/practice) offers six extra challenges, two per language. Each has a task and automated checks. [Projects](https://kodingu.pages.dev/projects) offers four guided builds, including a recipe page and a field notes counter. Each project works in one HTML file. Use **Download** to test the saved file in your browser, then mark each requirement in the project's self-check list. Challenges and projects earn XP independently of course completion.

Each lesson also has a [reading page](https://kodingu.pages.dev/lessons/html-01) with the explanation and examples available without JavaScript.

## Workspace

On wide screens, the editor and preview sit side by side. Use **Split** to give either pane more space. On narrow screens, use the **Code**, **Preview**, and **Checks** tabs where available. **Return to code** takes you back to the editor from the results.

The preview has **Fit**, **375 px**, **768 px**, and **1024 px** width settings. The fixed settings change the iframe width, so you can test responsive CSS. JavaScript and project previews show a snapshot after the script runs. For interactive project behavior, open your own downloaded HTML in a browser. Its scripts run outside the Kodingu preview sandbox.

The editor saves drafts when browser storage is available. Open **More** to find text size, keyboard shortcuts, undo and redo, reset, and **Download code**. A lesson or challenge reset can be restored until you edit again, reset again, or leave the page. Project reset is permanent. The site theme follows your system by default, and the header theme control offers **System**, **Light**, and **Dark**.

## Progress, backups, and offline use

[Progress](https://kodingu.pages.dev/progress) shows where to resume, course completion, XP, streaks, and recent activity. Completing every lesson in a course unlocks an unverified local certificate. Add your name and use **Print or save as PDF**.

- **Back up progress** downloads a JSON file with progress and your certificate name. Download code separately from the editor or project.
- **Restore backup** replaces progress in this browser with the selected backup and leaves code drafts intact.
- **Delete learning data** removes browser-local progress, drafts, the last lesson visit, and the certificate name. The app asks you to confirm first.

After a visit, the service worker can make saved pages available offline. The fallback lists pages it can verify in the active cache. When it can verify the last lesson's page and required modules, it offers that lesson. Some media may still need a connection. Use **Retry** after reconnecting.

## Run locally

Use Node.js 22 or newer with npm.

```sh
git clone https://github.com/eiaiproject/Kodingu.git
cd Kodingu
npm ci --ignore-scripts
npm run dev
```

Open [http://localhost:4173](http://localhost:4173). The development server applies the headers from `_headers` so local previews use the site's content security policy.

## Repository layout

Kodingu serves plain HTML, CSS, and native JavaScript modules. The npm dependencies support development and verification. Deployment serves the repository root directly.

| Path | Purpose |
| --- | --- |
| Root HTML files | Page shells for the catalog, workspace, practice, projects, and progress. |
| `assets/js/pages/` | Controllers for each interactive page. |
| `assets/js/core/` | Shared navigation, theme, storage, and preview helpers. |
| `assets/js/editor/` | Editor controls, history, workspace layout, and sandboxed execution. |
| `assets/js/data/` | Course, lesson, challenge, and project source data alongside generated lesson modules. |
| `assets/css/` | Shared tokens, app styles, and static reading styles. |
| `lessons/` | Generated reading pages. |
| `scripts/` | Local server, content generators, and verification tools. |
| `sw.js` and `_headers` | Offline caching and hosting headers. |

### Edit lesson content

Edit the source in `assets/js/data/data.js` and the related `data-*.js` modules. Regenerate the course index, individual lesson modules, reading pages, course overviews, and sitemap with the following commands.

```sh
npm run course-index
npm run pages
npm run sitemap
```

Commit the source edits and their generated output together. Update the cache version in `sw.js` when you change the app shell.

## Verify changes

```sh
npx playwright install chromium firefox webkit
npm run lint
npm run verify
npm run audit:ui
npm run smoke:browsers
npm run audit:deps
```

- `verify` checks the curriculum data and exercises lessons, challenges, projects, routes, and offline behavior in Chromium.
- `audit:ui` checks responsive layout, text contrast, focus, touch target sizes, and reduced motion. It prints the results in the terminal.
- `smoke:browsers` checks key pages and interactions in Firefox and WebKit.
- `audit:deps` runs the npm dependency audit with development dependencies omitted.

GitHub Actions runs the main verification suite on Node.js 22 and 24. Firefox and WebKit smoke checks run in a separate job.

## Deployment and contributions

Cloudflare Pages serves the site from `main` with the repository root as the output directory and an empty build command. Public routes use extensionless URLs such as `/course-html` and `/lessons/html-01`.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the contribution workflow, [DESIGN.md](DESIGN.md) and [SPACING.md](SPACING.md) for UI changes, and [SECURITY.md](SECURITY.md) for private vulnerability reporting. Changes are recorded in [CHANGELOG.md](CHANGELOG.md).

## License

Kodingu is licensed under [MIT](LICENSE). Font and icon licenses are listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

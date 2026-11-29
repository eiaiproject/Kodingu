# Kodingu design direction

## What this is

Kodingu is a small, quiet learning workspace for the web. It teaches HTML, CSS, and JavaScript through short lessons that are read, written, and checked in the browser. There is no account, no paywall, and no AI tutor.

The current release opens all three courses: 32 HTML lessons, 19 CSS lessons, and 19 JavaScript lessons.

Design Read: a beginner coding school for quiet learners, in a Zen minimal Japanese-print style, dial ENERGY 3 / RHYTHM 5 / MOTION 2. The reading surface stays editorial and calm; the coding surface is compact and functional.

## Audience

Beginners who want structure without noise. They may be learning on a phone between other tasks, or on a laptop after work. They need clear language, honest status, and a page that does not perform at them.

## Personality

Patient, precise, calm, and direct. Encouraging without cheerleading. The product should feel like a well-made workbook, not a game show.

## Visual language

Zen minimal with a Japanese accent. The accent is a vermilion seal, not a theme park. No torii gates, cherry blossoms, kanji decoration, or faux-Japanese typography. The restraint is the reference.

- **Paper:** `#F3EFE6` for the page, `#FAF7F0` for raised surfaces, `#EAE4D8` for sunken bands.
- **Sumi ink:** `#1F1D1A` for primary text, `#4A463F` for secondary text, `#6B655B` for meta text.
- **Vermilion seal:** `#B23A2F` for the single accent. It marks the brand, the active lesson, and the primary action. It does not color every icon, border, and heading.
- **Lines:** `#D6CFC2` for quiet rules, `#B9B0A1` for stronger borders.
- **Support colors:** `#2F6B4F` for passed checks, `#8A5A1F` for in-progress labels. Both are used only when they carry state.

Dark mode is a sumi inversion: `#191817` paper, `#F0EBE1` ink, `#E0604F` accent. It is a working theme, not a filter.

All contrast pairs were checked against WCAG AA before shipping. Normal text is at least 4.5:1; large text and UI boundaries are at least 3:1.

## Typography

- **Display: Shippori Mincho.** A Japanese Mincho face with Latin support. It gives headings the calm, printed quality of a workbook. It is not used for body text because long reading in a serif at UI sizes is slower here.
- **Body: Public Sans.** A neutral, highly legible sans with a plain voice. It keeps instructions and controls out of the way.
- **Code: IBM Plex Mono.** Distinct glyphs for `0/O`, `1/l/I`, and punctuation. Code is the subject, so the mono face is functional, not decorative.

No large monospace headings. No uppercase labels with wide tracking. Labels are sentence case.

## Layout

- Public pages use the 1200-class shell. Desktop uses a 12-column grid with an asymmetric hero: 6 columns of copy, 6 columns of product demo.
- Reading is capped near 760px. The learning workspace is a separate, wider shell of up to 1560px, so the editor and preview are never constrained by the reading measure.
- A lesson moves through four stages: Learn, Quiz, Code, and Complete. The stage control is available from the top of the lesson, and Code opens the workspace in one action.
- The desktop outline is a 256px sticky column grouped by module, with global lesson numbers and per-module completion. Below 1080px it becomes a disclosure above the lesson.
- On a wide workspace, the editor and preview share the row and the checks sit beneath them. Below 900px the workspace becomes one panel at a time with Code, Preview, and Checks tabs and a sticky action bar.
- The preview uses a real 375, 768, or 1024px iframe when a preset is selected. A wide iframe scrolls inside its panel. Desktop controls can expand, hide, and restore the preview. JavaScript output is a snapshot, and the panel labels stale output and errors.
- Section spacing varies: the method band is tight and sunken, the catalog is open, the progress section is split. The rhythm is not one repeated centered stack.
- The lesson demo in the hero is the only content surface that lifts as product proof. The open mobile menu and compact menus may also lift while they sit above the page.

## Motion

Dial: **ENERGY 3 / RHYTHM 5 / MOTION 2**.

Hover, focus, and state transitions only. 120 to 180ms. One explicit stage or panel change may scroll its heading into view. No scroll reveals, no parallax, no looping pulses. The product is a reading and writing surface, so motion stays out of the way.

## Iconography

All icons come from [Lucide](https://lucide.dev), ISC licensed. The set is used at 16 to 20px with a 2px stroke. Icons appear only where they carry meaning: course, lesson, run, preview, hint, streak, XP, certificate, warning, and state.

The brand mark is the Lucide `Code` glyph in a vermilion square. It is a placeholder until the owner supplies a final logo. The favicon uses the same glyph.

No emoji. No hand-drawn SVG icons. No sparkle, star, magic, lightning, robot, or orb icons.

## Voice

Plain English. Short sentences. Address the learner as "you". Name the action and the result. Avoid em dashes, exclamation marks, and marketing vocabulary. No invented statistics, testimonials, customers, or claims.

Examples:

- "Start the HTML course" instead of "Get started".
- "Your progress stays in this browser" instead of "Sync everywhere".
- "The preview shows the page after your script runs" instead of "Live coding magic".

## What this design avoids

- Blue-purple gradients, glow, glass, and neon.
- Bento grids, three identical feature cards, three-step "How it works" sections, and fake terminal windows.
- Pill-shaped buttons, inputs, and cards. Radius is 2px for controls and 4px for surfaces.
- Decorative left stripes, status dots without state, and arrows on every button.
- Fake social proof, fake metrics, and fake people.
- AI vocabulary and AI features.

## Decision log

- **Paper and ink palette:** it supports long reading and gives the vermilion accent a quiet field to land on.
- **One accent:** the seal marks action and current state, so it stays meaningful.
- **Shippori Mincho for display:** it carries the Japanese print influence without turning the UI into costume.
- **Public Sans for body:** it keeps instructions plain and legible at small sizes.
- **Asymmetric hero:** the copy and the working lesson demo are different jobs, so they get different widths.
- **One content shadow:** the demo is the only content surface that needs to sit above the page. The mobile menu is an overlay and may lift while open.
- **Radius follows role:** controls and chips use 2px, framed surfaces use 4px, compact overlay menus use 6px, and the printable certificate stays square because it stands in for paper.
- **Reading and coding are different surfaces:** a 760px measure serves reading, while the workspace uses the available width. Sharing one capped column made the editor and preview unusable on desktop.
- **Stages instead of a long scroll:** Learn, Quiz, Code, and Complete keep one activity in focus without adding a mandatory reading gate. Quiz and Code can be opened immediately.
- **Mobile switches panels:** one active workspace panel with Code, Preview, and Checks tabs is better than stacking a full editor above a full preview and a check list.
- **Autosave tells the truth:** the save label changes only after a real write, and a failed write tells the learner to copy or download the code. A timer finishing is not a save.
- **Preview controls are explicit:** viewport presets use a real iframe width, stale output is labeled, and the JavaScript preview is called a snapshot because it does not stay interactive.
- **No motif pattern:** the chosen direction is Zen minimal, so texture would add noise without meaning.
- **Working light and dark themes:** the product is content-first, so the reader gets the choice.
- **System-aware theming:** the page follows the system scheme by default and uses `light-dark()` tokens, so native UI stays in sync; an explicit choice pins the scheme until the reader returns to system.
- **44px controls on mobile:** the audience may be learning on a phone between other tasks, so the primary controls need a comfortable target.
- **Empty and error states:** progress can be empty and a URL can be wrong, so both are designed instead of leaving a blank panel.
- **HTML before CSS:** a complete HTML course is more useful than three empty catalogs, so HTML opened first.
- **CSS foundations before layout:** selectors, the cascade, color, type, and the box model are the base for flexbox and responsive work, so they come first.
- **JavaScript runs in sandboxed frames:** the preflight uses a worker inside a sandboxed frame, and the real run uses another sandboxed frame, so the main page never evaluates learner code and no learner code reaches site storage.
- **No economy on top of learning:** tokens, a weekly league, daily missions, and freeze chests added state to maintain without making the next lesson better, so progress stays XP, streak, history, and certificates.
- **Certificates are local records:** the page prints a real record of finished work and says plainly that Kodingu does not verify it.
- **Projects use one file:** a project should be openable after download without a build step, so the workspace and the saved file stay the same HTML document.
- **Project checks are manual:** a finished page has copy, layout, and behavior that a selector test cannot judge, so the learner opens the preview and checks each requirement.
- **Extra challenges stay outside the courses:** optional practice should add XP without inflating course completion or certificate eligibility.
- **One workspace, three languages:** projects and challenges reuse the lesson editor, checks, and draft behavior, so the site has one interaction model to learn and maintain.
- **Homepage outcomes before method:** a learner should see what they will build, the order, and real project examples before a repeated explanation of how the site works. The hero demo stays short enough to read in one glance.
- **Catalog is a path, not a card grid:** three courses are a sequence. Real totals, learner state, and one resume action carry more meaning than repeated “Open” links.
- **Course modules are disclosures:** all lessons stay directly reachable, but only the active module opens. This preserves the whole syllabus without a 4,000px wall of rows.
- **Project proof is written, not staged:** the public data has no canonical solution screenshots, so the library states one real outcome in text instead of inventing a browser mockup or using stock art.
- **Progress starts with the next action:** Resume, per-course continue links, and certificate remainders come before XP and streak totals. History is available without dominating the page.
- **Destructive data actions use a dialog:** backup, restore, and delete each state their scope. The dialog starts on Cancel, offers a backup before deletion, and restores focus after Escape or cancel.

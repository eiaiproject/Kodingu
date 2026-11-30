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

- **Paper:** `#F8F7F4` for the page, `#FFFFFF` for working surfaces, `#EFEEE9` for sunken bands, and `#F3F4F2` for the editor.
- **Sumi ink:** `#232320` for primary text, `#54534C` for secondary text, `#6B695F` for metadata.
- **Vermilion seal:** `#B23A2F` for the single accent. It marks the brand, the active lesson, and the primary action. It does not color every icon, border, and heading.
- **Lines:** `#DAD8D1` for quiet rules and `#8C8578` for control boundaries. The stronger control border stays distinct on the sunken surface.
- **Support colors:** `#2F6B4F` for passes, `#8A5A1F` for in-progress labels, and `#A32F26` for errors. Text and icons identify the state.

Dark mode uses `#181918` paper, `#212220` working surfaces, `#292B28` sunken bands, `#141513` editor paper, `#F0EFEA` ink, and `#E47766` accent. Its functional control border is `#7A7D74`. Preview documents keep their authored colors, on white by default.

The UI audit checks normal text at 4.5:1 and large text at 3:1. Focus outlines and functional boundaries target 3:1. The lightweight audit requires separate review of boundaries, disabled controls, and content it cannot measure.

## Typography

- **Display: Shippori Mincho.** A Japanese Mincho face with Latin support. It gives headings the calm, printed quality of a workbook. It is not used for body text because long reading in a serif at UI sizes is slower here.
- **Body: Public Sans.** A neutral, highly legible sans with a plain voice. It keeps instructions and controls out of the way.
- **Code: IBM Plex Mono.** Distinct glyphs for `0/O`, `1/l/I`, and punctuation. Code is the subject, so the mono face is functional, not decorative.

No large monospace headings. No uppercase labels with wide tracking. Labels are sentence case.

## Layout

- Public pages use the 1200-class shell. Desktop uses a 12-column grid with an asymmetric hero: 6 columns of copy, 6 columns of product demo.
- The lesson shell can reach 1560px. Stage controls and the coding workspace use that width. Reading prose sits in a left-aligned column capped at `68ch` (about 65 characters in Public Sans here), so a long explanation does not run the full shell. Code examples and wide tables keep the full column and scroll locally. Static lessons keep their 780px article column with the same prose cap.
- A lesson moves through four stages: Learn, Quiz, Code, and Complete. The stage control is available from the top of the lesson, and Code opens the workspace in one action.
- The desktop outline is a 256px sticky column grouped by module, with global lesson numbers and per-module completion. Below 1080px it becomes a disclosure above the lesson.
- From 901px, individually named editor and preview regions share the row with an adjustable split, and the checks sit beneath them. At 900px and below, Code, Preview, and Checks use a tab list. The action bar goes into normal flow when the textarea has focus.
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
- Pill-shaped buttons, inputs, and cards. Controls use 4px, working surfaces 6px, and menus and dialogs 10px. The printed certificate stays square.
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
- **Radius follows role:** controls and chips use 4px, working and framed surfaces use 6px, overlay menus and dialogs use 10px, and the printable certificate stays square because it stands in for paper.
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
- **Reading measure inside a wide shell:** the editor, preview, and code examples need width, while prose needs a short line. Keeping the shell wide and capping only prose at `68ch` preserves both, and left-aligning that column keeps it with the lesson heading.
- **Homepage outcomes before method:** a learner should see what they will build, the order, and real project examples before a repeated explanation of how the site works. The hero demo stays short enough to read in one glance.
- **Catalog is a path, not a card grid:** three courses are a sequence. Real totals, learner state, and one resume action carry more meaning than repeated “Open” links.
- **Course modules are disclosures:** all lessons stay directly reachable, but only the active module opens. This preserves the whole syllabus without a 4,000px wall of rows.
- **Project proof is written, not staged:** the public data has no canonical solution screenshots, so the library states one real outcome in text instead of inventing a browser mockup or using stock art.
- **Progress starts with the next action:** Resume, per-course continue links, and certificate remainders come before XP and streak totals. History is available without dominating the page.
- **Course pages have one resume action:** the course rail owns Start/Continue/Review; the global header CTA is suppressed on course-specific pages so it cannot contradict the course action.
- **Destructive data actions use a dialog:** backup, restore, and delete each state their scope. The dialog is centered, starts on Cancel, offers a backup before deletion, keeps the destructive action last on phones, and restores focus after Escape or cancel.

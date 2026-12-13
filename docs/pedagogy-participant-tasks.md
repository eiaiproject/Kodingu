# Participant task sheets — Pedagogical Validation 2.1

Use fictional content and a disposable local copy. Do not include private information. You may stop or request help at any time. The facilitator will explain the permitted tools, time allowance and accommodations; assistance is recorded separately from independent work. These are task sheets, not solutions or automated Kodingu checks.

For each task, submit your source (HTML/CSS/JS as appropriate), describe one design decision, record the tests you actually ran and note any remaining problem. Do not use the original Kodingu exercise solution during an independent measurement phase. Use only the assigned variant; the other variants are reserved for other phases.

## HTML — structure and semantics

Create one complete HTML document with a language, encoding, page title, visible main heading, meaningful subheadings, an unordered list of supplies, an ordered set of steps and a working same-page link to the steps.

| Variant | Scenario | Content |
| --- | --- | --- |
| A | Library event | Supplies: notebook, pencil, library card. Steps: register, choose a book, join the discussion. |
| B | Museum workshop | Supplies: paper, brush, apron. Steps: choose a subject, sketch, paint. |
| C | Garden club | Supplies: gloves, seeds, trowel. Steps: prepare soil, sow, water. |

Explain why the two list types differ and how your jump link identifies its target. Test the link in a browser and check the heading order.

## CSS — layout and reflow

Use this same supplied HTML skeleton for the assigned variant. Replace the example text with that variant's text, but leave the two-card structure. Write the CSS separately.

```html
<main class="cards">
  <article class="card"><h2>First item</h2><p>Short description.</p></article>
  <article class="card"><h2>Second item</h2><p>Short description.</p></article>
</main>
```

| Variant | Context | Long title |
| --- | --- | --- |
| A | Workshop cards | Introduction-to-community-workshop-planning |
| B | Book cards | An-extraordinarily-long-reading-list-title |
| C | Menu cards | Seasonal-garden-vegetable-and-herb-special |

At 375 CSS px, show one column. At 768 CSS px, show two equal tracks. Give cards padding and a border; keep a visible gap and readable text, including the long title. Avoid unintended page-wide horizontal scrolling. Choose the breakpoint and explain your sizing choices. Test both widths; record the actual layout and any overflow.

## JavaScript — state and events

The supplied HTML is the same for every variant. Change the text of the page heading to the assigned context; write the JavaScript separately.

```html
<main>
  <h1>Tracker</h1>
  <p id="count">0</p>
  <button id="add" type="button">Add</button>
  <button id="reset" type="button">Reset</button>
  <ol id="items"></ol>
</main>
```

| Variant | Context | Item label |
| --- | --- | --- |
| A | Library visits | Visit |
| B | Reading sessions | Session |
| C | Garden observations | Observation |

Add creates one numbered item and updates the displayed count. Reset clears the count and list. Start at zero. Test Add, Add, Reset, Add, then Reset twice. Explain where the state lives and when the displayed values change. Do not add storage, external libraries or network requests for this task.

## Novel transfer tasks

The facilitator assigns one task only after the corresponding original practice. Build a separate local copy, not a modification of the assessed draft. You can use your own decisions and test cases; the original automated checks do not grade these variants.

| Original | Independent task and evidence to submit |
| --- | --- |
| extra-html-01 | Community meeting card with a machine-readable date and link to an agenda. Demonstrate the link and explain the date attribute. |
| extra-html-02 | Books/pages table with caption and row/column headers. Explain which headers describe a chosen cell. |
| extra-css-01 | Fictional boarding pass with two regions, reusable color value and responsive change. Test narrow and wide widths. |
| extra-css-02 | Long testimonial with attribution and readable wrapping. Test a long word at a narrow width. |
| extra-js-01 | Three-tab help panel with selection, panel visibility and keyboard wrap/focus. Test both ends. |
| extra-js-02 | Word counter for a reading note; handle normal, empty and repeated-whitespace input. |
| project-recipe | Assembly instructions with components, steps and a jump link. Test narrow readability and link. |
| project-reading | Interview article with long quotation, readable measure, spacing and contrast. Test two widths. |
| project-counter | Observation tracker with Add, Remove last and Reset. Test removal from an empty list. |
| project-studio | Fictional community group site: meaningful structure, responsive layout and one usable interaction. Explain one tradeoff and test the interaction. |

The facilitator will ask what you understood, what remained unclear and what you would change. That feedback is useful even if the task is unfinished.

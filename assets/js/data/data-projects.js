export const projects = [
  {
    id: 'project-recipe',
    title: 'A recipe page',
    language: 'HTML',
    level: 'Beginner',
    minutes: 45,
    xp: 80,
    summary: 'Build a semantic recipe with a header, two lists, a cook\'s note, and a link back to the top.',
    description: "A home cook needs a recipe that readers can follow on a phone or desktop. Choose a dish, organize ingredients and steps, and deliver one readable HTML file. The supplied CSS is optional scaffolding.",
    outcomes: [
      'Choose elements from the meaning of the content.',
      'Use an unordered list for ingredients and an ordered list for steps.',
      'Give a page a clear beginning, middle, and end.'
    ],
    steps: [
      {
        title: 'Set the document up',
        body: 'Give the page a title, language, and one h1. Group the h1 and a short introduction in a header within main.'
      },
      {
        title: 'Write the ingredient list',
        body: 'Use a ul with one li per ingredient. Four or more items gives the page enough material to test its spacing.'
      },
      {
        title: 'Write the steps',
        body: 'Use an ol because the order matters. Keep each step to one action, and start each item with a verb.'
      },
      {
        title: 'Finish the page',
        body: 'Add a cook\'s note in an aside, then link back to the top of the page. Check the page at a narrow width.'
      }
    ],
    requirements: [
      'The page has a header with one h1 and a short intro paragraph.',
      'The ingredients use a ul with at least four li items.',
      'The steps use an ol with at least three li items.',
      'A cook\'s note sits in an aside.',
      'A same-page link returns to the top of the page.',
      'The head has a title that names the recipe.',
      "The downloaded page has correct viewport metadata and no horizontal overflow."
    ],
    related: [
      {
        "course": "html",
        "lesson": "html-01",
        "label": "Document structure"
      },
      {
        "course": "html",
        "lesson": "html-02",
        "label": "Headings"
      },
      {
        "course": "html",
        "lesson": "html-04",
        "label": "Links"
      },
      {
        "course": "html",
        "lesson": "html-05",
        "label": "Lists"
      },
      {
        "course": "html",
        "lesson": "html-10",
        "label": "Semantic sections"
      },
      {
        "course": "html",
        "lesson": "html-16",
        "label": "Metadata"
      }
    ],
    rubricVersion: 2,
    rubric: [
      {
        "id": "header",
        "test": "Inspect main and header; read the introduction.",
        "expected": "One meaningful h1 and useful introductory paragraph in header.",
        "requirement": "The page has a header with one h1 and a short intro paragraph."
      },
      {
        "id": "ingredients",
        "test": "Read and inspect the list.",
        "expected": "At least four meaningful li elements in a ul.",
        "requirement": "The ingredients use a ul with at least four li items."
      },
      {
        "id": "steps",
        "test": "Read the directions in order.",
        "expected": "At least three actionable li elements in an ol.",
        "requirement": "The steps use an ol with at least three li items."
      },
      {
        "id": "note",
        "test": "Read the supplementary note.",
        "expected": "A useful aside, not placeholder text.",
        "requirement": "A cook's note sits in an aside."
      },
      {
        "id": "navigation",
        "test": "Scroll down; activate the link by pointer and keyboard.",
        "expected": "The page returns to its top.",
        "requirement": "A same-page link returns to the top of the page."
      },
      {
        "id": "document",
        "test": "Inspect the head and open the saved file.",
        "expected": "Meaningful title, language, UTF-8 and viewport metadata.",
        "requirement": "The head has a title that names the recipe."
      },
      {
        "id": "responsive",
        "test": "Open at 320/390px and at desktop width.",
        "expected": "Text wraps, no overflow, link reachable.",
        "requirement": "The downloaded page has correct viewport metadata and no horizontal overflow."
      }
    ],
    hints: ["Which information has a meaningful order?","Group title and intro in header; use aside for a supplementary note.","A list item uses <li>One ingredient</li>; a fragment link should identify a real target."],
    transfer: "Adapt the structure to assembly instructions or a packing list. Explain which list type changes and why.",
    solutionRationale: "The reference groups the introduction in a header, separates unordered ingredients from ordered steps, and uses an explicit top target.",
    referenceSolution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Lemon chickpea salad</title>
    <style>
      body {
        max-width: 42rem;
        margin: 2rem auto;
        padding: 0 1.25rem;
        background: #faf7f0;
        color: #1f1d1a;
        font-family: Georgia, serif;
        line-height: 1.65;
      }

      h1,
      h2 {
        line-height: 1.2;
      }

      .note {
        margin-top: 2rem;
        padding-top: 1rem;
        border-top: 1px solid #b9b0a1;
        color: #4a463f;
      }
    </style>
  </head>
  <body id="top">
    <main>
      <header>
        <h1>Lemon chickpea salad</h1>
        <p>A bright lunch for two, ready in ten minutes.</p>
      </header>

      <h2>Ingredients</h2>
      <ul>
        <li>1 can chickpeas, drained</li>
        <li>1 lemon</li>
        <li>2 tablespoons olive oil</li>
        <li>A handful of parsley</li>
      </ul>

      <h2>Steps</h2>
      <ol>
        <li>Rinse the chickpeas and drain well.</li>
        <li>Whisk lemon juice and olive oil.</li>
        <li>Toss with chopped parsley and serve.</li>
      </ol>

      <aside class="note">
        <p>Chill the salad for ten minutes if you have time.</p>
      </aside>

      <p><a href="#top">Back to top</a></p>
    </main>
  </body>
</html>`,
    starter: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Your recipe</title>
    <style>
      body {
        max-width: 42rem;
        margin: 2rem auto;
        padding: 0 1.25rem;
        background: #faf7f0;
        color: #1f1d1a;
        font-family: Georgia, serif;
        line-height: 1.65;
      }

      h1,
      h2 {
        line-height: 1.2;
      }

      .note {
        margin-top: 2rem;
        padding-top: 1rem;
        border-top: 1px solid #b9b0a1;
        color: #4a463f;
      }
    </style>
  </head>
  <body id="top">
    <main>
      <!-- Group the recipe title and introduction. -->
      <!-- Choose list elements for ingredients and ordered steps. -->
      <!-- Add a supplementary note and a link to the top. -->
    </main>
  </body>
</html>`
  },
  {
    id: 'project-reading',
    title: 'A reading room',
    language: 'CSS',
    level: 'Beginner',
    minutes: 60,
    xp: 100,
    summary: 'Turn a plain article into a measured reading page with type, quotes, and a mobile step.',
    description: "A publisher needs a comfortable long-form reading page. Keep the supplied article structure and make its type, spacing, quote and navigation readable on large and small screens.",
    outcomes: [
      'Set a readable maximum line length.',
      'Use line height and spacing to separate ideas.',
      'Add one responsive step without changing the content.'
    ],
    steps: [
      {
        title: 'Measure the line',
        body: 'Give the article a maximum width and center it. A line that runs too wide is tiring even when the type is large enough.'
      },
      {
        title: 'Set the reading rhythm',
        body: 'Increase the body line height, give the lede a little more size, and add space between sections.'
      },
      {
        title: 'Style the quote',
        body: 'Use rules above and below the blockquote instead of a decorative card. Keep the quotation itself quiet.'
      },
      {
        title: 'Add the narrow step',
        body: 'At 640px and below, reduce the outer padding so the text keeps a useful width on a phone.'
      }
    ],
    requirements: [
      'The article has a maximum width of 38rem and is centered.',
      'The body line height is at least 1.65.',
      'The lede is larger than the body text.',
      'The blockquote has a top and bottom border and 1rem of vertical padding.',
      'Links use the accent color and a visible underline.',
      'A max-width 640px media query reduces the article padding to 1rem.',
      "The downloaded page has correct metadata, no horizontal overflow, and a working top link."
    ],
    related: [
      {
        "course": "css",
        "lesson": "css-01",
        "label": "Rules"
      },
      {
        "course": "css",
        "lesson": "css-03",
        "label": "Cascade"
      },
      {
        "course": "css",
        "lesson": "css-04",
        "label": "Contrast"
      },
      {
        "course": "css",
        "lesson": "css-05",
        "label": "Typography"
      },
      {
        "course": "css",
        "lesson": "css-06",
        "label": "Box model"
      },
      {
        "course": "css",
        "lesson": "css-11",
        "label": "Responsive layout"
      },
      {
        "course": "css",
        "lesson": "css-17",
        "label": "Focus"
      },
      {
        "course": "css",
        "lesson": "css-19",
        "label": "Reading measure"
      }
    ],
    rubricVersion: 2,
    rubric: [
      {
        "id": "measure",
        "test": "Open at 1280px and 390px; inspect width.",
        "expected": "Centered 38rem maximum, fluid on narrow screens.",
        "requirement": "The article has a maximum width of 38rem and is centered."
      },
      {
        "id": "rhythm",
        "test": "Compare computed line-height with body font size.",
        "expected": "Ratio at least 1.65.",
        "requirement": "The body line height is at least 1.65."
      },
      {
        "id": "lede",
        "test": "Compare lede and body font sizes.",
        "expected": "Lede larger.",
        "requirement": "The lede is larger than the body text."
      },
      {
        "id": "quote",
        "test": "Inspect both borders and vertical padding.",
        "expected": "Visible top and bottom borders; 1rem on both vertical sides.",
        "requirement": "The blockquote has a top and bottom border and 1rem of vertical padding."
      },
      {
        "id": "links",
        "test": "Tab to the link; inspect underline and foreground.",
        "expected": "Accent underlined link and visible focus.",
        "requirement": "Links use the accent color and a visible underline."
      },
      {
        "id": "spacing",
        "test": "Compare 639, 640 and 641px.",
        "expected": "1rem padding at or below 640px, wider above.",
        "requirement": "A max-width 640px media query reduces the article padding to 1rem."
      },
      {
        "id": "document",
        "test": "Open the downloaded page on mobile and activate the top link.",
        "expected": "Correct metadata, no overflow, working link.",
        "requirement": "The downloaded page has correct metadata, no horizontal overflow, and a working top link."
      }
    ],
    hints: ["A maximum width lets the article shrink.","Use unitless line-height and compare computed lede and body font sizes.","Center with auto margins; test both sides of the media-query boundary."],
    transfer: "Replace the article and quote with longer original text. Explain how the measure and spacing behave.",
    solutionRationale: "The reference limits measure without fixing width, uses unitless line-height, and keeps quote and link styles recognizable.",
    referenceSolution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>A reading room</title>
    <style>
      :root {
        --paper: #f3efe6;
        --ink: #1f1d1a;
        --ink-soft: #4a463f;
        --accent: #b23a2f;
        --line: #b9b0a1;
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        background: var(--paper);
        color: var(--ink);
        font-family: Georgia, serif;
        line-height: 1.65;
      }

      article {
        max-width: 38rem;
        margin: 2rem auto;
        padding: 2rem;
      }

      .kicker {
        font-family: ui-monospace, monospace;
        font-size: 0.75rem;
        color: #6b655b;
      }

      h1 {
        max-width: 20ch;
        line-height: 1.1;
      }

      .lede {
        font-size: 1.2rem;
        color: var(--ink-soft);
      }

      blockquote {
        margin-inline: 0;
        border-block: 1px solid var(--line);
        padding-block: 1rem;
        font-size: 1.25rem;
      }

      a {
        color: var(--accent);
        text-decoration: underline;
      }

      a:focus-visible {
        outline: 2px solid var(--accent);
        outline-offset: 2px;
      }

      @media (max-width: 640px) {
        article { padding: 1rem; }
      }

    </style>
  </head>
  <body>
    <article>
      <header>
        <p class="kicker">Reading room</p>
        <h1>Notes on a quiet page</h1>
        <p class="lede">A good reading page gets out of the way.</p>
      </header>

      <p>Reading is a physical act on screen. The eye travels back to the start of the line more often than it travels down the page. A line that is too wide makes that return trip expensive.</p>

      <blockquote>A page should hold the reader's attention, not the interface.</blockquote>

      <p>Start with a comfortable measure, then adjust the space around it. A short line with generous spacing reads better than a long line squeezed to fit a wide screen.</p>

      <p><a href="#top">Back to the top</a></p>
    </article>
  </body>
</html>`,
    starter: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>A reading room</title>
    <style>
      :root {
        --paper: #f3efe6;
        --ink: #1f1d1a;
        --ink-soft: #4a463f;
        --accent: #b23a2f;
        --line: #b9b0a1;
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        background: var(--paper);
        color: var(--ink);
        font-family: Georgia, serif;
      }

      article {
        max-width: 60rem;
        margin: 2rem auto;
        padding: 2rem;
      }

      .kicker {
        font-family: ui-monospace, monospace;
        font-size: 0.75rem;
        color: #6b655b;
      }

      h1 {
        max-width: 20ch;
        line-height: 1.1;
      }

      .lede {
        color: var(--ink-soft);
      }

      blockquote {
        font-size: 1.25rem;
      }

      a {
        color: var(--ink);
      }

      /* Make the reading column and the quote your own. */
    </style>
  </head>
  <body>
    <article>
      <header>
        <p class="kicker">Reading room</p>
        <h1>Notes on a quiet page</h1>
        <p class="lede">A good reading page gets out of the way.</p>
      </header>

      <p>Reading is a physical act on screen. The eye travels back to the start of the line more often than it travels down the page. A line that is too wide makes that return trip expensive.</p>

      <blockquote>A page should hold the reader's attention, not the interface.</blockquote>

      <p>Start with a comfortable measure, then adjust the space around it. A short line with generous spacing reads better than a long line squeezed to fit a wide screen.</p>

      <p><a href="#top">Back to the top</a></p>
    </article>
  </body>
</html>`
  },
  {
    id: 'project-counter',
    title: 'A field notes counter',
    language: 'JavaScript',
    level: 'Beginner',
    minutes: 60,
    xp: 100,
    summary: 'Build a counter that adds notes, keeps the plural label correct, and resets cleanly.',
    description: "A visitor wants to track observations. Build a state-driven interface that synchronizes the counter, numbered list, plural label and reset availability. Try without copying JS-08, then adapt it to another context.",
    outcomes: [
      'Keep a number, a label, and a list in sync.',
      'Handle more than one event without repeating code.',
      'Test the empty state as carefully as the happy path.'
    ],
    steps: [
      {
        title: 'Start with the state',
        body: 'Keep one count variable outside the click handlers. Read the page elements once, then use those references in the handlers.'
      },
      {
        title: 'Add a note',
        body: 'Increase the count, update the label, create an li, and append it. Use the count to write "Note 1", "Note 2", and so on.'
      },
      {
        title: 'Keep reset honest',
        body: 'Reset the count, restore "0 notes", remove the list items, and disable the Reset button again.'
      },
      {
        title: 'Test every path',
        body: 'Try one note, two notes, reset, and add again. Check that Reset is disabled when empty and the next item is Note 1.'
      }
    ],
    requirements: [
      'Add note increases the count and appends an li that says "Note 1", "Note 2", and so on.',
      'The label says "1 note" or "2 notes" with the right plural.',
      'Reset returns the label to "0 notes" and removes every list item.',
      'Reset is disabled when the list is empty and enabled when a note exists.',
      'Both buttons use a click listener.',
      "The downloaded page has correct metadata and fits a narrow screen."
    ],
    related: [
      {
        "course": "js",
        "lesson": "js-01",
        "label": "Variables"
      },
      {
        "course": "js",
        "lesson": "js-04",
        "label": "Arrays and iteration"
      },
      {
        "course": "js",
        "lesson": "js-05",
        "label": "Functions"
      },
      {
        "course": "js",
        "lesson": "js-06",
        "label": "DOM"
      },
      {
        "course": "js",
        "lesson": "js-07",
        "label": "Events"
      },
      {
        "course": "js",
        "lesson": "js-08",
        "label": "Counter milestone"
      }
    ],
    rubricVersion: 2,
    rubric: [
      {
        "id": "add",
        "test": "Open the file and add twice.",
        "expected": "Two numbered notes, matching count.",
        "requirement": "Add note increases the count and appends an li that says \"Note 1\", \"Note 2\", and so on."
      },
      {
        "id": "plural",
        "test": "Compare first and second additions.",
        "expected": "1 note, then 2 notes.",
        "requirement": "The label says \"1 note\" or \"2 notes\" with the right plural."
      },
      {
        "id": "reset",
        "test": "Reset after two adds, then add again.",
        "expected": "0 notes and empty list; next add is Note 1.",
        "requirement": "Reset returns the label to \"0 notes\" and removes every list item."
      },
      {
        "id": "disabled",
        "test": "Check initially, after Add and Reset.",
        "expected": "Reset disabled only when empty.",
        "requirement": "Reset is disabled when the list is empty and enabled when a note exists."
      },
      {
        "id": "events",
        "test": "Inspect handlers; use keyboard and pointer.",
        "expected": "Both native buttons work with visible focus and no errors.",
        "requirement": "Both buttons use a click listener."
      },
      {
        "id": "document",
        "test": "Open at 320/390px and desktop.",
        "expected": "Correct metadata, no clipping or horizontal overflow.",
        "requirement": "The downloaded page has correct metadata and fits a narrow screen."
      }
    ],
    hints: ["Keep state outside handlers.","Derive all output from one count; consider one render function.","Create li elements with createElement and textContent; clear before rebuilding."],
    transfer: "Adapt to a reading or observation tracker. Optionally add Remove last note, or persistence after JS-18.",
    solutionRationale: "One render function derives the label, list and disabled state from one number. Event handlers change state and render it.",
    referenceSolution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Field notes counter</title>
    <style>
      body {
        max-width: 38rem;
        margin: 2rem auto;
        padding: 0 1.25rem;
        background: #faf7f0;
        color: #1f1d1a;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        line-height: 1.6;
      }

      h1 {
        line-height: 1.2;
      }

      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
        margin: 1.25rem 0;
      }

      button {
        min-height: 44px;
        padding: 0.55rem 0.9rem;
        border: 1px solid #b9b0a1;
        background: #f3efe6;
        color: #1f1d1a;
        cursor: pointer;
      }

      #notes {
        padding-left: 1.25rem;
      }
    </style>
  </head>
  <body>
    <main>
      <h1>Field notes</h1>
      <p id="count" aria-live="polite">0 notes</p>

      <div class="actions">
        <button id="add" type="button">Add note</button>
        <button id="reset" type="button" disabled>Reset</button>
      </div>

      <ul id="notes"></ul>
    </main>

    <script>
      let count = 0;
      const label = document.querySelector('#count');
      const notes = document.querySelector('#notes');
      const add = document.querySelector('#add');
      const reset = document.querySelector('#reset');

      function render() {
        label.textContent = count + (count === 1 ? ' note' : ' notes');
        notes.replaceChildren();
        for (let index = 1; index <= count; index += 1) {
          const item = document.createElement('li');
          item.textContent = 'Note ' + index;
          notes.append(item);
        }
        reset.disabled = count === 0;
      }

      add.addEventListener('click', () => {
        count += 1;
        render();
      });
      reset.addEventListener('click', () => {
        count = 0;
        render();
      });
      render();
    </script>
  </body>
</html>`,
    starter: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Field notes counter</title>
    <style>
      body {
        max-width: 38rem;
        margin: 2rem auto;
        padding: 0 1.25rem;
        background: #faf7f0;
        color: #1f1d1a;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        line-height: 1.6;
      }

      h1 {
        line-height: 1.2;
      }

      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
        margin: 1.25rem 0;
      }

      button {
        min-height: 44px;
        padding: 0.55rem 0.9rem;
        border: 1px solid #b9b0a1;
        background: #f3efe6;
        color: #1f1d1a;
        cursor: pointer;
      }

      #notes {
        padding-left: 1.25rem;
      }
    </style>
  </head>
  <body>
    <main>
      <h1>Field notes</h1>
      <p id="count" aria-live="polite">0 notes</p>

      <div class="actions">
        <button id="add" type="button">Add note</button>
        <button id="reset" type="button" disabled>Reset</button>
      </div>

      <ul id="notes"></ul>
    </main>

    <script>
      // Predict the state transitions before writing the handlers.
    </script>
  </body>
</html>`
  },
  {
    id: 'project-studio',
    title: 'A small studio page',
    language: 'HTML, CSS, and JavaScript',
    level: 'Intermediate',
    minutes: 90,
    xp: 150,
    summary: 'Build a one-page studio site with a responsive work grid, a skip link, and one working script.',
    description: "An independent studio needs a small website explaining its services, showing two or more work examples and offering a contact note. Choose an audience and fictional or real content, then plan, build and test the layout and interaction. Personal information is not required.",
    outcomes: [
      'Plan a page in sections before styling it.',
      'Build a layout that changes shape on a small screen.',
      'Connect one accessible interaction without a library.'
    ],
    steps: [
      {
        title: 'Build the structure first',
        body: 'Choose an audience, studio name and two work examples. Write the header, main, work section, contact section and footer. Use real links to sections that exist.'
      },
      {
        title: 'Make the layout breathe',
        body: 'Set a reading width, a work grid, and a clear type scale. Add a skip link and a focus-visible outline.'
      },
      {
        title: 'Add one interaction',
        body: 'Make the Contact note button show and hide a short paragraph. Update aria-expanded and the button label, not only the hidden attribute.'
      },
      {
        title: 'Test the narrow page',
        body: 'Check 390px: no sideways scroll, the nav does not collide, and the last section is reachable. Then run the checklist.'
      }
    ],
    requirements: [
      'The page uses one header, one main, and one footer.',
      'The nav links point to #work and #contact, and both sections exist.',
      'The work grid has two columns on wide screens and one below 720px.',
      'A skip link moves focus to #main.',
      'Every focusable control has a visible focus outline.',
      'The Contact note button toggles a hidden paragraph and updates aria-expanded and its label.',
      'The page has no horizontal overflow at 390px.',
      "The page contains meaningful original or fictional content, no placeholders, and correct metadata."
    ],
    related: [
      {
        "course": "html",
        "lesson": "html-10",
        "label": "Semantic sections"
      },
      {
        "course": "html",
        "lesson": "html-16",
        "label": "Metadata"
      },
      {
        "course": "html",
        "lesson": "html-26",
        "label": "Landmarks and skip links"
      },
      {
        "course": "css",
        "lesson": "css-04",
        "label": "Contrast"
      },
      {
        "course": "css",
        "lesson": "css-07",
        "label": "Flexbox"
      },
      {
        "course": "css",
        "lesson": "css-09",
        "label": "Grid"
      },
      {
        "course": "css",
        "lesson": "css-11",
        "label": "Responsive layout"
      },
      {
        "course": "css",
        "lesson": "css-17",
        "label": "Focus"
      },
      {
        "course": "js",
        "lesson": "js-05",
        "label": "Functions"
      },
      {
        "course": "js",
        "lesson": "js-06",
        "label": "DOM"
      },
      {
        "course": "js",
        "lesson": "js-07",
        "label": "Events"
      }
    ],
    rubricVersion: 2,
    rubric: [
      {
        "id": "landmarks",
        "test": "Inspect landmarks and headings.",
        "expected": "One site header, main and footer; meaningful hierarchy.",
        "requirement": "The page uses one header, one main, and one footer."
      },
      {
        "id": "navigation",
        "test": "Activate both navigation links.",
        "expected": "Unique existing section targets.",
        "requirement": "The nav links point to #work and #contact, and both sections exist."
      },
      {
        "id": "grid",
        "test": "Open at 719, 720, 721 and 1280px.",
        "expected": "One work column below 720px, two at and above; at least two cards.",
        "requirement": "The work grid has two columns on wide screens and one below 720px."
      },
      {
        "id": "skip",
        "test": "From fresh load, Tab then Enter on Skip to content.",
        "expected": "Focus moves to main.",
        "requirement": "A skip link moves focus to #main."
      },
      {
        "id": "focus",
        "test": "Tab through controls.",
        "expected": "Every control has visible keyboard focus.",
        "requirement": "Every focusable control has a visible focus outline."
      },
      {
        "id": "disclosure",
        "test": "Activate the contact button twice, by pointer and keyboard.",
        "expected": "Visibility, aria-expanded and meaningful label agree in both states.",
        "requirement": "The Contact note button toggles a hidden paragraph and updates aria-expanded and its label."
      },
      {
        "id": "responsive",
        "test": "Open at 320 and 390px, scroll to footer.",
        "expected": "No horizontal overflow, clipped navigation or unreachable section.",
        "requirement": "The page has no horizontal overflow at 390px."
      },
      {
        "id": "content",
        "test": "Read the site as a visitor and inspect head.",
        "expected": "Meaningful original or fictional content, no placeholders, correct metadata.",
        "requirement": "The page contains meaningful original or fictional content, no placeholders, and correct metadata."
      }
    ],
    hints: ["Start with semantic landmarks and unique navigation targets.","Start with one grid column; add min-width: 720px. Use tabindex=\"-1\" on the main skip target.","Invert hidden, update aria-expanded and the button text in one handler."],
    transfer: "Create a second visual direction for another audience. Use the standalone guide to separate files; document purpose, decisions, tests and limitations.",
    solutionRationale: "This fictional studio uses a mobile-first grid, focusable main landmark and native button disclosure with synchronized state. Other designs are valid.",
    referenceSolution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Harbor Letter Studio</title>
    <style>
      :root {
        --paper: #f3efe6;
        --ink: #1f1d1a;
        --ink-soft: #4a463f;
        --accent: #b23a2f;
        --line: #b9b0a1;
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        background: var(--paper);
        color: var(--ink);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        line-height: 1.6;
      }

      .skip-link {
        position: fixed;
        top: 0;
        left: 0;
        padding: 0.75rem 1rem;
        background: var(--ink);
        color: var(--paper);
        transform: translateY(-120%);
      }

      .skip-link:focus {
        transform: none;
      }

      .site-header,
      main,
      footer {
        width: min(100% - 2.5rem, 64rem);
        margin-inline: auto;
      }

      .site-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        padding-block: 1.25rem;
        border-bottom: 1px solid var(--line);
      }

      .brand {
        margin: 0;
        font-weight: 600;
      }

      nav {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem;
      }

      nav a {
        color: var(--ink-soft);
        text-decoration: none;
      }

      .hero {
        padding-block: 3rem;
      }

      .kicker {
        color: var(--accent);
        font-family: ui-monospace, monospace;
        font-size: 0.75rem;
      }

      h1,
      h2 {
        line-height: 1.15;
      }

      .work-grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 1rem;
      }

      .work-card {
        padding: 1rem;
        border: 1px solid var(--line);
        background: #faf7f0;
      }

      .contact {
        padding-block: 3rem;
      }

      :focus-visible {
        outline: 2px solid var(--accent);
        outline-offset: 2px;
      }

      @media (min-width: 720px) {
        .work-grid { grid-template-columns: 1fr 1fr; }
      }
    </style>
  </head>
  <body>
    <a class="skip-link" href="#main">Skip to content</a>

    <header class="site-header">
      <p class="brand">Harbor Letter Studio</p>
      <nav aria-label="Main">
        <a href="#work">Work</a>
        <a href="#contact">Contact</a>
      </nav>
    </header>

    <main id="main" tabindex="-1">
      <section class="hero">
        <p class="kicker">Independent studio</p>
        <h1>Printed stories for small places.</h1>
        <p>We design clear event programmes and readable neighbourhood guides.</p>
      </section>

      <section id="work" aria-labelledby="work-heading">
        <h2 id="work-heading">Selected work</h2>
        <div class="work-grid">
          <article class="work-card">
            <h3>Harbor walk guide</h3>
            <p>A fold-out map for a fictional waterfront festival.</p>
          </article>
          <article class="work-card">
            <h3>Library reading cards</h3>
            <p>A set of reading prompts for a community library.</p>
          </article>
        </div>
      </section>

      <section class="contact" id="contact" aria-labelledby="contact-heading">
        <h2 id="contact-heading">Contact</h2>
        <p>This is a fictional studio created for practice.</p>
        <button id="contact-toggle" type="button" aria-expanded="false" aria-controls="contact-note">
          Contact note
        </button>
        <p id="contact-note" hidden>We welcome small editorial and wayfinding projects.</p>
      </section>
    </main>

    <footer>
      <p>Harbor Letter Studio · Practice project</p>
    </footer>

    <script>
      const toggle = document.querySelector('#contact-toggle');
      const note = document.querySelector('#contact-note');
      toggle.addEventListener('click', () => {
        const expanded = note.hidden;
        note.hidden = !expanded;
        toggle.setAttribute('aria-expanded', String(expanded));
        toggle.textContent = expanded ? 'Hide contact note' : 'Contact note';
      });
    </script>
  </body>
</html>`,
    starter: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Your studio</title>
    <style>
      :root {
        --paper: #f3efe6;
        --ink: #1f1d1a;
        --ink-soft: #4a463f;
        --accent: #b23a2f;
        --line: #b9b0a1;
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        background: var(--paper);
        color: var(--ink);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        line-height: 1.6;
      }

      .skip-link {
        position: fixed;
        top: 0;
        left: 0;
        padding: 0.75rem 1rem;
        background: var(--ink);
        color: var(--paper);
        transform: translateY(-120%);
      }

      .skip-link:focus {
        transform: none;
      }

      /* Design the site width, navigation, typography, grid and focus styles. */
    </style>
  </head>
  <body>
    <a class="skip-link" href="#main">Skip to content</a>

    <!-- Plan the header, navigation, main sections and footer. -->
    <main id="main" tabindex="-1">
      <!-- Write your own hero, work cards and contact disclosure. -->
    </main>

    <script>
      // Add the disclosure behavior once your markup is ready.
    </script>
  </body>
</html>`
  }
];

export function getProject(projectId) {
  return projects.find((project) => project.id === projectId) || null;
}

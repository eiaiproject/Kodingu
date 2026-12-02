import { cssHas, cssValue, parseColor, textOf, textsOf } from './data-helpers.js';
import { courses } from './course-index.js';

function courseLessonCount(courseId) {
  const course = courses.find((item) => item.id === courseId);
  return course ? course.modules.reduce((total, module) => total + module.lessons.length, 0) : 0;
}

const htmlCount = Number(courseLessonCount('html'));
const cssCount = Number(courseLessonCount('css'));
const jsCount = Number(courseLessonCount('js'));

const ticketPreview = `<article class="ticket">
  <div>
    <p class="ticket-label">Admit one</p>
    <h2>Kodingu field day</h2>
    <p>Room 2 · 09:30</p>
  </div>
  <p class="ticket-code">K-0042</p>
</article>`;

const quotePreview = `<figure class="quote">
  <blockquote>A page should hold the reader's attention, not the interface.</blockquote>
  <figcaption>Kodingu field notes</figcaption>
</figure>`;

const tabsPreview = `<div class="tabs">
  <div role="tablist" aria-label="Project views">
    <button role="tab" id="tab-notes" aria-controls="panel-notes" aria-selected="true" tabindex="0" type="button">Notes</button>
    <button role="tab" id="tab-list" aria-controls="panel-list" aria-selected="false" tabindex="-1" type="button">List</button>
  </div>
  <section role="tabpanel" id="panel-notes" aria-labelledby="tab-notes" tabindex="0">
    <p>Notes are open by default.</p>
  </section>
  <section role="tabpanel" id="panel-list" aria-labelledby="tab-list" tabindex="0" hidden>
    <ul><li>Read the brief</li><li>Write the page</li></ul>
  </section>
</div>`;

const wordCountPreview = `<label for="note">Note</label>
<textarea id="note" rows="4"></textarea>
<p id="count" aria-live="polite">0 words</p>`;

export const extraChallenges = [
  {
    id: 'extra-html-01',
    preparation: ["html-04","html-10","html-17"],
    relatedProject: "project-recipe",
    transfer: "Create a different event with a real date and schedule target.",
    solutionRationale: "The time element separates machine-readable date from display text; a fragment points to a unique target.",
    language: 'html',
    title: 'A session card',
    minutes: 12,
    xp: 30,
    summary: 'Build a small conference card with a time element and a real link.',
    objective: 'Mark up one event card with a heading, a machine-readable date, and a same-page link.',
    prompt:
      'Build an article for a session called "A quieter web". It takes place on November 14, 2026 in Room 2. Add a time element with a datetime attribute, and a link to #schedule that says "See the schedule". Add a schedule section with that ID, a heading and useful schedule text.',
    requirements: [
      'Use an article element.',
      'The card has an h2 that says "A quieter web".',
      'Use a time element with datetime="2026-11-14" and the text "November 14".',
      'Include the text "Room 2".',
      'Add a link to #schedule with the text "See the schedule".',
      'Provide one visible schedule section with id="schedule" and a heading.'
    ],
    starter: `<!-- Build the session card here. -->\n`,
    solution: `<article class="session">
  <p class="session-track">Design</p>
  <h2>A quieter web</h2>
  <p><time datetime="2026-11-14">November 14</time> · Room 2 · 09:30</p>
  <p>A session about interfaces that leave room for the work.</p>
  <a href="#schedule">See the schedule</a>
</article>
<section id="schedule">
  <h2>Schedule</h2>
  <p>09:30 — A quieter web, Room 2.</p>
</section>`,
    hint: 'The datetime attribute carries the machine-readable date. The visible text can be shorter and more readable. Match the fragment to a unique section ID.',
    tests: [
      {
        label: 'There is an article element.',
        run: ({ doc }) => doc.querySelectorAll('article').length === 1
      },
      {
        label: 'The card heading says "A quieter web".',
        run: ({ doc }) => textOf(doc, 'article h2') === 'A quieter web'
      },
      {
        label: 'The time element has datetime="2026-11-14".',
        run: ({ doc }) => textOf(doc, 'article time[datetime="2026-11-14"]') === 'November 14'
      },
      {
        label: 'The time element says "November 14".',
        run: ({ doc }) => textOf(doc, 'article time') === 'November 14'
      },
      {
        label: 'The card mentions Room 2.',
        run: ({ doc }) => textOf(doc, 'article').includes('Room 2')
      },
      {
        label: 'The link points to #schedule and says "See the schedule".',
        run: ({ doc }) =>
          textOf(doc, 'article a[href="#schedule"]') === 'See the schedule'
      },
      {
        label: 'The schedule link has a unique visible section target.',
        run: ({ doc }) => {
          const target = doc.querySelector('section#schedule');
          return doc.querySelectorAll('[id="schedule"]').length === 1 &&
            Boolean(target && !target.closest('[hidden]') && textOf(doc, '#schedule h2') &&
              textOf(doc, '#schedule p'));
        }
      }
    ]
  },
  {
    id: 'extra-html-02',
    preparation: ["html-14","html-15"],
    relatedProject: null,
    transfer: "Build a new table of books and page counts, retaining header associations.",
    solutionRationale: "A caption describes the table; scope identifies column and row headers.",
    language: 'html',
    title: 'A data table',
    minutes: 14,
    xp: 30,
    summary: 'Turn three real course counts into a table with a caption and row headers.',
    objective: 'Build an accessible table with a caption, column headers, and row headers.',
    prompt:
      `Build a table titled "Lessons by course". The columns are Course and Lessons. Add three rows: HTML with ${htmlCount}, CSS with ${cssCount}, and JavaScript with ${jsCount}. Use scope on the headers.`,
    requirements: [
      'Use one table element.',
      'Add a caption that says "Lessons by course".',
      'Add two column headers with scope="col": "Course" and "Lessons".',
      'Add three body rows.',
      'Use row headers with scope="row" for HTML, CSS, and JavaScript.',
      `The lesson counts are ${htmlCount}, ${cssCount}, and ${jsCount}.`
    ],
    starter: `<table>\n</table>\n`,
    solution: `<table>
  <caption>Lessons by course</caption>
  <thead>
    <tr>
      <th scope="col">Course</th>
      <th scope="col">Lessons</th>
    </tr>
  </thead>
  <tbody>
    <tr><th scope="row">HTML</th><td>${htmlCount}</td></tr>
    <tr><th scope="row">CSS</th><td>${cssCount}</td></tr>
    <tr><th scope="row">JavaScript</th><td>${jsCount}</td></tr>
  </tbody>
</table>`,
    hint: 'A caption belongs directly inside the table. Scope tells a screen reader whether a header names a column or a row.',
    tests: [
      {
        label: 'There is one table.',
        run: ({ doc }) => doc.querySelectorAll('table').length === 1
      },
      {
        label: 'The caption says "Lessons by course".',
        run: ({ doc }) => textOf(doc, 'table > caption') === 'Lessons by course'
      },
      {
        label: 'The column headers are "Course" and "Lessons".',
        run: ({ doc }) => {
          const headers = textsOf(doc, 'table > thead > tr > th[scope="col" i]');
          return doc.querySelectorAll('table > thead > tr').length === 1 &&
            doc.querySelectorAll('table > thead > tr > *').length === 2 &&
            headers.length === 2 && headers[0] === 'Course' && headers[1] === 'Lessons';
        }
      },
      {
        label: 'There are three body rows.',
        run: ({ doc }) => doc.querySelectorAll('tbody tr').length === 3
      },
      {
        label: 'The row headers are HTML, CSS, and JavaScript.',
        run: ({ doc }) => {
          const headers = textsOf(doc, 'tbody th[scope="row" i]');
          return headers.join('|') === 'HTML|CSS|JavaScript';
        }
      },
      {
        label: `The lesson counts are ${htmlCount}, ${cssCount}, and ${jsCount}.`,
        run: ({ doc }) => {
          const rows = [...doc.querySelectorAll('table > tbody > tr')];
          const expected = [['HTML', htmlCount], ['CSS', cssCount], ['JavaScript', jsCount]];
          return rows.length === expected.length && rows.every((row, index) => {
            const [heading, count] = expected[index];
            const [header, cell] = row.cells;
            return row.cells.length === 2 && header.matches('th[scope="row" i]') &&
              header.textContent.trim() === heading && cell.matches('td') &&
              cell.textContent.trim() === String(count);
          });
        }
      }
    ]
  },
  {
    id: 'extra-css-01',
    preparation: ["css-09","css-11","css-13"],
    relatedProject: "project-studio",
    transfer: "Restyle the ticket for another event and test both sides of the breakpoint.",
    solutionRationale: "Grid controls layout; the custom property supplies the inherited ink color.",
    language: 'css',
    title: 'A ticket stub',
    minutes: 14,
    xp: 30,
    summary: 'Style a two-part ticket with a custom property, a strong edge, and a mobile stack.',
    objective: 'Use grid, a custom property, and one media query to build a ticket layout.',
    prompt:
      'Style the ticket. Use a grid with the code on the right, set and use a custom property --ticket-ink to #1f1d1a for the ticket text, give the left edge a 4px solid #b23a2f border, and space the code with 0.2em letter spacing. At 480px and below, stack the ticket into one column.',
    preview: ticketPreview,
    requirements: [
      'Set --ticket-ink to #1f1d1a on .ticket and use it for the ticket text color.',
      'Make .ticket a grid with two columns.',
      'Add a 4px solid #b23a2f left border.',
      'Set .ticket-code letter spacing to 0.2em.',
      'Inside a max-width 480px media query, make .ticket one column.'
    ],
    starter: `.ticket {\n  padding: 1rem;\n}\n\n`,
    solution: `.ticket {
  --ticket-ink: #1f1d1a;
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 1rem;
  padding: 1.25rem;
  border: 1px solid #b9b0a1;
  border-left: 4px solid #b23a2f;
  color: var(--ticket-ink);
}

.ticket-code {
  font-family: "IBM Plex Mono", monospace;
  letter-spacing: 0.2em;
}

@media (max-width: 480px) {
  .ticket {
    grid-template-columns: 1fr;
  }
}`,
    hint: 'Declare --ticket-ink on the ticket, then use color: var(--ticket-ink). The media query lives after the base rules.',
    tests: [
      {
        label: 'The ticket declares --ticket-ink as #1f1d1a.',
        run: ({ css, computed }) => cssHas(css, '.ticket', '--ticket-ink', '#1f1d1a') &&
          cssHas(css, '.ticket', 'color', 'var(--ticket-ink)') &&
          computed('.ticket').color === 'rgb(31, 29, 26)'
      },
      {
        label: 'The ticket uses a two-column grid above 480px, with the code to the right.',
        widths: [479, 480, 481],
        run: ({ at }) => [481, 1024].every((width) => {
          const { computed, layout } = at(width);
          const style = computed('.ticket');
          return style.display === 'grid' && style.gridTemplateColumns.split(' ').length === 2 &&
            layout('.ticket-code').x > layout('.ticket > div').x;
        })
      },
      {
        label: 'The ticket has a 4px solid vermilion left border.',
        run: ({ computed }) => {
          const style = computed('.ticket');
          return style.borderLeftWidth === '4px' && style.borderLeftStyle === 'solid' &&
            style.borderLeftColor === 'rgb(178, 58, 47)';
        }
      },
      {
        label: 'The ticket code has 0.2em letter spacing.',
        run: ({ computed }) => {
          const style = computed('.ticket-code');
          return Math.abs(Number.parseFloat(style.letterSpacing) - Number.parseFloat(style.fontSize) * 0.2) < 0.01;
        }
      },
      {
        label: 'At 480px and below, the ticket uses one grid column and the code follows the text.',
        run: ({ at, css }) => Boolean(cssValue(css, '.ticket', 'grid-template-columns', '(max-width: 480px)')) && [479, 480].every((width) => {
          const { computed, layout } = at(width);
          const style = computed('.ticket');
          const code = layout('.ticket-code');
          const text = layout('.ticket > div');
          return style.display === 'grid' && style.gridTemplateColumns.split(' ').length === 1 &&
            Math.abs(code.x - text.x) < 1 && code.y > text.y;
        })
      }
    ]
  },
  {
    id: 'extra-css-02',
    preparation: ["css-05","css-06","css-11"],
    relatedProject: "project-reading",
    transfer: "Apply the same quote treatment to a longer quotation.",
    solutionRationale: "A maximum width and logical margins constrain measure while padding adapts to available space.",
    language: 'css',
    title: 'A responsive quote',
    minutes: 12,
    xp: 30,
    summary: 'Give a quotation a measured line, a quiet rule, and a smaller mobile step.',
    objective: 'Style a figure and its quote, then tune the spacing at a narrow width.',
    prompt:
      'Center the quote at a maximum width of 34rem. Give it 1.5rem of padding and rules above and below. Remove the default blockquote margin, set the caption to #6b655b, and reduce the padding to 1rem at 640px and below.',
    preview: quotePreview,
    requirements: [
      'Set .quote max-width to 34rem and margin-inline to auto.',
      'Give .quote 1.5rem padding and a top and bottom border.',
      'Set the blockquote margin to 0.',
      'Set the figcaption color to #6b655b.',
      'Inside a max-width 640px media query, set .quote padding to 1rem.'
    ],
    starter: `.quote {\n  padding: 1rem;\n}\n\n`,
    solution: `.quote {
  max-width: 34rem;
  margin-inline: auto;
  padding: 1.5rem;
  border-top: 1px solid #b9b0a1;
  border-bottom: 1px solid #b9b0a1;
}

.quote blockquote {
  margin: 0;
  font-size: 1.25rem;
  line-height: 1.5;
}

.quote figcaption {
  margin-top: 0.75rem;
  color: #6b655b;
  font-family: "IBM Plex Mono", monospace;
  font-size: 0.75rem;
}

@media (max-width: 640px) {
  .quote {
    padding: 1rem;
  }
}`,
    hint: 'The border properties are separate: border-top and border-bottom. Use margin-inline: auto to center a block with a maximum width.',
    tests: [
      {
        label: 'The quote has a maximum width of 34rem.',
        run: ({ computed }) => computed('.quote').maxWidth === '544px'
      },
      {
        label: 'The quote is centered with margin-inline: auto.',
        run: ({ layout, css }) => {
          const box = layout('.quote');
          const body = layout('body');
          return cssHas(css, '.quote', 'margin-inline', 'auto') &&
            Math.abs(box.x + box.width / 2 - body.x - body.width / 2) < 1;
        }
      },
      {
        label: 'The quote has visible top and bottom borders and 1.5rem padding above 640px.',
        widths: [639, 640, 641],
        run: ({ at }) => [641, 1024].every((width) => {
          const style = at(width).computed('.quote');
          return ['Top', 'Bottom'].every((side) => {
            const color = parseColor(style['border' + side + 'Color']);
            return Number.parseFloat(style['border' + side + 'Width']) > 0 &&
              !['none', 'hidden'].includes(style['border' + side + 'Style']) && Boolean(color && color.a !== 0);
          }) &&
            ['Top', 'Right', 'Bottom', 'Left'].every((side) => style['padding' + side] === '24px');
        })
      },
      {
        label: 'The blockquote margin is 0.',
        run: ({ computed }) => ['Top', 'Right', 'Bottom', 'Left'].every((side) =>
          computed('.quote blockquote')['margin' + side] === '0px')
      },
      {
        label: 'The caption color is #6b655b.',
        run: ({ computed }) => computed('.quote figcaption').color === 'rgb(107, 101, 91)'
      },
      {
        label: 'At 640px and below, the quote has 1rem padding on every side.',
        run: ({ at, css }) => Boolean(cssValue(css, '.quote', 'padding', '(max-width: 640px)')) && [639, 640].every((width) => {
          const style = at(width).computed('.quote');
          return ['Top', 'Right', 'Bottom', 'Left'].every((side) => style['padding' + side] === '16px');
        })
      }
    ]
  },
  {
    id: 'extra-js-01',
    preparation: ["js-06","js-07"],
    relatedProject: "project-studio",
    transfer: "Add a third tab in a separate local copy and verify wrapping and focus.",
    solutionRationale: "One selection function keeps selected state, focus order and panel visibility consistent.",
    language: 'js',
    title: 'A tab switcher',
    minutes: 16,
    xp: 35,
    summary: 'Make two tab buttons swap their panels without reloading the page.',
    objective: 'Synchronize selected tabs, panel visibility and keyboard navigation.',
    prompt:
      'Make the tabs switch on click and on ArrowLeft or ArrowRight (wrapping at the ends). Home selects the first tab; End selects the last. Move focus on keyboard navigation. Keep aria-selected, tabindex and hidden synchronized. Notes starts selected. Use addEventListener.',
    preview: tabsPreview,
    requirements: [
      'Select every element with role="tab".',
      'Keep only the selected tab in the sequential tab order using tabindex.',
      'On click, set aria-selected to true on the clicked tab and false on the other.',
      'Show the matching panel and hide the other one with the hidden property.',
      'Keep the Notes tab selected on first load.',
      'Use ArrowLeft and ArrowRight to select and focus the adjacent tab, wrapping at the ends; Home and End select and focus the first and last.'
    ],
    starter: `// Make the tabs switch.\n\n`,
    solution: `const tabs = [...document.querySelectorAll('[role="tab"]')];

function selectTab(tab) {
  tabs.forEach((item) => {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    const panel = document.getElementById(item.getAttribute('aria-controls'));
    panel.hidden = !selected;
  });
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (event) => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else return;
    event.preventDefault();
    selectTab(tabs[next]);
    tabs[next].focus();
  });
});`,
    hint: 'Use aria-controls to find the panel. One selectTab function can update all states. For arrow keys, compute the next index, prevent the default action, select the tab and focus it.',
    tests: [
      {
        label: 'The script runs without errors.',
        run: ({ error }) => !error
      },
      {
        label: 'The Notes tab starts selected.',
        run: ({ doc }) =>
          doc.querySelector('#tab-notes')?.getAttribute('aria-selected') === 'true' &&
          doc.querySelector('#panel-notes')?.hidden === false &&
          doc.querySelector('#tab-list')?.getAttribute('aria-selected') === 'false' &&
          doc.querySelector('#panel-list')?.hidden === true &&
          doc.querySelector('#tab-notes')?.tabIndex === 0 && doc.querySelector('#tab-list')?.tabIndex === -1
      },
      {
        label: 'Clicking List selects it and hides the notes panel.',
        run: ({ doc }) => {
          doc.querySelector('#tab-list').click();
          return (
            doc.querySelector('#tab-list').getAttribute('aria-selected') === 'true' &&
            doc.querySelector('#tab-notes').getAttribute('aria-selected') === 'false' &&
            doc.querySelector('#panel-list').hidden === false &&
            doc.querySelector('#panel-notes').hidden === true &&
            doc.querySelector('#tab-list').tabIndex === 0 && doc.querySelector('#tab-notes').tabIndex === -1
          );
        }
      },
      {
        label: 'Clicking Notes switches back.',
        run: ({ doc }) => {
          doc.querySelector('#tab-list').click();
          doc.querySelector('#tab-notes').click();
          return (
            doc.querySelector('#tab-notes').getAttribute('aria-selected') === 'true' &&
            doc.querySelector('#panel-list').hidden === true &&
            doc.querySelector('#panel-notes').hidden === false &&
            doc.querySelector('#tab-list').getAttribute('aria-selected') === 'false' &&
            doc.querySelector('#tab-notes').tabIndex === 0 && doc.querySelector('#tab-list').tabIndex === -1
          );
        }
      },
      {
        label: 'The source uses addEventListener.',
        run: ({ raw }) => raw.includes('addEventListener')
      },
      {
        label: 'Keyboard events switch tabs and maintain selection and panel state.',
        run: ({ doc }) => {
          const tabs = [...doc.querySelectorAll('[role="tab"]')];
          let active = 0;
          for (const [key, next] of [['ArrowLeft', 1], ['ArrowRight', 0], ['End', 1], ['Home', 0], ['ArrowRight', 1]]) {
            const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
            tabs[active].dispatchEvent(event);
            if (!event.defaultPrevented || !tabs.every((tab, index) =>
              tab.getAttribute('aria-selected') === String(index === next) &&
              tab.tabIndex === (index === next ? 0 : -1) &&
              doc.getElementById(tab.getAttribute('aria-controls')).hidden === (index !== next))) return false;
            active = next;
          }
          return true;
        }
      }
    ]
  },
  {
    id: 'extra-js-02',
    preparation: ["js-02","js-04","js-07"],
    relatedProject: "project-counter",
    transfer: "Adapt the counter into a character counter or reading-note tool.",
    solutionRationale: "Trimming and splitting on whitespace derives count from current input on every event.",
    language: 'js',
    title: 'A word count',
    minutes: 14,
    xp: 30,
    summary: 'Count words as the learner types, with the right singular and plural label.',
    objective: 'Listen for input events, split text into words, and write a live count.',
    prompt:
      'Count the words in the textarea. The count starts at "0 words". Typing "one two three" should show "3 words", and one word should show "1 word". Ignore extra whitespace, including tabs and line breaks. This exercise counts whitespace-separated tokens, not linguistic words in every language.',
    preview: wordCountPreview,
    requirements: [
      'Select the textarea and the count paragraph.',
      'Listen for the input event on the textarea.',
      'Split the trimmed value on whitespace.',
      'Show "1 word" for one word and "3 words" for three.',
      'Show "0 words" when the textarea is empty.'
    ],
    starter: `// Update the count when the note changes.\n\n`,
    solution: `const note = document.querySelector('#note');
const count = document.querySelector('#count');

note.addEventListener('input', () => {
  const words = note.value.trim().split(/\\s+/).filter(Boolean);
  count.textContent = \`\${words.length} \${words.length === 1 ? 'word' : 'words'}\`;
});`,
    hint: 'Trim the value first, then split on whitespace. A filter that removes empty strings keeps extra spaces from becoming words.',
    tests: [
      {
        label: 'The script runs without errors.',
        run: ({ error }) => !error
      },
      {
        label: 'The count starts at "0 words".',
        run: ({ doc }) => textOf(doc, '#count') === '0 words'
      },
      {
        label: 'Typing three words shows "3 words".',
        run: ({ doc }) => {
          const note = doc.querySelector('#note');
          note.value = 'one two three';
          note.dispatchEvent(new Event('input', { bubbles: true }));
          return textOf(doc, '#count') === '3 words';
        }
      },
      {
        label: 'One word shows "1 word".',
        run: ({ doc }) => {
          const note = doc.querySelector('#note');
          note.value = 'one';
          note.dispatchEvent(new Event('input', { bubbles: true }));
          return textOf(doc, '#count') === '1 word';
        }
      },
      {
        label: 'An empty note shows "0 words".',
        run: ({ doc }) => {
          const note = doc.querySelector('#note');
          note.value = '   ';
          note.dispatchEvent(new Event('input', { bubbles: true }));
          return textOf(doc, '#count') === '0 words';
        }
      },
      {
        label: 'The source listens for the input event.',
        run: ({ raw }) => raw.includes('addEventListener') && raw.includes('input')
      },
      {
        label: 'Mixed whitespace and sequential edits keep the count current.',
        run: ({ doc }) => {
          const note = doc.querySelector('#note');
          for (const [value, expected] of [['alpha\\tbeta\\ngamma  delta', '4 words'], ['', '0 words'], ['  lantern  ', '1 word'], ['a b c d e', '5 words'], ['\\t\\n', '0 words']]) {
            note.value = value;
            note.dispatchEvent(new Event('input', { bubbles: true }));
            if (textOf(doc, '#count') !== expected) return false;
          }
          return true;
        }
      }
    ]
  }
];

export function getChallenge(challengeId) {
  return extraChallenges.find((challenge) => challenge.id === challengeId) || null;
}

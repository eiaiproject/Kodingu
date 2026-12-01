/* global topics */
import {
  challenge,
  check,
  code,
  lesson,
  lessonModule,
  note,
  p,
  quiz,
  text,
  texts
} from './lesson-builder.js';

const objectPreview = `<main>
  <h1 id="title">Draft</h1>
  <p id="summary">No summary.</p>
</main>`;

const arrayPreview = `<main>
  <ul id="list"></ul>
  <p id="count">0 items</p>
</main>`;

const errorPreview = `<main>
  <p id="result">Waiting.</p>
  <p id="fallback">No fallback.</p>
</main>`;

export const jsData = [
  lessonModule(
    'js-m3',
    'Objects, arrays, and errors',
    'Three lessons on named values, safe list building, and errors that explain themselves.',
    [
      lesson(
        'js-09',
        'Objects hold named values',
        8,
        'Group related values in an object and read them by name with a dot and a computed key.',
        [
          p('An object groups values under names. A book has a title and a page count, and those two belong together. An array would make you remember the position of each one.'),
          code(
            'js',
            `const book = {
  title: 'CSS',
  pages: 12
};

document.querySelector('#title').textContent = book.title;
document.querySelector('#summary').textContent = \`\${book.pages} pages\`;`
          ),
          p('The dot reads a property by its literal name. Brackets also read a property, but they evaluate the expression first, so a variable can hold the key. The object stays one value, so it can be passed to a function without losing the parts.'),
          code(
            'js',
            `const book = {
  title: 'CSS',
  pages: 12
};

const field = 'pages';

console.log(book.title);    // CSS
console.log(book[field]);   // 12`
          ),
          p('An object declared with const can still have its properties changed: book.pages = 14 is allowed. Const protects the binding, not the contents. Reading a missing property gives undefined, not an error.'),
          note('Use a trailing comma after the last property. It makes the next change a one line diff instead of a two line one. A template literal inserts the value into a sentence.')
        ],
        quiz(
          'A variable key holds the string "minutes". Which expression reads that property from lesson?',
          ['lesson.key', 'lesson[key]', 'lesson(key)'],
          1,
          'Brackets evaluate the key expression. lesson.key would look for a literal property named key, and parentheses would try to call the object.'
        ),
        challenge(
          'Create an object named lesson with a title of "Objects" and minutes of 9. Read the title with a dot and the minutes through a variable key, then write both values into the page.',
          [
            'Declare a const named lesson with a title property of "Objects".',
            'Give the object a minutes property of 9.',
            'Declare a const named field with the value "minutes".',
            'Set #title to lesson.title.',
            'Set #summary to "9 minutes" using lesson[field].'
          ],
          `const lesson = {};

document.querySelector('#title').textContent = 'Draft';
document.querySelector('#summary').textContent = 'No summary.';`,
          `const lesson = {
  title: 'Objects',
  minutes: 9
};
const field = 'minutes';

document.querySelector('#title').textContent = lesson.title;
document.querySelector('#summary').textContent = \`\${lesson[field]} minutes\`;`,
          'Write the properties between the braces. Read the title with a dot, and put the variable field in brackets for the minutes.',
          [
            text('The heading shows the object title.', '#title', 'Objects'),
            text('The summary shows "9 minutes".', '#summary', '9 minutes'),
            check(
              'The script reads a property with a dot.',
              ({ raw }) => raw.includes('lesson.title')
            ),
            check(
              'The script reads a property through a variable key.',
              ({ raw }) => /lesson\s*\[\s*field\s*\]/.test(raw)
            )
          ]
        ),
        { language: 'js', preview: objectPreview }
      ),
      lesson(
        'js-10',
        'Arrays that do the work',
        9,
        'Turn an array into list items with map and safe text nodes.',
        [
          p('An array holds values in order. map() builds a new array by running a function on each item. It does not change the original array and it does not touch the page; it hands you a new list.'),
          code(
            'js',
            `const topics = ['metadata', '<em>media</em>', 'landmarks'];
const list = document.querySelector('#list');

const items = topics.map((topic) => {
  const item = document.createElement('li');
  item.textContent = topic;
  return item;
});

items.forEach((item) => list.append(item));
document.querySelector('#count').textContent = \`\${topics.length} items\`;`
          ),
          p('The callback returns a node for each topic, so map gives back an array of nodes. The second loop appends them. Because the second topic is set with textContent, the angle brackets appear as text instead of becoming an em element.'),
          p('innerHTML parses its string as HTML. That is fine for markup you wrote yourself and dangerous for text a visitor supplied, because parsing untrusted markup can create active event-handler attributes and other unsafe content. Setting innerHTML alone does not execute inserted script elements. This lesson uses textContent on purpose. join("") is still useful for plain text, such as topics.join(", "), but not for turning user text into HTML.'),
          note('map is for transforming one array into another. forEach is for doing something with each value, like appending it. Mixing them up is a common source of a list of undefined values.')
        ],
        quiz(
          'Which assignment renders the string <b>Notes</b> as text instead of bold?',
          [
            "element.textContent = '<b>Notes</b>';",
            "element.innerHTML = '<b>Notes</b>';",
            "element.insertAdjacentHTML('beforeend', '<b>Notes</b>');"
          ],
          0,
          'textContent stores characters. innerHTML and insertAdjacentHTML parse the string as markup, so the b element becomes real.'
        ),
        challenge(
          'Build one li per topic with map and createElement, set each item text with textContent, append them to #list, then write the number of topics into #count. One topic contains markup-like text and must stay literal.',
          [
            'Declare an array named topics with "metadata", "<em>media</em>", and "landmarks".',
            'Use topics.map() to create one li per topic.',
            'Set each item with textContent, not innerHTML.',
            'Append each item to #list.',
            'Set #count to "3 items".'
          ],
          `const topics = [];
const list = document.querySelector('#list');

list.innerHTML = '';
document.querySelector('#count').textContent = '0 items';`,
          `const topics = ['metadata', '<em>media</em>', 'landmarks'];
const list = document.querySelector('#list');

const items = topics.map((topic) => {
  const item = document.createElement('li');
  item.textContent = topic;
  return item;
});

items.forEach((item) => list.append(item));
document.querySelector('#count').textContent = \`\${topics.length} items\`;`,
          'The map callback creates an li, sets its textContent, and returns it. After map, append each node. If you see a real em element, the text went through innerHTML.',
          [
            texts(
              'The list shows all three topics in order.',
              '#list li',
              ['metadata', '<em>media</em>', 'landmarks']
            ),
            check(
              'The markup-like topic stays text instead of becoming an element.',
              ({ doc }) => doc.querySelectorAll('#list em').length === 0
            ),
            text('The count reads "3 items".', '#count', '3 items'),
            {
              label: 'Mapping topics returns the list items added to #list.',
              observation: 'topic-map',
              run: ({ doc, observed }) => {
                if (typeof topics === 'undefined' || !Array.isArray(topics)) return false;
                const items = Array.from(doc.querySelectorAll('#list li'));
                return items.length === 3 && observed.maps.some(({ array, result }) =>
                  array === topics && result.length === 3 && items.every((item, index) =>
                    result[index] === item && observed.createdItems.has(item)));
              }
            },
            {
              label: 'Each list item receives its text through textContent.',
              observation: 'topic-map',
              run: ({ doc, observed }) => {
                const items = Array.from(doc.querySelectorAll('#list li'));
                return items.length === 3 && items.every((item) => observed.textNodes.has(item) &&
                  !observed.htmlNodes.has(item) && !item.children.length);
              }
            },
            check('The topics array contains the three assigned values.', () =>
              typeof topics !== 'undefined' && Array.isArray(topics) &&
              topics.length === 3 && topics[0] === 'metadata' &&
              topics[1] === '<em>media</em>' && topics[2] === 'landmarks')
          ]
        ),
        { language: 'js', preview: arrayPreview }
      ),
      lesson(
        'js-11',
        'Errors that explain themselves',
        8,
        'Parse JSON on a success path and a failure path, and report what happened.',
        [
          p('JSON is a text format for data, not JavaScript. Its keys and strings use double quotes, it has no comments or trailing commas, and it allows objects, arrays, strings, numbers, true, false, and null. JSON.parse turns that text into JavaScript values, or throws when the text does not follow the format.'),
          code(
            'js',
            `const result = document.querySelector('#result');
const fallback = document.querySelector('#fallback');
const good = '{"name":"Reading list","total":2}';
const bad = '{ bad json';

try {
  const data = JSON.parse(good);
  result.textContent = \`\${data.name}: \${data.total} items\`;
} catch (error) {
  result.textContent = 'Could not read the good payload.';
}

try {
  JSON.parse(bad);
  fallback.textContent = 'The bad payload parsed.';
} catch (error) {
  fallback.textContent = \`Fallback used: \${error.name}\`;
}`
          ),
          p('The try block holds the code that might fail. The catch block runs only when it does, and receives the thrown value. Here JSON.parse throws a SyntaxError object, so error.name is SyntaxError and error.message describes the problem. An uncaught throw stops the current script path, so every line after it in that path never runs.'),
          p('This page runs both paths in one script. The first parse succeeds and writes the name and total. The second fails and writes the fallback. A real page usually has one path per load; showing both here is how you can inspect the failure without breaking the page.'),
          note('Catch what you can explain. An empty catch hides a real problem and leaves the reader with a page that silently does nothing. If the failure has no useful recovery, say so in the UI and log the error.')
        ],
        quiz(
          'What does the catch block receive?',
          ['The line number only.', 'Nothing; the parameter is always empty.', 'The value that was thrown.'],
          2,
          'Catch receives the thrown value, usually an Error with a name and a message. Reading it is what makes the fallback specific.'
        ),
        challenge(
          'Parse the good payload and write "Field notes: 3 notes" into #result. Parse the broken payload, catch the failure, and write "Fallback used: SyntaxError" into #fallback.',
          [
            'Use a try and catch around JSON.parse(good).',
            'Read the title and count from the parsed object.',
            'Use a second try and catch around JSON.parse(bad).',
            'On failure, include error.name in the fallback message.'
          ],
          `const result = document.querySelector('#result');
const fallback = document.querySelector('#fallback');
const good = '{"title":"Field notes","count":3}';
const bad = '{ bad json';

result.textContent = good;
fallback.textContent = bad;`,
          `const result = document.querySelector('#result');
const fallback = document.querySelector('#fallback');
const good = '{"title":"Field notes","count":3}';
const bad = '{ bad json';

try {
  const data = JSON.parse(good);
  result.textContent = \`\${data.title}: \${data.count} notes\`;
} catch (error) {
  result.textContent = 'Could not read the good payload.';
}

try {
  JSON.parse(bad);
  fallback.textContent = 'The bad payload parsed.';
} catch (error) {
  fallback.textContent = \`Fallback used: \${error.name}\`;
}`,
          'The good parse and its message go inside the first try. The bad parse and its message go inside the second. Read name from the error in the fallback.',
          [
            text('The good payload shows its title and count.', '#result', 'Field notes: 3 notes'),
            text('The failure shows the error name.', '#fallback', 'Fallback used: SyntaxError'),
            check(
              'The script handles both paths with try and catch.',
              ({ raw }) => (raw.match(/\btry\s*\{/g) || []).length >= 2 && (raw.match(/\bcatch\s*\(/g) || []).length >= 2
            ),
            check(
              'The script parses both payloads.',
              ({ raw }) => (raw.match(/JSON\.parse\s*\(/g) || []).length >= 2
            )
          ]
        ),
        { language: 'js', preview: errorPreview }
      )
    ],
    {
      review: {
        prompt: 'Without scrolling back: when does a catch block run, and why does this module use textContent instead of innerHTML for the list?',
        answer: 'Catch runs only when a statement in try throws, and it receives the error. textContent treats input as characters, so markup-like text cannot become live elements.'
      }
    }
  )
];

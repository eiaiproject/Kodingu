/* global rest, profile */
import {
  challenge,
  check,
  code,
  lesson,
  lessonModule,
  note,
  p,
  quiz,
  raw,
  text
} from './lesson-builder.js';
import { textOf } from './data-helpers.js';

const destructurePreview = `<main>
  <h1 id="title">Draft</h1>
  <p id="meta">No meta.</p>
  <p id="topics">No topics.</p>
  <p id="copy">No copy.</p>
</main>`;

const formPreview = `<main>
  <form id="signup">
    <label for="name">Name</label>
    <input id="name" name="name" value="Ada">
    <label for="email">Email</label>
    <input id="email" name="email" type="email" value="ada@example.com">
    <label><input type="checkbox" name="topics" value="html" checked> HTML</label>
    <label><input type="checkbox" name="topics" value="css" checked> CSS</label>
    <label><input type="checkbox" name="topics" value="js"> JavaScript</label>
    <button type="submit">Save</button>
  </form>
  <p id="result">No result.</p>
  <p id="topics">No topics.</p>
</main>`;

const storagePreview = `<main>
  <h1 id="name">Draft</h1>
  <p id="count">0 lessons</p>
  <p id="draft">No draft.</p>
</main>`;

const consolePreview = `<main>
  <p id="result">Waiting.</p>
</main>`;

export const jsPractice = [
  lessonModule(
    'js-m5',
    'JavaScript in practice',
    'Four lessons on destructuring, form data, local storage, and the console.',
    [
      lesson(
        'js-16',
        'Unpack values with destructuring',
        8,
        'Destructure an object and an array, then collect the remaining topics with rest.',
        [
          p('Destructuring reads values out of an array or object and gives them names. An array matches by position. An object matches by property name. You can rename a property with a colon, as in const { title: heading } = lesson.'),
          code(
            'js',
            `const lesson = { title: 'Destructuring', minutes: 8 };
const { title, minutes } = lesson;

const topics = ['html', 'css', 'js'];
const [first, ...rest] = topics;`
          ),
          p('The rest pattern collects the values that were not named into a new array. Spread does the opposite: it expands an array or object into a new one. Rest appears on the left of an assignment; spread appears where a value is expected.'),
          code(
            'js',
            `const base = ['html', 'css'];
const all = [...base, 'js'];

const review = { ...lesson, minutes: 9 };`
          ),
          note('Spread makes a shallow copy. A nested object is still shared between the copy and the original, so changing a nested property changes both. Copy the nested level too when the two must be independent.')
        ],
        quiz(
          'What does a spread copy of an object do with a nested object?',
          [
            'It deep-clones every nested level.',
            'It freezes the nested object.',
            'It copies the reference, so the nested object is still shared.'
          ],
          2,
          'Spread copies the top level. A nested object is copied by reference, so a change through either copy is visible in both.'
        ),
        challenge(
          'Destructure title and minutes from the lesson object. Destructure the first topic and the rest of the topics array. Show "Destructuring", "8 minutes", and "html then css, js". Then copy the lesson with spread and a new minutes value, and show the copy beside the original.',
          [
            'Read title and minutes from lesson with object destructuring.',
            'Read the first topic and an array named rest with array destructuring.',
            'Write title into #title.',
            'Write "8 minutes" into #meta.',
            'Write "html then css, js" into #topics.',
            'Copy lesson with spread, override minutes to 9, and write "copy 9 min, original 8 min" into #copy.'
          ],
          `const lesson = { title: 'Destructuring', minutes: 8 };
const topics = ['html', 'css', 'js'];

document.querySelector('#title').textContent = 'Draft';
document.querySelector('#meta').textContent = 'No meta.';
document.querySelector('#topics').textContent = 'No topics.';
document.querySelector('#copy').textContent = 'No copy.';`,
          `const lesson = { title: 'Destructuring', minutes: 8 };
const topics = ['html', 'css', 'js'];

const { title, minutes } = lesson;
const [first, ...rest] = topics;
const copy = { ...lesson, minutes: 9 };

document.querySelector('#title').textContent = title;
document.querySelector('#meta').textContent = \`\${minutes} minutes\`;
document.querySelector('#topics').textContent = \`\${first} then \${rest.join(', ')}\`;
document.querySelector('#copy').textContent =
  \`copy \${copy.minutes} min, original \${lesson.minutes} min\`;`,
          'Object destructuring uses braces and property names. Array destructuring uses brackets. Put three dots before the name that collects the rest. For the copy, spread the object first, then override the one property.',
          [
            text('The heading shows the destructured title.', '#title', 'Destructuring'),
            text('The meta line shows the destructured minutes.', '#meta', '8 minutes'),
            text('The topics line keeps the first topic and the rest.', '#topics', 'html then css, js'),
            text('The copy overrides minutes without changing the original.', '#copy', 'copy 9 min, original 8 min'),
            check('The script destructures title and minutes from lesson.', ({ code }) =>
              /\b(?:const|let)\s*\{(?=[^}]*\btitle\b)(?=[^}]*\bminutes\b)[^}]*\}\s*=\s*lesson\b/.test(code)),
            check('The script destructures topics and collects the rest array.', ({ code }) =>
              /\b(?:const|let)\s*\[\s*[\w$]+\s*,\s*\.\.\.\s*rest\s*\]\s*=\s*topics\b/.test(code) &&
              typeof rest !== 'undefined' && Array.isArray(rest) && rest.join('|') === 'css|js'),
            check('The source spreads lesson before overriding minutes.', ({ code }) => {
              if (!/\{\s*\.\.\.\s*lesson\s*,\s*minutes\s*:/.test(code)) return false;
              try {
                return lesson?.minutes === 8;
              } catch {
                return false;
              }
            })
          ]
        ),
        { language: 'js', preview: destructurePreview }
      ),
      lesson(
        'js-17',
        'Read a form with FormData',
        9,
        'Read named form fields into an object with FormData and Object.fromEntries.',
        [
          p('A form field only travels with the form when it has a name. FormData reads those names and values into pairs, in document order. A field with no name is skipped, and a disabled field is skipped too.'),
          code(
            'html',
            `<form id="signup">
  <label for="name">Name</label>
  <input id="name" name="name" value="Ada">
  <button type="submit">Save</button>
</form>`
          ),
          p('Object.fromEntries turns the pairs into a plain object. Call event.preventDefault() in a submit listener to read the data without reloading the page. The submitter is the button that triggered submission. new FormData(form) leaves submit buttons out. In a submit listener, new FormData(form, event.submitter) can include the valid named button that was used.'),
          code(
            'js',
            `const form = document.querySelector('#signup');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  console.log(data.name);
});`
          ),
          note('A checkbox appears in FormData only when it is checked. A repeated name keeps every value, so use getAll to collect them; Object.fromEntries keeps only the last one. To include a named submit button, pass it as the second argument when collecting the data.')
        ],
        quiz(
          'An unchecked checkbox has a name and a value. What does FormData contain for it?',
          [
            'No entry at all.',
            'An entry with the value "off".',
            'An entry with an empty string.'
          ],
          0,
          'Unchecked checkboxes are not successful controls, so they are omitted. That is why code that reads a checkbox must handle a missing key.'
        ),
        challenge(
          'Read the signup form with FormData and Object.fromEntries, and show "Ada (ada@example.com)" in #result. Collect the checked topics with getAll and show "html + css" in #topics. Update both when the form is submitted.',
          [
            'Select the form with #signup.',
            'Create FormData from the form and pass it to Object.fromEntries for name and email.',
            'Read the name and email properties from the result.',
            'Write "Ada (ada@example.com)" into #result.',
            'Use getAll("topics") to collect the checked boxes and join them with " + ".',
            'On each submit, prevent the default and show the current fields and checked topics. An empty selection shows no topics.'
          ],
          `const form = document.querySelector('#signup');
const result = document.querySelector('#result');
const topics = document.querySelector('#topics');

result.textContent = 'No result.';
topics.textContent = 'No topics.';`,
          `const form = document.querySelector('#signup');
const result = document.querySelector('#result');
const topics = document.querySelector('#topics');

function showData() {
  const data = Object.fromEntries(new FormData(form));
  const checked = new FormData(form).getAll('topics');
  result.textContent = \`\${data.name} (\${data.email})\`;
  topics.textContent = checked.join(' + ');
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  showData();
});

showData();`,
          'FormData takes the form element. Object.fromEntries gives you data.name and data.email, but it cannot keep repeated keys. Create a second FormData or reuse the first to call getAll("topics"). Call showData once so the page has a result before anyone submits.',
          [
            text('The result shows the named fields.', '#result', 'Ada (ada@example.com)'),
            text('The checked topics are collected, not overwritten.', '#topics', 'html + css'),
            raw('The script reads the form with FormData.', /new FormData\(/),
            raw('The script turns the entries into an object.', /Object\.fromEntries\(/),
            raw('The script collects repeated values with getAll.', /getAll\(/),
            {
              label: 'Submitting changed data prevents navigation and shows the latest values.',
              run: ({ doc }) => {
                const form = doc.querySelector('#signup');
                form.elements.name.value = 'Grace';
                form.elements.email.value = 'grace@example.com';
                const boxes = form.querySelectorAll('input[name="topics"]');
                boxes[0].checked = false;
                boxes[2].checked = true;
                const submit = new Event('submit', { bubbles: true, cancelable: true });
                return !form.dispatchEvent(submit) &&
                  textOf(doc, '#result') === 'Grace (grace@example.com)' &&
                  textOf(doc, '#topics') === 'css + js';
              }
            },
            {
              label: 'Resubmission updates one selected topic and then clears an empty selection.',
              run: ({ doc }) => {
                const form = doc.querySelector('#signup');
                const boxes = form.querySelectorAll('input[name="topics"]');
                const submit = () => !form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
                boxes[0].checked = false;
                if (!submit() || textOf(doc, '#topics') !== 'css') return false;
                boxes[1].checked = false;
                form.elements.name.value = 'Lin';
                form.elements.email.value = 'lin@example.com';
                return submit() && textOf(doc, '#topics') === '' &&
                  textOf(doc, '#result') === 'Lin (lin@example.com)';
              }
            }
          ]
        ),
        { language: 'js', preview: formPreview }
      ),
      lesson(
        'js-18',
        'Save data with localStorage',
        9,
        'Save an object as JSON in localStorage, read it back, and show the saved values.',
        [
          p('localStorage keeps strings in the browser under a key. The values survive a reload and stay on the device. Nothing is sent to a server. Storage is specific to an origin, so a different port or domain starts with empty storage.'),
          code(
            'js',
            `localStorage.setItem('kodingu.name', 'Ada');
const name = localStorage.getItem('kodingu.name');
localStorage.removeItem('kodingu.name');`
          ),
          p('Stored values come back as strings, or null when the key is missing. Convert an object with JSON.stringify before saving and JSON.parse after reading. A browser can refuse storage, for example in private mode or when the origin is blocked, so wrap the calls in try/catch when the page must keep working. Do not store passwords or tokens in localStorage.'),
          code(
            'js',
            `const profile = { name: 'Ada', lessons: 3 };

localStorage.setItem('profile', JSON.stringify(profile));
const saved = JSON.parse(localStorage.getItem('profile'));`
          ),
          note('This preview uses a temporary store that resets on each run. On a normal page, the same calls use the browser storage for that site. JSON.parse(null) returns null, so check for null before reading a saved object. The page progress feature in this project stores drafts separately under its own keys.')
        ],
        quiz(
          'What does localStorage.getItem return for a missing key?',
          ['undefined', 'null', 'An empty string'],
          1,
          'A missing key returns null. JSON.parse(null) returns null, so check for null before reading properties.'
        ),
        challenge(
          'Save the profile object as JSON under the key "kodingu.profile". Read it back with JSON.parse, then show "Ada" and "3 lessons". Also read the missing key "kodingu.draft" and show "No draft saved." when it is null.',
          [
            'Read "kodingu.draft" and check for null before using it.',
            'Write "No draft saved." into #draft when it is missing.',
            'Save the profile with localStorage.setItem and JSON.stringify.',
            'Use the key "kodingu.profile".',
            'Read the value with localStorage.getItem and JSON.parse.',
            'Write the saved name into #name and "3 lessons" into #count.'
          ],
          `const profile = { name: 'Ada', lessons: 3 };

document.querySelector('#name').textContent = 'Draft';
document.querySelector('#count').textContent = '0 lessons';
document.querySelector('#draft').textContent = 'No draft.';`,
          `const profile = { name: 'Ada', lessons: 3 };
const draft = localStorage.getItem('kodingu.draft');

if (draft === null) {
  document.querySelector('#draft').textContent = 'No draft saved.';
}

localStorage.setItem('kodingu.profile', JSON.stringify(profile));
const saved = JSON.parse(localStorage.getItem('kodingu.profile'));

document.querySelector('#name').textContent = saved.name;
document.querySelector('#count').textContent = \`\${saved.lessons} lessons\`;`,
          'A missing key returns null, not the string "null". Check it before parsing. JSON.stringify turns the object into a string before storage, and JSON.parse turns that string back into an object with name and lessons.',
          [
            text('The name reads "Ada".', '#name', 'Ada'),
            text('The lesson count reads "3 lessons".', '#count', '3 lessons'),
            text('The missing draft message reads "No draft saved.".', '#draft', 'No draft saved.'),
            {
              label: 'The profile is stringified and saved under kodingu.profile.',
              observation: 'storage',
              run: ({ observed }) => typeof profile !== 'undefined' &&
                observed.stringified.some(({ value, result }) =>
                  value === profile && value.name === 'Ada' && value.lessons === 3 && result === observed.saved)
            },
            {
              label: 'The name and count follow the value read from storage and parsed.',
              observation: 'storage',
              run: ({ observed, doc }) => observed.parsed === true &&
                textOf(doc, '#name') === 'Grace' && textOf(doc, '#count') === '7 lessons'
            },
            {
              label: 'The script reads the missing draft key.',
              observation: 'storage',
              run: ({ observed }) => observed.readMissing === true
            },
            {
              label: 'The missing-draft message is skipped when the draft exists.',
              observation: 'saved-draft',
              run: ({ doc }) => textOf(doc, '#draft') !== 'No draft saved.'
            }
          ]
        ),
        { language: 'js', preview: storagePreview }
      ),
      lesson(
        'js-19',
        'Debug with the console',
        8,
        'Log a value, warn about a wrong type, convert it to a number, and show the result.',
        [
          p('The console shows what a script is doing. console.log writes a value, console.warn marks a warning, and console.error marks a failure. Open the browser developer tools to read them. A console.error call does not throw; the script keeps running after it.'),
          code(
            'js',
            `const profile = { name: 'Ada', lessons: 3 };
console.log('profile', profile);
console.warn('This is a warning.');
console.error('This is an error.');`
          ),
          p('An error message names the type, the message, and the line. Read the first line before changing code. typeof and JSON.stringify show what a value really is.'),
          code(
            'js',
            `const raw = '3';
console.log(typeof raw, JSON.stringify(raw));
console.warn('Expected a number, received', typeof raw);`
          ),
          note('Console output is for you. If the page needs to show a result, write it into the page as well. In the Kodingu preview, console messages appear in the browser console, not in the result pane.')
        ],
        quiz(
          'Which call marks a failure in the console?',
          ['console.log', 'console.warn', 'console.error'],
          2,
          'console.error marks a failure. console.warn marks a warning, and console.log writes a value.'
        ),
        challenge(
          'Log the profile with console.log. Warn that lessons is a string with console.warn. Convert it with Number(), then show "Ada finished 3 lessons" in #result.',
          [
            'Log the profile with console.log.',
            'Warn about the string type with console.warn and typeof.',
            'Convert profile.lessons with Number().',
            'Write "Ada finished 3 lessons" into #result.'
          ],
          `const profile = { name: 'Ada', lessons: '3' };
const lessons = profile.lessons + 1;

document.querySelector('#result').textContent = \`\${profile.name} finished \${lessons} lessons\`;`,
          `const profile = { name: 'Ada', lessons: '3' };

console.log('profile', profile);
console.warn('lessons should be a number, received', typeof profile.lessons);

const lessons = Number(profile.lessons);
document.querySelector('#result').textContent = \`\${profile.name} finished \${lessons} lessons\`;`,
          'Run the starter first: + joins the string "3" with 1 and shows 31 lessons. Log the object before changing it. typeof profile.lessons reports "string", and Number("3") gives the number 3.',
          [
            text('The result uses the converted lesson count.', '#result', 'Ada finished 3 lessons'),
            {
              label: 'console.log receives the profile with its original string count.',
              observation: 'diagnostics',
              run: ({ observed }) => observed.logs.some((args) =>
                args.some((value) => value?.name === 'Ada' && value.lessons === '3'))
            },
            {
              label: 'console.warn reports that the lesson count is a string.',
              observation: 'diagnostics',
              run: ({ observed }) => observed.warnings.some((args) => /\bstring\b/i.test(args.join(' ')))
            },
            check('The source checks the type of profile.lessons with typeof.', ({ code }) =>
              /\btypeof(?:\s+|\s*\(\s*)profile\s*\.\s*lessons\b/.test(code)),
            {
              label: 'Number() converts the string count and the result uses that conversion.',
              observation: 'diagnostics',
              run: ({ observed, doc }) => observed.converted === true &&
                textOf(doc, '#result') === 'Ada finished 7 lessons'
            }
          ]
        ),
        { language: 'js', preview: consolePreview }
      )
    ],
    {
      review: {
        prompt: 'Without scrolling back: what is the difference between rest and spread, and what does getItem return for a key that was never saved?',
        answer: 'Rest collects the remaining values into a new binding; spread expands a value into a new array or object. getItem returns null, so check before parsing.'
      }
    }
  )
];

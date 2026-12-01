/* global count, label, makeCounter, Note, showNotes */
import { textOf } from './data-helpers.js';
import {
  challenge,
  check,
  code,
  lesson,
  lessonModule,
  note,
  p,
  quiz,
  text
} from './lesson-builder.js';

const typePreview = `<main>
  <p id="type">No type.</p>
  <p id="value">No value.</p>
  <p id="check">No check.</p>
</main>`;

const closurePreview = `<main>
  <p id="first">0</p>
  <p id="second">0</p>
  <p id="third">0</p>
</main>`;

const classPreview = `<main>
  <h1 id="title">Draft</h1>
  <p id="label">No label.</p>
  <p id="second">No second note.</p>
</main>`;

const jsonPreview = `<main>
  <h1 id="title">Draft</h1>
  <p id="summary">No summary.</p>
  <p id="status">Waiting.</p>
  <p id="offline">Waiting.</p>
  <p id="invalid">Waiting.</p>
</main>`;

const payloadFixture = `function loadPayload(scenario) {
  if (scenario === 'offline') {
    return Promise.reject(new Error('Payload unavailable'));
  }
  if (scenario === 'invalid') {
    return Promise.resolve('{');
  }
  return Promise.resolve('{"title":"Field notes","count":3}');
}`;

const showScenarios = `showNotes('#status', 'ready');
showNotes('#offline', 'offline');
showNotes('#invalid', 'invalid');`;

export const jsModern = [
  lessonModule(
    'js-m4',
    'Modern JavaScript',
    'Four lessons on types, closures, classes, and data that arrives asynchronously.',
    [
      lesson(
        'js-12',
        'Types, truthiness, and equality',
        8,
        'Display the type of a number, compare a numeric string with strict equality, and detect a failed conversion.',
        [
          p('A value has a type. Strings, numbers, booleans, undefined, null, symbols, and bigints are primitives. Arrays and objects are reference values. typeof returns a short name for most of them.'),
          code(
            'js',
            `const age = 5;
const typed = '5';

document.querySelector('#type').textContent = typeof age;
document.querySelector('#value').textContent =
  age === Number(typed) ? 'same number' : 'different';

document.querySelector('#check').textContent =
  Number.isNaN(Number('abc')) ? 'not a number' : 'a number';`
          ),
          p('The triple equals compares type and value. The double equals converts first, so 3 == "3" is true. Convert on purpose with Number() or String(), then compare the result. Number("abc") gives NaN, and Number.isNaN is the reliable test for it.'),
          p('A condition treats some values as false even when they are not the boolean false: false, 0, an empty string, null, undefined, and NaN. An empty array and an empty object are truthy. That surprises people, so prefer an explicit length check when a collection might be empty.'),
          note('NaN is a number by type, and null reports as object. typeof cannot tell an array from an object either; Array.isArray does that job. Use the specific check for the value you have.')
        ],
        quiz(
          'Which value is falsy?',
          ['The string "0"', 'The number 0', 'An empty array'],
          1,
          'The number 0 is falsy. A nonempty string and an empty array are truthy.'
        ),
        challenge(
          'Create count as 3 and label as "3". Show the type of count, compare count with the converted label using strict equality, and show the result of converting "abc" to a number.',
          [
            'Declare const count as 3.',
            'Declare const label as "3".',
            'Write typeof count into #type.',
            'Convert label with Number().',
            'Use === to compare the two numbers and write "same number" into #value.',
            'Use Number.isNaN to write "not a number" into #check.'
          ],
          `const count = 3;
const label = '3';

document.querySelector('#type').textContent = 'No type.';
document.querySelector('#value').textContent = 'No value.';
document.querySelector('#check').textContent = 'No check.';`,
          `const count = 3;
const label = '3';

document.querySelector('#type').textContent = typeof count;
document.querySelector('#value').textContent =
  count === Number(label) ? 'same number' : 'different';

document.querySelector('#check').textContent =
  Number.isNaN(Number('abc')) ? 'not a number' : 'a number';`,
          'typeof count returns "number". Number(label) turns the string into a number before the strict comparison. Number("abc") is NaN, and Number.isNaN reports it.',
          [
            text('The page reports the type as number.', '#type', 'number'),
            text('The values compare as the same number.', '#value', 'same number'),
            text('The failed conversion is reported as not a number.', '#check', 'not a number'),
            check('The script keeps the given number and string and reads the type with typeof.', ({ raw }) =>
              typeof count === 'number' && count === 3 && typeof label === 'string' && label === '3' &&
              /\btypeof\s+count\b/.test(raw)
            ),
            check(
              'The source uses strict equality and an explicit conversion.',
              ({ raw }) => raw.includes('===') && raw.includes('Number(')
            ),
            check('The source tests the conversion with Number.isNaN.', ({ raw }) => raw.includes('Number.isNaN'))
          ]
        ),
        { language: 'js', preview: typePreview }
      ),
      lesson(
        'js-13',
        'Closures keep state',
        9,
        'Create a makeCounter factory that returns an arrow function and remembers its count.',
        [
          p('Scope decides where a name can be read. A let or const declared inside a block exists only in that block. A function can keep a reference to a variable from the scope where it was created. That is a closure.'),
          code(
            'js',
            `function makeCounter() {
  let count = 0;
  return () => {
    count += 1;
    return count;
  };
}

const next = makeCounter();`
          ),
          p('Each call to makeCounter creates a new count. The returned arrow function closes over that variable, so it can change it after makeCounter has returned. No global variable is needed.'),
          note('Arrow functions do not have their own this. That is useful in callbacks, but use a regular function when you need this from the object that called it.')
        ],
        quiz(
          'Two counters come from two makeCounter() calls. What does each returned function close over?',
          [
            'Its own count variable from its own call.',
            'One shared global count.',
            'The last counter created.'
          ],
          0,
          'Each call creates a fresh scope, so each returned function keeps its own count. A second call does not reset the first, and the two do not share state.'
        ),
        challenge(
          'Write makeCounter() with a private let count that starts at 0. It should return an arrow function that adds one and returns the count. Create two counters: call the first twice and the second once, and show 1, 2, and 1.',
          [
            'Declare a function named makeCounter.',
            'Declare let count inside makeCounter.',
            'Return an arrow function.',
            'Increase count and return it from the arrow function.',
            'Create next with makeCounter() and other with a second makeCounter().',
            'Write the first two next calls to #first and #second, and the other call to #third.'
          ],
          `const next = () => 0;

document.querySelector('#first').textContent = String(next());
document.querySelector('#second').textContent = String(next());
document.querySelector('#third').textContent = '0';`,
          `function makeCounter() {
  let count = 0;
  return () => {
    count += 1;
    return count;
  };
}

const next = makeCounter();
const other = makeCounter();

document.querySelector('#first').textContent = String(next());
document.querySelector('#second').textContent = String(next());
document.querySelector('#third').textContent = String(other());`,
          'Count belongs inside makeCounter. The returned arrow function changes it. A second makeCounter() call creates a separate count, so the third output starts again at 1.',
          [
            text('The first call returns 1.', '#first', '1'),
            text('The second call returns 2.', '#second', '2'),
            text('A separate counter starts again at 1.', '#third', '1'),
            {
              label: 'Fresh counters advance independently on alternating calls.',
              preflight: `if (typeof makeCounter === 'function') {
                const first = makeCounter();
                const second = makeCounter();
                if (typeof first === 'function') { first(); first(); first(); }
                if (typeof second === 'function') { second(); second(); }
              }`,
              run: () => {
                if (typeof makeCounter !== 'function') return false;
                const first = makeCounter();
                const second = makeCounter();
                return typeof first === 'function' && typeof second === 'function' &&
                  first() === 1 && first() === 2 && second() === 1 && first() === 3 && second() === 2;
              }
            },
            check('The count is declared with let inside the factory.', ({ raw }) =>
              /function\s+makeCounter\s*\(\s*\)\s*\{[\s\S]*?\blet\s+count\b/.test(raw)
            )
          ]
        ),
        { language: 'js', preview: closurePreview }
      ),
      lesson(
        'js-14',
        'Classes and instances',
        9,
        'Write a Note class with a constructor and a label method, then show one instance.',
        [
          p('A class is a template for objects that share data and behavior. The constructor runs when you create an instance with new. This refers to the instance being built.'),
          code(
            'js',
            `class Note {
  constructor(title, minutes) {
    this.title = title;
    this.minutes = minutes;
  }

  label() {
    return \`\${this.title} (\${this.minutes} min)\`;
  }
}

const note = new Note('Classes', 9);`
          ),
          p('The constructor stores title and minutes on the instance. The label method reads both through this. Each new Note gets its own values, while the method comes from the class.'),
          note('Call a method with note.label(). If you pass note.label without calling it, you pass the function itself and no value is produced.')
        ],
        quiz(
          'What does this refer to inside a constructor?',
          ['The class definition.', 'The document object.', 'The instance being created.'],
          2,
          'New creates an object and calls the constructor with this bound to that new instance. The class definition is shared; the instance holds the values.'
        ),
        challenge(
          'Write a Note class with a constructor that stores title and minutes. Add a label() method that returns "title (minutes min)". Create two notes, "Classes" at 9 minutes and "Objects" at 8 minutes, then write the first title, its label, and the second title.',
          [
            'Declare a class named Note.',
            'Add a constructor with title and minutes parameters.',
            'Store both values on this.',
            'Add a label method that uses this.title and this.minutes.',
            'Create an instance with new Note("Classes", 9).',
            'Create a second instance with new Note("Objects", 8).',
            'Write the first title, its label, and the second title to the page.'
          ],
          `document.querySelector('#title').textContent = 'Draft';
document.querySelector('#label').textContent = 'No label.';
document.querySelector('#second').textContent = 'No second note.';`,
          `class Note {
  constructor(title, minutes) {
    this.title = title;
    this.minutes = minutes;
  }

  label() {
    return \`\${this.title} (\${this.minutes} min)\`;
  }
}

const note = new Note('Classes', 9);
const second = new Note('Objects', 8);

document.querySelector('#title').textContent = note.title;
document.querySelector('#label').textContent = note.label();
document.querySelector('#second').textContent = second.title;`,
          'The class needs a constructor and one method. Use this inside both. Create both instances after the class declaration, then read the second instance separately so you can see it holds its own values.',
          [
            text('The heading shows the note title.', '#title', 'Classes'),
            text('The label combines the title and minutes.', '#label', 'Classes (9 min)'),
            text('A second instance keeps its own title.', '#second', 'Objects'),
            check('The source declares a Note class.', ({ raw }) => /\bclass\s+Note\b/.test(raw)),
            {
              label: 'New notes use their own title and duration in the label.',
              preflight: `if (typeof Note === 'function' && typeof Note.prototype.label === 'function') {
                new Note('Flexbox', 14).label();
                new Note('Forms', 5).label();
              }`,
              run: () => {
                if (typeof Note !== 'function' || typeof Note.prototype.label !== 'function') return false;
                const first = new Note('Flexbox', 14);
                const second = new Note('Forms', 5);
                return first.title === 'Flexbox' && first.minutes === 14 && first.label() === 'Flexbox (14 min)' &&
                  second.title === 'Forms' && second.minutes === 5 && second.label() === 'Forms (5 min)';
              }
            }
          ]
        ),
        { language: 'js', preview: classPreview }
      ),
      lesson(
        'js-15',
        'JSON and async',
        9,
        'Await a local promise, parse fulfilled JSON, and handle both rejection and invalid JSON.',
        [
          p('JSON.parse reads text synchronously. It either returns a value immediately or throws an error on that line. In Promise.resolve(JSON.parse(payload)), the parse happens before Promise.resolve is called. Wrapping the result does not make parsing asynchronous.'),
          code(
            'js',
            `async function showLabel(output, response) {
  output.textContent = 'Loading...';
  try {
    const payload = await response;
    const data = JSON.parse(payload);
    output.textContent = data.label;
  } catch {
    output.textContent = 'Label unavailable.';
  }
}

// Example calls for an existing paragraph with id="label".
const label = document.querySelector('#label');
showLabel(label, Promise.resolve('{"label":"Reading list"}'));
// In a separate run, try Promise.reject(new Error('Unavailable')).`
          ),
          p('A promise can be pending, fulfilled with a value, or rejected with a reason. It may already be settled when you receive it. Await suspends the continuation of the async function while the rest of the page can keep working. If the promise rejects, await throws the rejection reason inside the function. Await also accepts an ordinary value without a Promise.resolve wrapper.'),
          p('The exercise supplies loadPayload(scenario). Its argument chooses a local outcome: ready fulfills with valid JSON, offline rejects, and invalid fulfills with malformed JSON. The call passes a CSS selector too, so each attempt can write to its own status line. The optional third parameter load defaults to loadPayload. Check passes in a different local loader to test your function with new responses. A single try block can protect both the await and the later synchronous parse.'),
          note('The preview captures the final output from these local promises. Loading... is an intermediate value. The snapshot does not show how long any operation took.')
        ],
        quiz(
          'What does await do inside an async function?',
          ['It stops the whole page.', 'It pauses that function until the promise settles.', 'It converts text to JSON.'],
          1,
          'Await suspends that function’s continuation. Other work can continue while the promise is pending.'
        ),
        challenge(
          'Complete showNotes and keep the three provided calls. Predict which failure happens on the await line and which happens on the parse line.',
          [
            'Write Loading... to the status selected by statusSelector before awaiting.',
            'Inside try, await load(scenario), then parse the returned text with JSON.parse.',
            'On success, show the parsed title in #title and the parsed count followed by " notes" in #summary. Set the selected status to "Loaded.".',
            'In catch, set the selected status to "Could not load the notes." for either failure. Leave title and summary updates in the success path.'
          ],
          `${payloadFixture}

async function showNotes(statusSelector, scenario, load = loadPayload) {
  const status = document.querySelector(statusSelector);
  status.textContent = 'Loading...';
  // Await, parse, and update the output here.
}

${showScenarios}`,
          `${payloadFixture}

async function showNotes(statusSelector, scenario, load = loadPayload) {
  const status = document.querySelector(statusSelector);
  status.textContent = 'Loading...';

  try {
    const payload = await load(scenario);
    const data = JSON.parse(payload);
    document.querySelector('#title').textContent = data.title;
    document.querySelector('#summary').textContent = \`\${data.count} notes\`;
    status.textContent = 'Loaded.';
  } catch {
    status.textContent = 'Could not load the notes.';
  }
}

${showScenarios}`,
          'Pass the scenario argument to the supplied load function. Which two lines can throw, and where must they sit to reach the same catch?',
          [
            text('The page shows the parsed title.', '#title', 'Field notes'),
            text('The page shows the parsed count.', '#summary', '3 notes'),
            text('A fulfilled valid payload ends as loaded.', '#status', 'Loaded.'),
            {
              label: 'A rejected promise shows the failure message.',
              async: true,
              run: async ({ doc }) => {
                if (typeof showNotes !== 'function') return false;
                const title = textOf(doc, '#title');
                const count = textOf(doc, '#summary');
                const unaffected = textOf(doc, '#status');
                doc.querySelector('#offline').textContent = 'Waiting.';
                let settle;
                const pending = new Promise((_resolve, reject) => { settle = reject; });
                void pending.catch(() => {});
                let requested = false;
                const task = showNotes('#offline', 'offline', (scenario) => {
                  requested = scenario === 'offline';
                  return pending;
                });
                const loading = textOf(doc, '#offline') === 'Loading...';
                settle(new Error('Local scenario failed.'));
                await task;
                return requested && loading && textOf(doc, '#offline') === 'Could not load the notes.' &&
                  textOf(doc, '#title') === title && textOf(doc, '#summary') === count &&
                  textOf(doc, '#status') === unaffected;
              }
            },
            {
              label: 'A fulfilled invalid payload shows the failure message.',
              async: true,
              run: async ({ doc }) => {
                if (typeof showNotes !== 'function') return false;
                const invalid = textOf(doc, '#invalid');
                if (invalid !== 'Could not load the notes.') return false;
                let settle;
                const pending = new Promise((resolve) => { settle = resolve; });
                let requested = false;
                const task = showNotes('#status', 'ready', (scenario) => {
                  requested = scenario === 'ready';
                  return pending;
                });
                const loading = textOf(doc, '#status') === 'Loading...';
                settle('{"title":"Weekend log","count":7}');
                await task;
                if (!requested || !loading || textOf(doc, '#status') !== 'Loaded.' ||
                    textOf(doc, '#title') !== 'Weekend log' || textOf(doc, '#summary') !== '7 notes') return false;
                doc.querySelector('#invalid').textContent = 'Waiting.';
                await showNotes('#invalid', 'invalid', () => Promise.resolve('{'));
                return textOf(doc, '#invalid') === invalid && textOf(doc, '#status') === 'Loaded.' &&
                  textOf(doc, '#title') === 'Weekend log' && textOf(doc, '#summary') === '7 notes';
              }
            }
          ]
        ),
        { language: 'js', preview: jsonPreview }
      )
    ],
    {
      review: {
        prompt: 'Without scrolling back: why do two counters not share a count, and what does await pause?',
        answer: 'Each makeCounter call creates a new scope, so each closure keeps its own count. Await suspends the async function’s continuation. The rest of the page can keep working.'
      }
    }
  )
];

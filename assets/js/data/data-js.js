/* global course, count, lesson, showLesson, showTotals, withTax, topic */
import { textOf, textsOf } from './data-helpers.js';

const variablesPreview = `<main>
  <h1 id="title">Draft</h1>
  <p id="summary">No summary yet.</p>
</main>`;

const stringsPreview = `<main>
  <h1 id="greeting">Hello.</h1>
  <p id="path">/course/placeholder</p>
</main>`;

const conditionPreview = `<main>
  <p id="count">0 lessons</p>
  <p id="status">No status.</p>
  <p id="draft">No drafts.</p>
</main>`;

const loopPreview = `<main>
  <h1>Lesson list</h1>
  <ul id="list"></ul>
</main>`;

const functionPreview = `<main>
  <p id="price">No total.</p>
  <p id="tax">No tax.</p>
  <p id="second">No second total.</p>
</main>`;

const selectPreview = `<main>
  <h1 id="page-title">Draft</h1>
  <p class="note">First note.</p>
  <p class="note">Second note.</p>
</main>`;

const eventPreview = `<main>
  <p id="count">0</p>
  <button id="add" type="button">Add one</button>
</main>`;

const counterPreview = `<main>
  <h1>Field notes</h1>
  <p id="count">0 notes</p>
  <button id="add" type="button">Add note</button>
  <button id="reset" type="button">Reset</button>
  <ul id="notes"></ul>
</main>`;

export const jsModules = [
  {
    id: 'js-m1',
    title: 'Values and the page',
    description:
      'Four lessons on variables, strings, conditionals, and lists that change the page.',
    review: {
      prompt: 'Without scrolling back: what is the difference between let and const, and what happens when querySelector finds nothing?',
      answer: 'Let allows reassignment and const does not. QuerySelector returns null, so changing it throws unless you guard the call.'
    },
    lessons: [
      {
        id: 'js-01',
        title: 'Values and variables',
        minutes: 8,
        xp: 25,
        language: 'js',
        preview: variablesPreview,
                    objective: 'Store text and a number in variables, reassign the number, and write both into the page.',
        theory: [
          {
            type: 'p',
            text: 'JavaScript runs in the browser after the page is parsed. It can read the page, change it, and respond to a click. A variable is a name for a value you want to use more than once. Assignment puts a value into that name; reassignment replaces it later.'
          },
          {
            type: 'code',
            lang: 'js',
            code: `const label = 'Reading list';
let total = 1;

total = total + 3;

document.querySelector('#title').textContent = label;
document.querySelector('#summary').textContent = \`\${total} saved\`;`
          },
          {
            type: 'p',
            text: 'Use const for a binding that will not be reassigned, and let for one that will. total moves from 1 to 4; the same line would throw with const. The last two lines write into the page: document.querySelector(\'#title\') finds the element with id title, and textContent replaces its text. Selectors get their own lesson later. For now, separate the two jobs: querySelector finds an existing element in the supplied HTML, and textContent replaces its displayed text. The # prefix selects an id. If that id is missing, querySelector returns null; changing the match then throws. Keep the supplied selectors unchanged while practicing variables.'
          },
          {
            type: 'p',
            text: 'A template literal uses backticks and inserts a value with ${}. The value can be a variable or a larger expression. It is one string, not a piece of HTML.'
          },
          {
            type: 'note',
            text: 'JavaScript is case-sensitive. label and Label are two different names. Declare a variable once, then assign to it without repeating the keyword.'
          }
        ],
        quiz: {
          question: 'Which snippet throws a TypeError?',
          options: [
            'let count = 3; count = 4;',
            'let label = "Notes"; const count = 3;',
            'const topic = "Notes"; topic = "News";'
          ],
          answer: 2,
          explanation: 'A const binding cannot be reassigned. Let allows the new value, and two different names can hold two different values.'
        },
        challenge: {
          prompt:
            'Create a const named topic with the value "Field notes" and a let named count with the value 3. Reassign count to 4, then write both values into the page.',
          requirements: [
            'Declare const topic as "Field notes".',
            'Declare let count as 3.',
            'Reassign count so it becomes 4.',
            'Set #title to "Field notes".',
            'Set #summary to "4 notes".'
          ],
          starter: `// Start with two variables.\n\n`,
          solution: `const topic = 'Field notes';
let count = 3;

count = count + 1;

document.querySelector('#title').textContent = topic;
document.querySelector('#summary').textContent = \`\${count} notes\`;`,
          hint: 'Declare both variables first. Then assign a new value to count without the let keyword. Use textContent on the h1 and the paragraph; the summary combines count and the word notes.',
          tests: [
            {
              label: 'The script runs without errors.',
              run: ({ error }) => !error
            },
            {
              label: 'The title says "Field notes".',
              run: ({ doc }) => textOf(doc, '#title') === 'Field notes'
            },
            {
              label: 'The summary says "4 notes".',
              run: ({ doc }) => textOf(doc, '#summary') === '4 notes'
            },
            {
              label: 'The const binding topic holds "Field notes".',
              run: ({ code }) => /\bconst\s+topic\s*=/.test(code) &&
                typeof topic === 'string' && topic === 'Field notes'
            },
            {
              label: 'The let binding count is initialized to 3.',
              run: ({ code }) => /\blet\s+count\s*=\s*3\s*(?:;|$)/m.test(code)
            },
            {
              label: 'The count binding ends at 4.',
              run: () => typeof count === 'number' && count === 4
            }
          ]
        }
      },
      {
        id: 'js-02',
        title: 'Strings and template literals',
        minutes: 8,
        xp: 25,
        language: 'js',
        preview: stringsPreview,
        objective: 'Join strings with a template literal and change their case.',
        theory: [
          {
            type: 'p',
            text: 'A string is text between quotes or backticks. A template literal uses backticks and can hold an expression inside ${}. That keeps a sentence readable when it mixes fixed words and values.'
          },
          {
            type: 'code',
            lang: 'js',
            code: `const course = 'HTML';
const lesson = 2;

document.querySelector('#greeting').textContent = \`\${course} lesson \${lesson}\`;
document.querySelector('#path').textContent =
  \`/course/\${course.toLowerCase()}/lesson-\${lesson}\`;`
          },
          {
            type: 'p',
            text: 'Strings have methods. toLowerCase returns a lowercase copy, and it does not change the original variable. Join a path with slashes and keep each part in the right case. A string is immutable: methods return a new string instead of editing the old one.'
          },
          {
            type: 'note',
            text: 'In the starter, showLesson groups the display lines. Its parameters are the values between parentheses. Keep the provided call and write your template literals inside the braces. Use a template literal when a sentence mixes values. Use a plain string when nothing is inserted. This example uses unpadded lesson numbers, such as lesson-2 and lesson-12.'
          }
        ],
        quiz: {
          question: 'If lesson is 12, what does the expression `${lesson + 1}` insert?',
          options: ['13', 'lesson + 1', '121'],
          answer: 0,
          explanation: 'The braces hold an expression, so the addition runs before the value is inserted. Without braces, the text would stay literal.'
        },
        challenge: {
          prompt:
            'Keep the supplied course and lesson values. Complete showLesson so it can display those values and a different pair during Check. Set the greeting to "HTML lesson 12" and the path to "/course/html/lesson-12".',
          requirements: [
            'Keep const course as "HTML" and pass it to showLesson.',
            'Keep const lesson as 12 and pass it to showLesson.',
            'Set #greeting with a template literal.',
            'Set #path with a lowercase course name.',
            'Use toLowerCase for the course part of the path.'
          ],
          starter: `const course = 'HTML';
const lesson = 12;

function showLesson(courseName, lessonNumber) {
  // Write the greeting and path using the two inputs.
}

showLesson(course, lesson);`,
          solution: `const course = 'HTML';
const lesson = 12;

function showLesson(courseName, lessonNumber) {
  document.querySelector('#greeting').textContent = \`\${courseName} lesson \${lessonNumber}\`;
  document.querySelector('#path').textContent =
    \`/course/\${courseName.toLowerCase()}/lesson-\${lessonNumber}\`;
}

showLesson(course, lesson);`,
          hint: 'The greeting needs the course, a space, the word lesson, and the number. The path needs slashes and a lowercase course name.',
          tests: [
            {
              label: 'The supplied course and lesson values are available.',
              run: () => typeof course === 'string' && course === 'HTML' &&
                typeof lesson === 'number' && lesson === 12
            },
            {
              label: 'The greeting says "HTML lesson 12".',
              run: ({ doc }) => textOf(doc, '#greeting') === 'HTML lesson 12'
            },
            {
              label: 'The path is "/course/html/lesson-12".',
              run: ({ doc }) => textOf(doc, '#path') === '/course/html/lesson-12'
            },
            {
              label: 'The source uses a template literal.',
              run: ({ raw }) => raw.includes('`')
            },
            {
              label: 'Another course and lesson number update both lines correctly.',
              preflight: "if (typeof showLesson === 'function') showLesson('JavaScript', 7);",
              run: ({ doc }) => {
                if (typeof showLesson !== 'function') return false;
                showLesson('JavaScript', 7);
                return textOf(doc, '#greeting') === 'JavaScript lesson 7' &&
                  textOf(doc, '#path') === '/course/javascript/lesson-7';
              }
            }
          ]
        }
      },
      {
        id: 'js-03',
        title: 'Numbers and conditionals',
        minutes: 8,
        xp: 25,
        language: 'js',
        preview: conditionPreview,
        objective: 'Choose one of two messages with an if statement.',
        theory: [
          {
            type: 'p',
            text: 'A condition is a question with a true or false answer. A comparison such as completed >= 3 produces a boolean. The if statement runs one block when the answer is true, and the else block when it is false.'
          },
          {
            type: 'code',
            lang: 'js',
            code: `const finished = 2;
const pending = 1;

if (finished >= 3) {
  document.querySelector('#status').textContent = 'All done.';
} else {
  document.querySelector('#status').textContent = 'Keep going.';
}

if (pending > 0 && finished < 10) {
  document.querySelector('#draft').textContent = 'Draft in progress.';
} else {
  document.querySelector('#draft').textContent = 'No drafts.';
}`
          },
          {
            type: 'p',
            text: 'The operator >= means greater than or equal to. Use === to compare two values without converting their types. One = assigns a value, so it does not belong in a condition. && means both sides must be true; || means at least one must be.'
          },
          {
            type: 'p',
            text: 'One page can run both branches. The first condition is false, so its else block runs. The second is true because pending is 1, so the draft block runs. That is how you can check both paths in a single Run.'
          },
          {
            type: 'note',
            text: 'Keep each branch short. If a condition needs a long explanation, give it a name first.'
          }
        ],
        quiz: {
          question: 'What is the difference between = and ===?',
          options: [
            'They are the same comparison with different spacing.',
            '= assigns a value; === compares value and type.',
            '=== converts both types before it compares them.'
          ],
          answer: 1,
          explanation: 'A single equals assigns. Triple equals compares without coercion. Double equals is the one that converts types first.'
        },
        challenge: {
          prompt:
            'Set completed to 3 and draft to 0. If completed is at least 3, set #status to "Keep going.", otherwise "Start here." If draft is greater than 0 and completed is under 10, set #draft to "Draft in progress.", otherwise "No drafts." Also set #count to "3 lessons".',
          requirements: [
            'Declare const completed as 3 and const draft as 0.',
            'Use an if and an else for #status.',
            'Use a second if and else with && for #draft.',
            'Set #status to "Keep going." when the first condition is true.',
            'Set #draft to "No drafts." when the second condition is false.',
            'Set #count to "3 lessons".'
          ],
          starter: `// Choose two messages.\n\n`,
          solution: `const completed = 3;
const draft = 0;

if (completed >= 3) {
  document.querySelector('#status').textContent = 'Keep going.';
} else {
  document.querySelector('#status').textContent = 'Start here.';
}

if (draft > 0 && completed < 10) {
  document.querySelector('#draft').textContent = 'Draft in progress.';
} else {
  document.querySelector('#draft').textContent = 'No drafts.';
}

document.querySelector('#count').textContent = \`\${completed} lessons\`;`,
          hint: 'Write one if/else for the status and another for the draft. The second condition joins two comparisons with &&.',
          tests: [
            {
              label: 'The script runs without errors.',
              run: ({ error }) => !error
            },
            {
              label: 'The count says "3 lessons".',
              run: ({ doc }) => textOf(doc, '#count') === '3 lessons'
            },
            {
              label: 'The status says "Keep going."',
              run: ({ doc }) => textOf(doc, '#status') === 'Keep going.'
            },
            {
              label: 'The draft message takes its false branch.',
              run: ({ doc }) => textOf(doc, '#draft') === 'No drafts.'
            },
            {
              label: 'The source uses an if and an else for each message.',
              run: ({ raw }) => (raw.match(/\bif\s*\(/g) || []).length >= 2 && (raw.match(/\belse\b/g) || []).length >= 2
            },
            {
              label: 'The conditions use >= and &&.',
              run: ({ raw }) => raw.includes('>=') && raw.includes('&&')
            }
          ]
        }
      },
      {
        id: 'js-04',
        title: 'Arrays and loops',
        minutes: 9,
        xp: 25,
        language: 'js',
        preview: loopPreview,
        objective: 'Store a list in an array and render one list item for each value.',
        theory: [
          {
            type: 'p',
            text: 'An array holds an ordered list of values. Each value has an index, and the first index is 0. The length property tells you how many values there are. A for...of loop visits each value once, so you can create markup without repeating yourself.'
          },
          {
            type: 'code',
            lang: 'js',
            code: `const steps = ['Read', 'Write', 'Check'];
const list = document.querySelector('#list');

for (const step of steps) {
  const item = document.createElement('li');
  item.textContent = step;
  list.append(item);
}`
          },
          {
            type: 'p',
            text: 'For each step, the loop creates an li element, sets its textContent, and appends it to the ul. The list is empty in the HTML, and the loop fills it. If the array is empty, the loop runs zero times and the list stays empty.'
          },
          {
            type: 'p',
            text: 'The loop keeps the data and the rendering separate: steps holds the values, and the loop body decides how to show each one. A callback such as forEach arrives with functions in the next lessons; this loop only needs the array and the element.'
          },
          {
            type: 'note',
            text: 'Append adds a node at the end. If the list already has items, they stay above the new one. Create the item inside the loop so each value gets its own node.'
          }
        ],
        quiz: {
          question: 'What is the index of the second value in an array?',
          options: ['1', '2', '0'],
          answer: 0,
          explanation: 'Arrays count from 0, so the second value sits at index 1. The length counts every item in the array.'
        },
        challenge: {
          prompt:
            'Create an array with the steps Plan and Write. Add one li to #list for each step, in order, without repeating the element code by hand.',
          requirements: [
            'Create an array named steps with two strings.',
            'Use a for...of loop over the array.',
            'Create one li per step with createElement.',
            'Set each item text with textContent.',
            'Append each li to #list.',
            'The list shows Plan, Write.'
          ],
          starter: `// Build the list from an array.\n\n`,
          solution: `const steps = ['Plan', 'Write'];
const list = document.querySelector('#list');

for (const step of steps) {
  const item = document.createElement('li');
  item.textContent = step;
  list.append(item);
}`,
          hint: 'The loop gives you each step. Create the li inside the loop, set its text, then append it to #list.',
          tests: [
            {
              label: 'The script runs without errors.',
              run: ({ error }) => !error
            },
            {
              label: 'The list has two items.',
              run: ({ doc }) => doc.querySelectorAll('#list li').length === 2
            },
            {
              label: 'The items are Plan and Write.',
              run: ({ doc }) => {
                const items = textsOf(doc, '#list li');
                return items.length === 2 && items[0] === 'Plan' && items[1] === 'Write';
              }
            },
            {
              label: 'The source uses for...of.',
              run: ({ raw }) => /\bfor\s*\([^)]*\bof\b[^)]*\)/.test(raw)
            },
            {
              label: 'The source creates each item and sets its text.',
              run: ({ raw }) => raw.includes('createElement') && raw.includes('textContent')
            }
          ]
        }
      }
    ]
  },
  {
    id: 'js-m2',
    title: 'The page responds',
    description:
      'Four lessons on functions, selecting elements, events, and a small interactive page.',
    review: {
      prompt: 'Without scrolling back: why does addEventListener take the handler without parentheses, and what does the preview not show?',
      answer: 'You pass the function so the browser can call it later on each event. Calling it would register its return value. The preview is a snapshot, so it shows the starting state, not live clicks.'
    },
    lessons: [
      {
        id: 'js-05',
        title: 'Functions do one job',
        minutes: 9,
        xp: 25,
        language: 'js',
        preview: functionPreview,
        objective: 'Write a function that returns a value, then use it in the page.',
        theory: [
          {
            type: 'p',
            text: 'A function groups steps under a name. A parameter is a value the function receives. An argument is the value you pass at the call. Return sends a result back to the code that called it; a side effect changes something outside the function, such as the page.'
          },
          {
            type: 'code',
            lang: 'js',
            code: `function withTax(amount) {
  return amount * 1.2;
}

const price = withTax(25);
document.querySelector('#price').textContent = \`Total: $\${price.toFixed(2)}\`;`
          },
          {
            type: 'p',
            text: 'Call the function with an argument, like withTax(25). The returned number can be stored in a variable. toFixed(2) formats a number with two decimal places. A function with no return still runs, but its call evaluates to undefined.'
          },
          {
            type: 'p',
            text: 'A function is also a value. `prices.forEach(showPrice)` passes the function itself, without parentheses, so forEach can call it later for each price. `showPrice()` would call it once and pass its result instead. That difference is the start of callbacks, and it matters for events in lesson 7.'
          },
          {
            type: 'p',
            text: 'A parameter exists only inside the function. A variable declared inside a function is not visible outside it. A variable declared outside is visible inside, unless a local declaration shadows it.'
          },
          {
            type: 'p',
            text: 'The exercise provides showTotals(first, second, calculate). It receives two prices and the function to call for each price. The starter already passes withTax as calculate. Check can pass different prices and a test calculator to see whether the displayed totals come from its return values.'
          },
          {
            type: 'note',
            text: 'A function that returns a value does not write to the page by itself. The caller decides what to do with the result.'
          }
        ],
        quiz: {
          question: 'Which statement about return is accurate?',
          options: [
            'It prints the value into the page.',
            'It stops the whole script.',
            'It ends the function and hands a value back to the caller.'
          ],
          answer: 2,
          explanation: 'Return leaves the function and gives its value to the call site. Printing is a side effect the caller performs.'
        },
        challenge: {
          prompt:
            'Write withTax(amount) and finish the provided showTotals function. Call calculate for each supplied price, then display the totals and the tax on the first price.',
          requirements: [
            'Declare a function named withTax with one parameter.',
            'Return the amount including 20 percent tax as a number.',
            'In showTotals, call the supplied calculate function for both prices. Keep the provided showTotals(25, 40, withTax) call.',
            'Set #price to "Total: $30.00".',
            'Set #tax to "Tax: $5.00".',
            'Set #second to "Total: $48.00".'
          ],
          starter: `function withTax(amount) {
  // Return the total including tax.
}

function showTotals(first, second, calculate) {
  // Use calculate to get both totals, then update the page.
}

showTotals(25, 40, withTax);`,
          solution: `function withTax(amount) {
  return amount * 1.2;
}

function showTotals(first, second, calculate) {
  const price = calculate(first);
  const nextPrice = calculate(second);

  document.querySelector('#price').textContent = \`Total: $\${price.toFixed(2)}\`;
  document.querySelector('#tax').textContent = \`Tax: $\${(price - first).toFixed(2)}\`;
  document.querySelector('#second').textContent = \`Total: $\${nextPrice.toFixed(2)}\`;
}

showTotals(25, 40, withTax);`,
          hint: 'Inside showTotals, calculate(first) gives you the total after tax. Subtract the first price to find its tax. Use toFixed(2) to format each number you display.',
          tests: [
            {
              label: 'The script runs without errors.',
              run: ({ error }) => !error
            },
            {
              label: 'The price says "Total: $30.00".',
              run: ({ doc }) => textOf(doc, '#price') === 'Total: $30.00'
            },
            {
              label: 'The tax says "Tax: $5.00".',
              run: ({ doc }) => textOf(doc, '#tax') === 'Tax: $5.00'
            },
            {
              label: 'A second input produces "Total: $48.00".',
              run: ({ doc }) => textOf(doc, '#second') === 'Total: $48.00'
            },
            {
              label: 'The totals and tax use the supplied calculator results.',
              preflight: "if (typeof showTotals === 'function') showTotals(12.5, 50, (amount) => amount + 7);",
              run: ({ doc }) => {
                if (typeof showTotals !== 'function') return false;
                const calls = [];
                showTotals(12.5, 50, (amount) => {
                  calls.push(amount);
                  return amount + 7;
                });
                return calls.includes(12.5) && calls.includes(50) &&
                  textOf(doc, '#price') === 'Total: $19.50' &&
                  textOf(doc, '#tax') === 'Tax: $7.00' &&
                  textOf(doc, '#second') === 'Total: $57.00';
              }
            },
            {
              label: 'withTax returns the correct numeric result for several amounts.',
              preflight: "if (typeof withTax === 'function') [0, 12.5, 25, 40, 50].forEach((value) => withTax(value));",
              run: () => typeof withTax === 'function' && withTax.length === 1 &&
                [0, 12.5, 25, 40, 50].every((amount) => {
                  const total = withTax(amount);
                  return Number.isFinite(total) && Math.abs(total - amount * 1.2) < 1e-8;
                })
            }
          ]
        }
      },
      {
        id: 'js-06',
        title: 'Find and change the page',
        minutes: 9,
        xp: 25,
        language: 'js',
        preview: selectPreview,
        objective: 'Select one element and a group of elements, then change both.',
        theory: [
          {
            type: 'p',
            text: 'The browser turns the HTML into a tree of nodes. document.querySelector returns the first element that matches a CSS selector, or null when nothing matches. document.querySelectorAll returns every match as a NodeList. A NodeList has forEach, so you can work on each element in turn.'
          },
          {
            type: 'code',
            lang: 'js',
            code: `document.querySelector('#page-title').textContent = 'Field notes';

document.querySelectorAll('.note').forEach((note, index) => {
  note.textContent = \`Note \${index + 1}\`;
  note.classList.add('is-set');
});`
          },
          {
            type: 'p',
            text: 'classList.add puts a class on an element without replacing the classes it already has. The index in forEach starts at 0, so index + 1 gives the visible note number. To build a new element, use createElement, set its textContent, then append it. To replace the children of a container, use replaceChildren.'
          },
          {
            type: 'p',
            text: 'Check for null before you change a match. If the element might be absent, guard the call: `const title = document.querySelector(\'#page-title\'); if (title) title.textContent = \'Field notes\';`. Optional chaining also works: `title?.classList.add(\'is-set\')`.'
          },
          {
            type: 'note',
            text: 'The selector syntax is the same one CSS uses. A hash finds an id, a dot finds a class, and a bare word finds an element. A missing match returns null, not an empty element.'
          }
        ],
        quiz: {
          question: 'querySelector(\'#missing\') returns null. What happens if you set textContent on it?',
          options: [
            'The page creates the element automatically.',
            'A TypeError stops the script at that line.',
            'Nothing; the call is ignored.'
          ],
          answer: 1,
          explanation: 'Setting a property on null throws a TypeError. Check the match before assigning textContent; optional chaining cannot be an assignment target.'
        },
        challenge: {
          prompt:
            'Change the page title to "Field notes". Number the two notes "Note 1" and "Note 2", and give each one the class is-set. Predict which notes would change if you used querySelector alone.',
          requirements: [
            'Set #page-title to "Field notes".',
            'Select every .note with querySelectorAll.',
            'Set the notes to "Note 1" and "Note 2".',
            'Add the class is-set to both notes.'
          ],
          starter: `// Change the title, then the notes.\n\n`,
          solution: `document.querySelector('#page-title').textContent = 'Field notes';

document.querySelectorAll('.note').forEach((note, index) => {
  note.textContent = \`Note \${index + 1}\`;
  note.classList.add('is-set');
});`,
          hint: 'Use the index in forEach to number the notes. ClassList.add does not remove the existing class.',
          tests: [
            {
              label: 'The script runs without errors.',
              run: ({ error }) => !error
            },
            {
              label: 'The title says "Field notes".',
              run: ({ doc }) => textOf(doc, '#page-title') === 'Field notes'
            },
            {
              label: 'The notes say "Note 1" and "Note 2".',
              run: ({ doc }) => {
                const notes = textsOf(doc, '.note');
                return notes.length === 2 && notes[0] === 'Note 1' && notes[1] === 'Note 2';
              }
            },
            {
              label: 'Both notes have the class is-set.',
              run: ({ doc }) => doc.querySelectorAll('.note.is-set').length === 2
            },
            {
              label: 'querySelectorAll selects both note elements.',
              observation: 'notes',
              run: ({ observed }) => observed.selected === true
            }
          ]
        }
      },
      {
        id: 'js-07',
        title: 'Events respond',
        minutes: 10,
        xp: 25,
        language: 'js',
        preview: eventPreview,
        objective: 'Update a counter when a button is clicked.',
        theory: [
          {
            type: 'p',
            text: 'An event is something that happens in the page, like a click or a key press. addEventListener registers a listener for one event on one element. It stores the function now and calls it later, when the event happens.'
          },
          {
            type: 'diagram',
            name: 'event-flow',
            caption: 'One click through the listener',
            text: 'The browser fires click, calls the registered listener once, the listener updates count, and textContent writes the new value. The next click repeats the same path.'
          },
          {
            type: 'code',
            lang: 'js',
            code: `let count = 0;
const output = document.querySelector('#count');
const button = document.querySelector('#add');

button.addEventListener('click', () => {
  count += 1;
  output.textContent = String(count);
});`
          },
          {
            type: 'p',
            text: 'The count lives outside the listener so it keeps its value between clicks. count += 1 adds one. String(count) turns the number into text before it goes into the page. Without that, textContent would still convert the number, but the type would be implicit.'
          },
          {
            type: 'list',
            items: [
              '0 clicks: the paragraph still says 0.',
              '1 click: the listener runs once and the paragraph says 1.',
              '2 clicks: the same listener runs again and the paragraph says 2.'
            ]
          },
          {
            type: 'p',
            text: 'The listener is registered once, but it can run many times. The preview is a snapshot taken after the script runs, so it shows the initial state and cannot keep a live click. Check dispatches real clicks in a fresh page and reports which scenario passed.'
          },
          {
            type: 'note',
            text: 'Do not call the listener when you add it. Pass the function itself, without parentheses after its name. addEventListener(\'click\', handleClick()) calls handleClick immediately and passes its return value instead.'
          }
        ],
        quiz: {
          question: 'Which line registers a click listener without calling the handler?',
          options: [
            'button.addEventListener(\'click\', handleClick);',
            'button.addEventListener(\'click\', handleClick());',
            'button.addEventListener(\'click\', handleClick(1));'
          ],
          answer: 0,
          explanation: 'Pass the function value, with no parentheses. The other two call the handler during registration.'
        },
        challenge: {
          prompt:
            'Start the count at 0. Each click on the Add one button should increase the number in #count by one. Before checking, predict what would happen on the second click if count were initialized inside the listener. Try that variation in a separate copy and compare the checks.',
          requirements: [
            'Declare a count that starts at 0.',
            'Select #count and #add.',
            'Listen for a click on the button.',
            'Increase count and write it into #count.'
          ],
          starter: `// Make the button count.\n\n`,
          solution: `let count = 0;
const output = document.querySelector('#count');
const button = document.querySelector('#add');

button.addEventListener('click', () => {
  count += 1;
  output.textContent = String(count);
});`,
          hint: 'Keep count outside the listener. Inside the listener, add one and set the paragraph text.',
          tests: [
            {
              label: 'The script runs without errors.',
              run: ({ error }) => !error
            },
            {
              label: 'The count starts at 0.',
              run: ({ doc }) => textOf(doc, '#count') === '0'
            },
            {
              label: 'The source listens for a click.',
              run: ({ raw }) => raw.includes('addEventListener') && raw.includes('click')
            },
            {
              label: 'One click sets the count to 1.',
              run: ({ doc }) => {
                doc.querySelector('#add').click();
                return textOf(doc, '#count') === '1';
              }
            },
            {
              label: 'The counter increases by one on each of four clicks.',
              run: ({ doc }) => {
                const button = doc.querySelector('#add');
                if (!button) return false;
                return [1, 2, 3, 4].every((count) => {
                  button.click();
                  return textOf(doc, '#count') === String(count);
                });
              }
            }
          ]
        }
      },
      {
        id: 'js-08',
        title: 'Milestone: a field notes counter',
        minutes: 12,
        xp: 40,
        language: 'js',
        preview: counterPreview,
        objective: 'Build a counter that adds notes and resets the list.',
        theory: [
          {
            type: 'p',
            text: 'This is the event and state milestone, not the end of the JavaScript course. A counter tracks how many notes exist. The Add note button writes the count and appends an item. The Reset button clears both.'
          },
          {
            type: 'code',
            lang: 'js',
            code: `let count = 0;

addButton.addEventListener('click', () => {
  count += 1;
  const item = document.createElement('li');
  item.textContent = \`Note \${count}\`;
  list.append(item);
});

resetButton.addEventListener('click', () => {
  count = 0;
  list.replaceChildren();
});`
          },
          {
            type: 'p',
            text: 'Use the count to decide between note and notes. A ternary is a compact if/else that produces a value: `count === 1 ? \'note\' : \'notes\'`. Read it as condition, then the true value, then the false value. An if/else that assigns a variable works just as well.'
          },
          {
            type: 'p',
            text: 'replaceChildren removes every child in one step, which is cleaner than removing items one at a time. Work in stages: start state, add listener, reset listener, then the after-reset case. Check each stage with Check instead of guessing from the snapshot.'
          },
          {
            type: 'note',
            text: 'Keep the state and the page in sync in the same handler. If one changes without the other, the next click will show the mismatch. The preview is a snapshot, so use Check to exercise the buttons.'
          }
        ],
        quiz: {
          question: 'After Add, Add, Reset, Add, what should the page show?',
          options: [
            '"3 notes" and three list items.',
            '"0 notes" and no list items.',
            '"1 note" and one list item.'
          ],
          answer: 2,
          explanation: 'Reset returns the state to zero and clears the list, so the next Add starts again at one note.'
        },
        challenge: {
          prompt:
            'Build the field notes counter. Add note increases the count and appends a note. Reset clears the count and the list.',
          requirements: [
            'Start with count at 0 and show "0 notes".',
            'On Add note, increase count and show "1 note" or "2 notes".',
            'Append an li that says "Note 1", "Note 2", and so on.',
            'On Reset, show "0 notes" and remove every list item.',
            'Use one click listener for each button.'
          ],
          starter: `// Put the counter together.\n\n`,
          solution: `let count = 0;
const countOutput = document.querySelector('#count');
const list = document.querySelector('#notes');
const addButton = document.querySelector('#add');
const resetButton = document.querySelector('#reset');

addButton.addEventListener('click', () => {
  count += 1;
  countOutput.textContent = \`\${count} \${count === 1 ? 'note' : 'notes'}\`;

  const item = document.createElement('li');
  item.textContent = \`Note \${count}\`;
  list.append(item);
});

resetButton.addEventListener('click', () => {
  count = 0;
  countOutput.textContent = '0 notes';
  list.replaceChildren();
});`,
          hint: 'Write the add listener first, then the reset listener. Use a ternary for the singular and plural label.',
          tests: [
            {
              label: 'The script runs without errors.',
              run: ({ error }) => !error
            },
            {
              label: 'The page starts at "0 notes" with an empty list.',
              run: ({ doc }) => textOf(doc, '#count') === '0 notes' && doc.querySelectorAll('#notes li').length === 0
            },
            {
              label: 'One add shows "1 note" and one item.',
              run: ({ doc }) => {
                doc.querySelector('#add').click();
                return textOf(doc, '#count') === '1 note' &&
                  textsOf(doc, '#notes li').join('|') === 'Note 1';
              }
            },
            {
              label: 'Two adds show "2 notes" and two items.',
              run: ({ doc }) => {
                doc.querySelector('#add').click();
                doc.querySelector('#add').click();
                return textOf(doc, '#count') === '2 notes' &&
                  textsOf(doc, '#notes li').join('|') === 'Note 1|Note 2';
              }
            },
            {
              label: 'Reset clears the count and the list.',
              run: ({ doc }) => {
                doc.querySelector('#add').click();
                doc.querySelector('#add').click();
                doc.querySelector('#reset').click();
                return textOf(doc, '#count') === '0 notes' &&
                  doc.querySelectorAll('#notes li').length === 0;
              }
            },
            {
              label: 'Adding after reset starts again at one note.',
              run: ({ doc }) => {
                const add = doc.querySelector('#add');
                add.click();
                add.click();
                doc.querySelector('#reset').click();
                add.click();
                return textOf(doc, '#count') === '1 note' &&
                  textsOf(doc, '#notes li').join('|') === 'Note 1';
              }
            },
            {
              label: 'Both buttons have a click listener.',
              run: ({ raw }) => (raw.match(/addEventListener/g) || []).length >= 2
            }
          ]
        }
      }
    ]
  }
];

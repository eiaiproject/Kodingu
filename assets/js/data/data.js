import { textOf, textsOf, validViewport } from './data-helpers.js';
import { htmlModulesContent } from './data-html-content.js';
import { htmlModulesMetaMedia } from './data-html-meta-media.js';
import { htmlModulesFormsEmbeds } from './data-html-forms-embeds.js';
import { cssFoundations } from './data-css.js';
import { cssLayout } from './data-css-layout.js';
import { cssModern } from './data-css-modern.js';
import { cssComponents } from './data-css-components.js';
import { jsModules } from './data-js.js';
import { jsData } from './data-js-data.js';
import { jsModern } from './data-js-modern.js';
import { jsPractice } from './data-js-practice.js';

const page = (title, body) => `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <title>${title}</title>
  </head>
  <body>
${body}
  </body>
</html>`;

export const courses = [
  {
    id: 'html',
    title: 'HTML',
    subtitle: 'The structure of the web',
    description:
      'Learn how a page is built. You will write real markup, check it in the browser, and finish with a page you can open anywhere.',
    status: 'open',
    level: 'Beginner',
    modules: [
      {
        id: 'html-m1',
        title: 'The shape of a page',
        description:
          'Five short lessons on the parts of an HTML document, headings, paragraphs, links, and lists.',
        review: {
          prompt: 'Without scrolling back: which element holds the visible page, what does the lang attribute describe, and when do you use ol instead of ul?',
          answer: 'body holds the visible page. lang names the language of the text. ol is for a sequence whose order changes the meaning.'
        },
        lessons: [
          {
            id: 'html-01',
            title: 'A page is a tree',
            minutes: 8,
            xp: 25,
            objective: 'Write a complete HTML document with a language, an encoding, viewport metadata, a title, and a heading.',
            theory: [
              {
                type: 'p',
                text: 'HTML describes a page as a tree of elements. A tag is the text between angle brackets, like <p>. Most elements have an opening tag and a closing tag, and the element is everything between them, including its content. A void element has no closing tag; img and meta are two you will meet soon.'
              },
              {
                type: 'p',
                text: 'An attribute adds information to a tag. In <p class="note">, class is the attribute name and note is its value. Attributes always live in the opening tag.'
              },
              {
                type: 'p',
                text: 'The browser reads the markup and builds the tree. The document starts with html, which holds head and body. DOCTYPE html puts the browser in standards mode, so it follows the modern rules instead of its legacy quirks.'
              },
              {
                type: 'diagram',
                name: 'tree',
                caption: 'The document tree for the example',
                text: 'html contains head and body. head contains title. body contains h1. Each nested element is a child of the element that contains it.'
              },
              {
                type: 'code',
                lang: 'html',
                code: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Reading plan</title>
  </head>
  <body>
    <h1>Notes for the week</h1>
  </body>
</html>`
              },
              {
                type: 'p',
                text: 'Nested elements are children of the element that contains them. In the example, head and body are children of html, and h1 is a child of body. The head holds information about the page, like its title and character set. The viewport tag tells mobile browsers to use the device width as the page width and start at normal zoom. The body holds what people see.'
              },
              {
                type: 'note',
                text: 'Indentation is for humans. The browser collapses extra spaces in most text, but not inside pre. If a tag does not close where you intended, the browser repairs the tree silently, so tidy nesting is still your job.'
              }
            ],
            quiz: {
              question: 'Which element holds the content people see?',
              options: ['<head>', '<title>', '<body>'],
              answer: 2,
              explanation: 'Body holds the visible page. Head holds information about it, and title sets the tab text.'
            },
            challenge: {
              prompt:
                'Complete the document. Set the language to English, add the viewport tag, give the page the title "My first page", and put an h1 in the body that says "Hello, Kodingu".',
              requirements: [
                'Start with <!DOCTYPE html>.',
                'Set lang="en" on the html element.',
                'Keep the meta charset="UTF-8" tag.',
                'Add a viewport meta tag with width=device-width and initial-scale=1.',
                'Set the title to "My first page".',
                'Put an h1 in the body with the text "Hello, Kodingu".'
              ],
              starter: `<!DOCTYPE html>
<html lang="">
  <head>
    <meta charset="UTF-8">
    <title></title>
  </head>
  <body>

  </body>
</html>`,
              solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>My first page</title>
  </head>
  <body>
    <h1>Hello, Kodingu</h1>
  </body>
</html>`,
              hint: 'Start with the outer frame: html takes lang="en". Both meta tags belong in head, before the title. The h1 is the only element in body.',
              tests: [
                {
                  label: 'The document starts with <!DOCTYPE html>.',
                  run: ({ raw }) => /^\s*<!doctype html>/i.test(raw)
                },
                {
                  label: 'There is an html element.',
                  run: ({ doc }) => doc.documentElement?.tagName === 'HTML'
                },
                {
                  label: 'The title is "My first page".',
                  run: ({ doc }) => textOf(doc, 'head > title') === 'My first page'
                },
                {
                  label: 'The head declares UTF-8.',
                  run: ({ doc }) => doc.querySelectorAll('meta[charset]').length === 1 &&
                    doc.head.querySelector('meta[charset]')?.getAttribute('charset').toUpperCase() === 'UTF-8'
                },
                {
                  label: 'The document declares English.',
                  run: ({ doc }) => doc.documentElement?.getAttribute('lang') === 'en'
                },
                {
                  label: 'The page declares a viewport width.',
                  run: ({ doc }) =>
                    validViewport(doc)
                },
                {
                  label: 'The body contains an h1 that says "Hello, Kodingu".',
                  run: ({ doc }) => textOf(doc, 'body h1') === 'Hello, Kodingu'
                }
              ]
            }
          },
          {
            id: 'html-02',
            title: 'Headings carry rank',
            minutes: 7,
            xp: 25,
            objective: 'Repair a heading outline with one h1, two h2 elements, and one h3.',
            theory: [
              {
                type: 'p',
                text: 'Headings are labels for the content below them. HTML gives you six ranks, from h1 to h6. The rank describes importance and nesting, not font size. A browser makes h1 large by default, but a CSS rule can change that without changing the rank.'
              },
              {
                type: 'code',
                lang: 'html',
                code: `<h1>Kodingu field notes</h1>
<h2>HTML</h2>
<p>Structure comes first.</p>
<h2>CSS</h2>
<h3>Nesting</h3>
<p>A list belongs inside its item.</p>`
              },
              {
                type: 'p',
                text: 'A page usually has one h1. It names the page. Sections inside the page use h2, and subsections use h3. Skipping a rank to make a heading look smaller makes the outline harder to follow. One h1 is a convention for a clear outline, not a validity rule: HTML allows more than one.'
              },
              {
                type: 'note',
                text: 'Heading ranks are not a font-size menu. Choose the rank by what the content is, then use CSS if you want a different size.'
              }
            ],
            quiz: {
              question: 'A page has an h1, then an h3, then an h2. What is the problem?',
              options: [
                'The h3 skips a level, so the outline no longer shows what belongs to the h1.',
                'The page is invalid because every heading must use a different rank.',
                'The h2 is wrong because all sections belong at the same rank.'
              ],
              answer: 0,
              explanation: 'An h3 under an h1 skips the h2 level. The heading still renders, but the outline stops showing the structure.'
            },
            challenge: {
              prompt:
                'Build an article outline for "Kodingu field notes": an h1, two h2 sections called "HTML" and "CSS", and an h3 called "Nesting" inside the CSS section.',
              requirements: [
                'Use exactly one h1 with the text "Kodingu field notes".',
                'Use exactly two h2 elements with the texts "HTML" and "CSS", in that order.',
                'Use one h3 with the text "Nesting" after the CSS h2.',
                'Do not use h4, h5, or h6.'
              ],
              starter: page('Kodingu field notes', ''),
              solution: page(
                'Kodingu field notes',
                `    <h1>Kodingu field notes</h1>
    <h2>HTML</h2>
    <p>Structure comes first.</p>
    <h2>CSS</h2>
    <h3>Nesting</h3>
    <p>A list belongs inside its item.</p>`
              ),
              hint: 'The h3 belongs under the CSS h2, not beside it. Rank follows nesting, so do not jump from h1 straight to h3.',
              tests: [
                {
                  label: 'There is exactly one h1.',
                  run: ({ doc }) => doc.querySelectorAll('h1').length === 1
                },
                {
                  label: 'The h1 says "Kodingu field notes".',
                  run: ({ doc }) => textOf(doc, 'h1') === 'Kodingu field notes'
                },
                {
                  label: 'There are exactly two h2 elements.',
                  run: ({ doc }) => doc.querySelectorAll('h2').length === 2
                },
                {
                  label: 'The h2 texts are "HTML" and "CSS", in that order.',
                  run: ({ doc }) => {
                    const headings = textsOf(doc, 'h2');
                    return headings.length === 2 && headings[0] === 'HTML' && headings[1] === 'CSS';
                  }
                },
                {
                  label: 'The h1 comes before the first h2.',
                  run: ({ doc }) => {
                    const order = Array.from(doc.querySelectorAll('h1, h2')).map((node) => node.tagName);
                    return order[0] === 'H1' && order.filter((tag) => tag === 'H1').length === 1;
                  }
                },
                {
                  label: 'The h3 is "Nesting" and appears after the CSS h2.',
                  run: ({ doc }) => {
                    const headings = Array.from(doc.querySelectorAll('h1, h2, h3'));
                    const nest = headings.find((node) => node.tagName === 'H3');
                    const css = headings.find((node) => node.textContent.trim() === 'CSS');
                    if (!nest || !css || doc.querySelectorAll('h3').length !== 1) return false;
                    return nest.textContent.trim() === 'Nesting' &&
                      Boolean(css.compareDocumentPosition(nest) & Node.DOCUMENT_POSITION_FOLLOWING);
                  }
                },
                {
                  label: 'No heading skips below rank 3.',
                  run: ({ doc }) => doc.querySelectorAll('h4, h5, h6').length === 0
                }
              ]
            }
          },
          {
            id: 'html-03',
            title: 'Paragraphs and emphasis',
            minutes: 7,
            xp: 25,
            objective: 'Mark up a paragraph and use strong and em for meaning.',
            theory: [
              {
                type: 'p',
                text: 'A paragraph is a block of running text. The p element keeps it separate from the blocks around it.'
              },
              {
                type: 'code',
                lang: 'html',
                code: `<p>HTML gives a page <strong>structure</strong>. CSS gives it <em>style</em>.</p>`
              },
              {
                type: 'p',
                text: 'The strong element marks text as important. The em element marks stress or emphasis. Both change meaning. Use them when the meaning changes, not when you only want bold or italic text. Breadth and stress are different: strong raises importance, em changes how the sentence is read aloud.'
              },
              {
                type: 'p',
                text: 'A safety note shows the difference. In "Do not open the case before the seal is broken", strong marks the instruction that must not be missed, and em marks the condition that changes the order of the steps.'
              },
              {
                type: 'note',
                text: 'If a word is bold only because it looks good, use CSS later. Keep strong for importance.'
              }
            ],
            quiz: {
              question: 'Why is <strong> the right element for the word "wrong" in "The answer is <strong>wrong</strong>"?',
              options: [
                'Because strong makes text bold by default.',
                'Because the word carries importance in the sentence, not just a different look.',
                'Because every paragraph needs one strong element.'
              ],
              answer: 1,
              explanation: 'Strong marks importance. Bold is only its default appearance, and CSS can change that without changing the meaning.'
            },
            challenge: {
              prompt:
                'Write a safety note: "Do not open the case before the seal is broken." Make "Do not" strong and "before" emphasized.',
              requirements: [
                'Use one p element with the sentence "Do not open the case before the seal is broken."',
                'The words "Do not" are inside strong.',
                'The word "before" is inside em.',
                'Read the sentence aloud: importance and stress should both make sense.'
              ],
              starter: page('Emphasis', ''),
              solution: page(
                'Emphasis',
                '    <p><strong>Do not</strong> open the case <em>before</em> the seal is broken.</p>'
              ),
              hint: 'Both elements go inside the paragraph, around the words they mark. Strong covers two words here, so the opening and closing tags wrap them together.',
              tests: [
                {
                  label: 'There is a paragraph.',
                  run: ({ doc }) => doc.querySelectorAll('p').length >= 1
                },
                {
                  label: '"Do not" is inside strong.',
                  run: ({ doc }) => textOf(doc, 'p strong') === 'Do not'
                },
                {
                  label: '"before" is inside em.',
                  run: ({ doc }) => textOf(doc, 'p em') === 'before'
                },
                {
                  label: 'The paragraph keeps the full sentence.',
                  run: ({ doc }) =>
                    textOf(doc, 'p') === 'Do not open the case before the seal is broken.'
                }
              ]
            }
          },
          {
            id: 'html-04',
            title: 'Links connect pages',
            minutes: 8,
            xp: 25,
            objective: 'Create an external link and a same-page link.',
            theory: [
              {
                type: 'p',
                text: 'A link is an a element with an href attribute. The href is the destination. The text between the tags is what people click.'
              },
              {
                type: 'code',
                lang: 'html',
                code: `<a href="https://example.com">Read the example page</a>
<a href="#details">Skip to details</a>

<h2 id="details">Details</h2>`
              },
              {
                type: 'p',
                text: 'An absolute URL starts with a scheme, like https://. A relative URL points somewhere in the same site, and the path resolves from the folder of the current page. From /guides/start.html, notes.html means /guides/notes.html, notes/field-notes.html means /guides/notes/field-notes.html, and ../index.html goes up one folder to /index.html.'
              },
              {
                type: 'p',
                text: 'A hash link points to an element with a matching id on the same page. A mailto link opens the mail app instead of a page. The three forms are easy to confuse, so read the destination before you click.'
              },
              {
                type: 'note',
                text: 'Write link text that names the destination. "Read the example page" is clearer than "Click here". The preview is sandboxed, so the href is checked but the frame does not navigate.'
              }
            ],
            quiz: {
              question: 'A page at /guides/start.html links to href="../notes/field-notes.html". Where does it point?',
              options: [
                '/guides/notes/field-notes.html',
                'A page on another website',
                '/notes/field-notes.html'
              ],
              answer: 2,
              explanation: 'The two dots go up one folder, from /guides to the site root. The path then enters notes and finds field-notes.html there.'
            },
            challenge: {
              prompt:
                'Add three links: an external link to https://example.com with the text "Read the example page", a link into the notes folder at notes/field-notes.html with the text "Field notes", and a jump link to #details with the text "Skip to details". Add an element with id="details".',
              requirements: [
                'The external link points to https://example.com with the text "Read the example page".',
                'The relative link points to notes/field-notes.html with the text "Field notes".',
                'The jump link points to #details with the text "Skip to details".',
                'Exactly one element has id="details".',
                'Each link text names its destination.'
              ],
              starter: page('Links', ''),
              solution: page(
                'Links',
                `    <p><a href="https://example.com">Read the example page</a></p>
    <p><a href="notes/field-notes.html">Field notes</a></p>
    <p><a href="#details">Skip to details</a></p>

    <h2 id="details">Details</h2>`
              ),
              hint: 'The href holds the destination. The relative path starts from this page, so notes/field-notes.html does not begin with a slash. The id marks the place the hash link jumps to.',
              tests: [
                {
                  label: 'The external link points to https://example.com.',
                  run: ({ doc }) => Boolean(doc.querySelector('a[href="https://example.com"]'))
                },
                {
                  label: 'The external link says "Read the example page".',
                  run: ({ doc }) => textOf(doc, 'a[href="https://example.com"]') === 'Read the example page'
                },
                {
                  label: 'The same-page link points to #details.',
                  run: ({ doc }) => Boolean(doc.querySelector('a[href="#details"]'))
                },
                {
                  label: 'The same-page link says "Skip to details".',
                  run: ({ doc }) => textOf(doc, 'a[href="#details"]') === 'Skip to details'
                },
                {
                  label: 'The relative link points into the notes folder.',
                  run: ({ doc }) => textOf(doc, 'a[href="notes/field-notes.html"]') === 'Field notes'
                },
                {
                  label: 'The link text does not say "Click here".',
                  run: ({ doc }) =>
                    !Array.from(doc.querySelectorAll('a')).some((link) =>
                      /click here/i.test(link.textContent)
                    )
                },
                {
                  label: 'Exactly one element has id="details".',
                  run: ({ doc }) => doc.querySelectorAll('#details').length === 1
                }
              ]
            }
          },
          {
            id: 'html-05',
            title: 'Lists, ordered and not',
            minutes: 7,
            xp: 25,
            objective: 'Build an unordered list and an ordered list.',
            theory: [
              {
                type: 'p',
                text: 'A list groups related items. The ul element makes an unordered list, where order does not change the meaning. The ol element makes an ordered list, where it does.'
              },
              {
                type: 'code',
                lang: 'html',
                code: `<ul>
  <li>Structure</li>
  <li>Style</li>
  <li>Behavior</li>
</ul>

<ol>
  <li>Write</li>
  <li>Run</li>
  <li>Check</li>
</ol>`
              },
              {
                type: 'p',
                text: 'Each item goes inside an li element. The li elements are direct children of the list. A nested list goes inside the li it belongs to, not beside the list. Do not use lists to position blocks on a page. That is a layout job for CSS.'
              },
              {
                type: 'p',
                text: 'A nested list is a child of an item. In a recipe, the ingredients for the sauce belong inside the sauce step, so the indentation in the source matches the structure a reader hears.'
              },
              {
                type: 'note',
                text: 'Ask whether the order changes the meaning. If it does, use ol. If it does not, use ul.'
              }
            ],
            quiz: {
              question: 'A recipe lists flour, salt, and water, then says whisk, bake, and cool. Which markup fits the meaning?',
              options: [
                'A ul for the ingredients and an ol for the steps.',
                'A ul for both, because both are lists.',
                'An ol for the ingredients and a ul for the steps.'
              ],
              answer: 0,
              explanation: 'The ingredient set does not change when it is reordered, but the steps do. The list type should match that difference.'
            },
            challenge: {
              prompt:
                'Build a recipe card. List the supplies "Flour", "Salt", and "Water" without implying an order. Then list the steps "Whisk", "Bake", and "Cool" in order.',
              requirements: [
                'Use one ul with exactly three li children for the supplies.',
                'The supplies are "Flour", "Salt", and "Water".',
                'Use one ol with exactly three li children for the steps.',
                'The steps are "Whisk", "Bake", and "Cool", in that order.'
              ],
              starter: page('Recipe', ''),
              solution: page(
                'Recipe',
                `    <h1>Recipe</h1>
    <h2>Supplies</h2>
    <ul>
      <li>Flour</li>
      <li>Salt</li>
      <li>Water</li>
    </ul>
    <h2>Steps</h2>
    <ol>
      <li>Whisk</li>
      <li>Bake</li>
      <li>Cool</li>
    </ol>`
              ),
              hint: 'The li elements go inside the list element. The supplies keep their set meaning, so they use ul. The steps change if you reorder them, so they use ol.',
              tests: [
                {
                  label: 'The supplies use one unordered list with three items.',
                  run: ({ doc }) => doc.querySelectorAll('ul').length === 1 && doc.querySelectorAll('ul > li').length === 3
                },
                {
                  label: 'The supplies are "Flour", "Salt", and "Water".',
                  run: ({ doc }) => {
                    const items = textsOf(doc, 'ul > li');
                    return items.length === 3 && ['Flour', 'Salt', 'Water'].every((item) => items.includes(item));
                  }
                },
                {
                  label: 'The steps use one ordered list with three items.',
                  run: ({ doc }) => doc.querySelectorAll('ol').length === 1 && doc.querySelectorAll('ol > li').length === 3
                },
                {
                  label: 'The steps are "Whisk", "Bake", and "Cool", in order.',
                  run: ({ doc }) => {
                    const items = textsOf(doc, 'ol > li');
                    return items.length === 3 && items[0] === 'Whisk' && items[1] === 'Bake' && items[2] === 'Cool';
                  }
                }
              ]
            }
          }
        ]
      },
      ...htmlModulesContent,
      ...htmlModulesMetaMedia,
      ...htmlModulesFormsEmbeds
    ]
  },
  {
    id: 'css',
    title: 'CSS',
    subtitle: 'The style of the web',
    description:
      'Learn how to turn plain HTML into a page with color, type, spacing, layout, and the box model.',
    status: 'open',
    level: 'Beginner',
    language: 'css',
    modules: [...cssFoundations, ...cssLayout, ...cssModern, ...cssComponents]
  },
  {
    id: 'js',
    title: 'JavaScript',
    subtitle: 'The behavior of the web',
    description:
      'Learn how to store values, write functions, select elements, and make a page respond.',
    status: 'open',
    level: 'Beginner',
    modules: [...jsModules, ...jsData, ...jsModern, ...jsPractice]
  }
];

export function getCourse(courseId) {
  return courses.find((course) => course.id === courseId) || null;
}

export function getAllLessons(course) {
  if (!course) return [];
  return course.modules.flatMap((module) => module.lessons);
}

export function getLesson(courseId, lessonId) {
  const course = getCourse(courseId);
  if (!course) return null;
  for (const module of course.modules) {
    const lesson = module.lessons.find((item) => item.id === lessonId);
    if (lesson) return { course, module, lesson };
  }
  return null;
}

export function getNextLesson(course, lessonId) {
  const lessons = getAllLessons(course);
  const index = lessons.findIndex((lesson) => lesson.id === lessonId);
  return index >= 0 ? lessons[index + 1] || null : null;
}

export function getPreviousLesson(course, lessonId) {
  const lessons = getAllLessons(course);
  const index = lessons.findIndex((lesson) => lesson.id === lessonId);
  return index > 0 ? lessons[index - 1] : null;
}

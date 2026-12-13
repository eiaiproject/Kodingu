import { isSuppliedSeal, textOf, textsOf, validViewport } from './data-helpers.js';

const seal =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='100'%3E%3Crect width='160' height='100' fill='%23B23A2F'/%3E%3C/svg%3E";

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

export const htmlModulesContent = [
  {
    id: 'html-m2',
    title: 'Content with meaning',
    description:
      'Five lessons on images, quotations, code, figures, and the semantic elements that describe a page.',
    review: {
      prompt: 'Without scrolling back: where does a blockquote attribution belong, why does a decorative image use alt="", and which element marks a self-contained post?',
      answer: 'Attribution goes outside the blockquote. An empty alt tells a screen reader to skip a decorative image. article marks a self-contained piece.'
    },
    lessons: [
      {
        id: 'html-06',
        title: 'Images need alt text',
        minutes: 7,
        xp: 25,
        objective: 'Add an image with the supplied src and a useful alt description.',
        theory: [
          {
            type: 'p',
            text: 'The img element puts an image on the page. It is a void element, so it has no closing tag. Two attributes do most of the work: src points to the image file, and alt describes the image in this context.'
          },
          {
            type: 'code',
            lang: 'html',
            code: `<img
  src="${seal}"
  alt="A vermilion square">`
          },
          {
            type: 'p',
            text: 'Alt text is what a screen reader announces when the image cannot be seen. Describe what matters on this page. If the image is purely decorative, use an empty alt attribute so the screen reader can skip it. Empty alt is not the same as a missing alt: without the attribute, some browsers fall back to the file name.'
          },
          {
            type: 'note',
            text: 'Do not start alt text with "Image of". A screen reader already says that it is an image. The source above is a local data URI, so no network request is needed to load it.'
          }
        ],
        quiz: {
          question: 'A page shows a chart of field-note counts. Which alt text is most useful?',
          options: [
            'A bar chart: metadata 3, media 2, landmarks 1.',
            'Chart image.',
            'A picture on the page.'
          ],
          answer: 0,
          explanation: 'The alt should carry the information the chart adds. "Chart image" repeats the element name without saying anything.'
        },
        challenge: {
          prompt:
            'Add the supplied seal image to the page. Copy the data URI from the starter comment into src, then describe the image in this context.',
          requirements: [
            'Use exactly one img element.',
            'Set src to the supplied data URI.',
            'Set alt to "A vermilion square".',
            'Keep the img inside the body.'
          ],
          starter: page(
            'Images',
            `    <!-- Supplied image source:
    ${seal} -->
    <!-- Add the img element below. -->`
          ),
          solution: page('Images', `    <img src="${seal}" alt="A vermilion square">`),
          hint: 'The alt attribute goes inside the img tag, next to src. There is no closing img tag. Copy the whole value from the comment; do not retype it by hand.',
          tests: [
            {
              label: 'There is exactly one image, inside the body.',
              run: ({ doc }) => doc.querySelectorAll('img').length === 1 && Boolean(doc.body.querySelector('img'))
            },
            {
              label: 'The image uses the supplied vermilion seal.',
              run: ({ doc }) => {
                return isSuppliedSeal(doc.querySelector('img'));
              }
            },
            {
              label: 'The alt text is "A vermilion square".',
              run: ({ doc }) => textOf(doc, 'img') === '' && doc.querySelector('img')?.getAttribute('alt') === 'A vermilion square'
            },
            {
              label: 'The alt text is not empty.',
              run: ({ doc }) => Boolean(doc.querySelector('img')?.getAttribute('alt')?.trim())
            }
          ]
        }
      },
      {
        id: 'html-07',
        title: 'Quotes and citations',
        minutes: 7,
        xp: 25,
        objective: 'Mark up a long quotation and name its source.',
        theory: [
          {
            type: 'p',
            text: 'The blockquote element marks a long quotation. The q element marks a short quotation inside a sentence. The cite element names the work the quotation comes from.'
          },
          {
            type: 'code',
            lang: 'html',
            code: `<blockquote>
  <p>Structure comes before style.</p>
</blockquote>
<p>From <cite>Kodingu field notes</cite></p>`
          },
          {
            type: 'p',
            text: 'Attribution belongs outside the blockquote. Put the quotation in the blockquote, then name its source in a cite element in a following paragraph or footer. The cite attribute on blockquote can hold a source URL, but browsers do not show it.'
          },
          {
            type: 'note',
            text: 'Quote real words or write your own. Do not attribute words to a person who did not say them.'
          }
        ],
        quiz: {
          question: 'Where does the attribution for a blockquote belong?',
          options: [
            'Inside the blockquote, in a cite element.',
            'Outside the blockquote, after the quotation.',
            'In the page title, so every quote shares it.'
          ],
          answer: 1,
          explanation: 'The HTML standard places attribution outside the blockquote. Cite names the work, and a URL can go in the blockquote cite attribute.'
        },
        challenge: {
          prompt:
            'Write a blockquote with the sentence "Structure comes before style." and the visible source "Kodingu field notes" in a cite element outside the quotation.',
          requirements: [
            'Use one blockquote.',
            'Put the sentence in a p inside the blockquote.',
            'Put the source in a cite element outside the blockquote.',
            'Place the attribution after the quotation.'
          ],
          starter: page('Quotes', ''),
          solution: page(
            'Quotes',
            `    <blockquote>
      <p>Structure comes before style.</p>
    </blockquote>
    <p>From <cite>Kodingu field notes</cite></p>`
          ),
          hint: 'Close the blockquote after the sentence, then add a separate paragraph for the source. The cite element names the work; it does not belong inside the quotation.',
          tests: [
            {
              label: 'There is one blockquote.',
              run: ({ doc }) => doc.querySelectorAll('blockquote').length === 1
            },
            {
              label: 'The quotation text is exact.',
              run: ({ doc }) => textOf(doc, 'blockquote p') === 'Structure comes before style.'
            },
            {
              label: 'The source is in a cite element outside the blockquote.',
              run: ({ doc }) =>
                textOf(doc, 'cite') === 'Kodingu field notes' &&
                !doc.querySelector('blockquote cite')
            },
            {
              label: 'The attribution follows the quotation.',
              run: ({ doc }) => {
                const quote = doc.querySelector('blockquote');
                const source = doc.querySelector('cite');
                if (!quote || !source) return false;
                return Boolean(quote.compareDocumentPosition(source) & Node.DOCUMENT_POSITION_FOLLOWING);
              }
            },
            {
              label: 'The blockquote holds only the quotation.',
              run: ({ doc }) => textOf(doc, 'blockquote') === 'Structure comes before style.'
            }
          ]
        }
      },
      {
        id: 'html-08',
        title: 'Code and pre',
        minutes: 8,
        xp: 25,
        objective: 'Show a block of code without the browser parsing it.',
        theory: [
          {
            type: 'p',
            text: 'The code element marks a fragment of code inside a sentence. It does not keep line breaks. The pre element keeps whitespace and line breaks exactly as written.'
          },
          {
            type: 'code',
            lang: 'html',
            code: `<p>Use the <code>alt</code> attribute.</p>
<pre><code>&lt;img src="seal.svg" alt="A vermilion square"&gt;</code></pre>`
          },
          {
            type: 'p',
            text: 'To show a tag as text, escape the angle brackets. Write &lt; for < and &gt; for >. An ampersand starts an entity, so write &amp; for a literal ampersand. If you write a real tag inside pre, the browser still parses it as an element; pre preserves layout, not markup.'
          },
          {
            type: 'note',
            text: 'Use kbd for a key and samp for program output. Use code for code. Escaping &gt; is optional in text, but many authors escape both brackets for symmetry.'
          }
        ],
        quiz: {
          question: 'Which line shows a literal <h1> tag as text?',
          options: [
            '<pre><code>&lt;h1&gt;Field notes&lt;/h1&gt;</code></pre>',
            '<pre><code><h1>Field notes</h1></code></pre>',
            '<code><h1>Field notes</h1></code>'
          ],
          answer: 0,
          explanation: 'Only the first line escapes the brackets. The other two create a real heading, whether or not they sit inside pre or code.'
        },
        challenge: {
          prompt:
            'Write a pre element containing a code element with the visible text <p class="note">Field notes</p>. Escape the angle brackets.',
          requirements: [
            'Use one pre element.',
            'Put one code element inside the pre.',
            'The visible text is <p class="note">Field notes</p>.',
            'The raw source uses &lt; and &gt; for the angle brackets.'
          ],
          starter: page('Code', ''),
          solution: page(
            'Code',
            '    <pre><code>&lt;p class="note"&gt;Field notes&lt;/p&gt;</code></pre>'
          ),
          hint: 'Write &lt; for < and &gt; for >. The quotes inside the example stay as they are. Put the code element inside pre.',
          tests: [
            {
              label: 'There is one pre element.',
              run: ({ doc }) => doc.querySelectorAll('pre').length === 1
            },
            {
              label: 'The code element is inside the pre.',
              run: ({ doc }) => doc.querySelectorAll('pre code').length === 1
            },
            {
              label: 'The visible text is <p class="note">Field notes</p>.',
              run: ({ doc }) => textOf(doc, 'pre code') === '<p class="note">Field notes</p>'
            },
            {
              label: 'The angle brackets are escaped in the source.',
              run: ({ raw }) => /&lt;p class="note"&gt;/i.test(raw) && /&lt;\/p&gt;/i.test(raw)
            },
            {
              label: 'The browser did not create a real paragraph with that class.',
              run: ({ doc }) => doc.querySelector('p.note') === null
            }
          ]
        }
      },
      {
        id: 'html-09',
        title: 'Figures and captions',
        minutes: 7,
        xp: 25,
        objective: 'Group an image with a caption that belongs to it.',
        theory: [
          {
            type: 'p',
            text: 'A figure groups a piece of content with a caption. The content can be an image, a diagram, a code sample, or a quotation. The figcaption element holds the caption.'
          },
          {
            type: 'code',
            lang: 'html',
            code: `<figure>
  <img src="${seal}" alt="A vermilion square">
  <figcaption>The Kodingu seal.</figcaption>
</figure>`
          },
          {
            type: 'p',
            text: 'The figcaption must be the first or last child of the figure when it is present. It belongs to the figure, not to the whole page. One figure holds one caption.'
          },
          {
            type: 'note',
            text: 'Do not repeat the alt text in the caption. The alt describes the image; the caption adds context. The source above is the supplied local data URI.'
          }
        ],
        quiz: {
          question: 'A figure shows the seal and the caption "The Kodingu seal". The alt says "A vermilion square". Is the caption repeating the alt?',
          options: [
            'No. The alt describes the image and the caption adds context.',
            'Yes. The caption must match the alt exactly.',
            'Yes. A figure with alt text needs no caption.'
          ],
          answer: 0,
          explanation: 'Alt and caption do different jobs. Duplicating one in the other wastes the caption and can make the image sound twice to a screen reader.'
        },
        challenge: {
          prompt:
            'Create a figure with the seal image, alt "A vermilion square", and the caption "The Kodingu seal".',
          requirements: [
            'Use one figure.',
            'Put one img inside the figure with the provided src and alt.',
            'Put one figcaption inside the figure.',
            'The caption text is "The Kodingu seal".'
          ],
          starter: page('Figures', ''),
          solution: page(
            'Figures',
            `    <figure>
      <img src="${seal}" alt="A vermilion square">
      <figcaption>The Kodingu seal</figcaption>
    </figure>`
          ),
          hint: 'The figcaption goes inside the figure, after the image.',
          tests: [
            {
              label: 'There is one figure.',
              run: ({ doc }) => doc.querySelectorAll('figure').length === 1
            },
            {
              label: 'The image is inside the figure with alt text.',
              run: ({ doc }) =>
                doc.querySelectorAll('figure img').length === 1 &&
                doc.querySelector('figure > img')?.getAttribute('alt') === 'A vermilion square'
            },
            {
              label: 'The caption is inside the figure.',
              run: ({ doc }) => doc.querySelectorAll('figure > figcaption').length === 1
            },
            {
              label: 'The caption text is "The Kodingu seal".',
              run: ({ doc }) => textOf(doc, 'figure figcaption') === 'The Kodingu seal'
            },
            {
              label: 'The image uses the supplied vermilion seal.',
              run: ({ doc }) => {
                return isSuppliedSeal(doc.querySelector('figure img'));
              }
            }
          ]
        }
      },
      {
        id: 'html-10',
        title: 'Semantic sections',
        minutes: 9,
        xp: 25,
        objective: 'Describe a page with header, main, article, and footer.',
        theory: [
          {
            type: 'p',
            text: 'HTML has elements that describe the role of a block. Header introduces a page or a section. Nav holds major navigation, not every group of links. Main holds the main content. Footer closes a page or a section. Article is a self-contained piece. Section is a thematic group with a heading.'
          },
          {
            type: 'code',
            lang: 'html',
            code: `<header><h1>Field notes</h1></header>
<main>
  <article>
    <h2>A page is a tree</h2>
    <p>Structure comes first.</p>
  </article>
</main>
<footer><p>Kodingu</p></footer>`
          },
          {
            type: 'p',
            text: 'A page has one main element. Header and footer can wrap the whole page or one article. An article can stand on its own; a section usually needs a heading and belongs to a larger piece. The div element carries no meaning, so it is the last choice, not the first.'
          },
          {
            type: 'note',
            text: 'The outline matters more than the number of elements. A reader who jumps between landmarks should be able to tell where the page starts, where the content is, and where it ends.'
          }
        ],
        quiz: {
          question: 'Three independent posts share one page. Each has a title and its own content. Which element wraps each post?',
          options: ['<article>', '<section>', '<div>'],
          answer: 0,
          explanation: 'Article marks a self-contained piece that could stand alone. Section groups content inside something larger, and div adds no meaning.'
        },
        challenge: {
          prompt:
            'Build the page for a reading room: a header with an h1, a main holding one article with an h2 and a paragraph, and a footer. Name the page "Reading room".',
          requirements: [
            'Use one header with an h1 that says "Reading room".',
            'Use one main with one article inside it.',
            'Put an h2 and a p inside the article.',
            'Use one footer with the text "Kodingu".',
            'Do not wrap the page in a div when a semantic element fits.'
          ],
          starter: page('Reading room', ''),
          solution: page(
            'Reading room',
            `    <header>
      <h1>Reading room</h1>
    </header>
    <main>
      <article>
        <h2>A quiet page</h2>
        <p>Read the notes before the index.</p>
      </article>
    </main>
    <footer>
      <p>Kodingu</p>
    </footer>`
          ),
          hint: 'The article goes inside main. The header and footer are siblings of main, not children of it.',
          tests: [
            {
              label: 'The header contains the h1 "Reading room".',
              run: ({ doc }) => textOf(doc, 'header h1') === 'Reading room'
            },
            {
              label: 'There is exactly one main element.',
              run: ({ doc }) => doc.querySelectorAll('main').length === 1
            },
            {
              label: 'The article is inside main.',
              run: ({ doc }) => Boolean(doc.querySelector('main article'))
            },
            {
              label: 'The article contains the h2 "A quiet page".',
              run: ({ doc }) => textOf(doc, 'main article h2') === 'A quiet page'
            },
            {
              label: 'The article contains a paragraph.',
              run: ({ doc }) => Boolean(doc.querySelector('main article p'))
            },
            {
              label: 'The footer says "Kodingu".',
              run: ({ doc }) => textOf(doc, 'footer') === 'Kodingu'
            },
            {
              label: 'The page does not wrap its regions in a div.',
              run: ({ doc }) => doc.querySelectorAll('body > div').length === 0
            }
          ]
        }
      }
    ]
  },
  {
    id: 'html-m3',
    title: 'Forms and tables',
    description:
      'Five lessons on labelled inputs, choices, buttons, and tables that hold real data.',
    review: {
      prompt: 'Without scrolling back: which attributes connect a label to an input, which attribute supplies the submitted key, and which element names a table?',
      answer: 'The label for attribute matches the input id. The name attribute is the submitted key. caption names the table.'
    },
    lessons: [
      {
        id: 'html-11',
        title: 'A form needs labels',
        minutes: 8,
        xp: 25,
        objective: 'Connect a label to a text input with matching for and id attributes.',
        theory: [
          {
            type: 'p',
            text: 'A form groups the controls that collect information. Each control needs a label. The label element connects to a control when its for attribute matches the control id.'
          },
          {
            type: 'code',
            lang: 'html',
            code: `<form>
  <label for="name">Name</label>
  <input id="name" name="name" type="text">
</form>`
          },
          {
            type: 'p',
            text: 'The name attribute is the key sent with the form. The id is the page address for the control. A placeholder is a hint inside the field, not a label: it disappears once someone types, and a screen reader may not treat it as the field name.'
          },
          {
            type: 'p',
            text: 'The for and id pair works for labelable controls such as input, select, textarea, and button. They often match, but they do different jobs, and neither replaces name.'
          },
          {
            type: 'note',
            text: 'Clicking a connected label focuses the input. That helps everyone, not only people who use a screen reader.'
          }
        ],
        quiz: {
          question: 'A field has placeholder="Email" and no label. What is the accessibility problem?',
          options: [
            'The field has no persistent visible label, and the placeholder disappears once someone types.',
            'The placeholder is too short to be a field name.',
            'There is no problem; a placeholder is a label.'
          ],
          answer: 0,
          explanation: 'A placeholder is a hint, not a replacement for a persistent label. It may be used as a fallback accessible name, but it disappears visually while typing. An associated label identifies the field reliably.'
        },
        challenge: {
          prompt:
            'Build a form with a label that says "Name" and a text input with id and name set to "name".',
          requirements: [
            'Use one form element.',
            'Use a label with for="name" and the text "Name".',
            'Use an input with id="name" and name="name".',
            'Set the input type to text.',
            'Do not use a placeholder instead of the label.'
          ],
          starter: page('Forms', ''),
          solution: page(
            'Forms',
            `    <form>
      <label for="name">Name</label>
      <input id="name" name="name" type="text">
    </form>`
          ),
          hint: 'The for attribute on the label and the id on the input must match. The name attribute is separate.',
          tests: [
            {
              label: 'There is one form.',
              run: ({ doc }) => doc.querySelectorAll('form').length === 1
            },
            {
              label: 'The label points to name.',
              run: ({ doc }) => doc.querySelector('label[for="name"]') !== null
            },
            {
              label: 'The label says "Name".',
              run: ({ doc }) => textOf(doc, 'label[for="name"]') === 'Name'
            },
            {
              label: 'The input has id="name".',
              run: ({ doc }) => doc.querySelector('input#name') !== null
            },
            {
              label: 'The input has name="name".',
              run: ({ doc }) => doc.querySelector('input#name')?.name === 'name'
            },
            {
              label: 'The input type is text.',
              run: ({ doc }) => doc.querySelector('input#name')?.getAttribute('type') === 'text'
            },
            {
              label: 'The label controls the input.',
              run: ({ doc }) => {
                const label = doc.querySelector('label[for="name"]');
                const input = doc.querySelector('input#name');
                return Boolean(label && input && label.control === input && input.form === doc.querySelector('form') &&
                  doc.querySelectorAll('#name').length === 1);
              }
            }
          ]
        }
      },
      {
        id: 'html-12',
        title: 'Inputs that fit the answer',
        minutes: 7,
        xp: 25,
        objective: 'Use an email input with required and autocomplete attributes.',
        theory: [
          {
            type: 'p',
            text: 'The input type tells the browser what kind of answer to expect. Type email asks for an address and checks its shape before the form is sent. Type text accepts anything.'
          },
          {
            type: 'code',
            lang: 'html',
            code: `<label for="email">Email</label>
<input id="email" name="email" type="email" autocomplete="email" required>`
          },
          {
            type: 'p',
            text: 'The required attribute stops an empty submission. Autocomplete helps a browser fill the field with the right saved value. Submitting a form with an omitted or empty action uses the current document URL. The default method is GET, which puts named values in the URL query.'
          },
          {
            type: 'p',
            text: 'The browser ordinarily checks constraints on submission. An empty required field fails, and an address with the wrong shape fails too. The Kodingu preview restricts submission. To try normal submission, save the complete form from this exercise as email.html and open it directly from your computer. Submit it empty, then enter ada@example.com and submit again. The valid submission adds ?email=ada%40example.com to the local file URL. Use only the fake address.'
          },
          {
            type: 'note',
            text: 'The browser check is a convenience, not a guarantee. A real form still checks every value on the server.'
          }
        ],
        quiz: {
          question: 'Which input best asks for an email address and rejects an empty answer?',
          options: [
            '<input type="text" placeholder="Email">',
            '<input type="email" autocomplete="email">',
            '<input type="email" required>'
          ],
          answer: 2,
          explanation: 'Type email checks the shape and required rejects an empty value. Autocomplete helps filling but requires nothing.'
        },
        challenge: {
          prompt:
            'Build a subscribe form with a labelled email field, a required value, email autocomplete, and a submit button. Check verifies the markup and input validity. Use the standalone file to observe normal submission.',
          requirements: [
            'Use one form.',
            'Use a label with for="email" and the text "Email".',
            'Use an input with id="email" and name="email".',
            'Set type to email, add required, and set autocomplete to email.',
            'Add a button with type="submit".'
          ],
          starter: page('Email', ''),
          solution: page(
            'Email',
            `    <form>
      <label for="email">Email</label>
      <input id="email" name="email" type="email" autocomplete="email" required>
      <button type="submit">Subscribe</button>
    </form>`
          ),
          hint: 'Required and autocomplete are attributes on the input, like id and name. The submit button is a child of the form, after the input.',
          tests: [
            {
              label: 'There is one form.',
              run: ({ doc }) => doc.querySelectorAll('form').length === 1
            },
            {
              label: 'The label points to email and says "Email".',
              run: ({ doc }) => {
                const input = doc.querySelector('input#email');
                const label = doc.querySelector('label[for="email"]');
                return Boolean(input && label?.control === input && input.form === doc.querySelector('form') &&
                  doc.querySelectorAll('#email').length === 1 && textOf(doc, 'label[for="email"]') === 'Email');
              }
            },
            {
              label: 'The input has id="email" and name="email".',
              run: ({ doc }) =>
                doc.querySelector('input#email')?.getAttribute('name') === 'email'
            },
            {
              label: 'The input type is email.',
              run: ({ doc }) => doc.querySelector('input#email')?.getAttribute('type') === 'email'
            },
            {
              label: 'The input is required.',
              run: ({ doc }) => doc.querySelector('input#email')?.required === true
            },
            {
              label: 'Autocomplete is set to email.',
              run: ({ doc }) =>
                doc.querySelector('input#email')?.getAttribute('autocomplete') === 'email'
            },
            {
              label: 'The form has a submit button.',
              run: ({ doc }) => Boolean(doc.querySelector('form button[type="submit"]'))
            },
            {
              label: 'An empty or malformed email address is invalid.',
              run: ({ doc }) => {
                const input = doc.querySelector('input#email');
                if (!input) return false;
                const original = input.value;
                input.value = '';
                const empty = input.validity.valueMissing;
                input.value = 'invalid';
                const malformed = input.validity.typeMismatch;
                input.value = original;
                return empty && malformed;
              }
            },
            {
              label: 'A filled email address makes the form valid.',
              run: ({ doc }) => {
                const input = doc.querySelector('input#email');
                if (!input?.form) return false;
                const original = input.value;
                input.value = 'ada@example.com';
                const valid = input.form.checkValidity();
                input.value = original;
                return valid;
              }
            }
          ]
        }
      },
      {
        id: 'html-13',
        title: 'Buttons and choices',
        minutes: 8,
        xp: 25,
        objective: 'Add a select with options and a submit button to a form.',
        theory: [
          {
            type: 'p',
            text: 'The select element holds a menu of options. Each option has a value sent with the form and visible text. The two can differ, which lets the label stay short while the value stays stable.'
          },
          {
            type: 'code',
            lang: 'html',
            code: `<form>
  <label for="topic">Topic</label>
  <select id="topic" name="topic">
    <option value="html">HTML</option>
    <option value="css">CSS</option>
  </select>
  <button type="submit">Send</button>
</form>`
          },
          {
            type: 'p',
            text: 'A button inside a form acts as a submit button by default, but you should write type="submit" anyway. It makes the intent clear and avoids surprises if the markup changes. A button with type="button" has no form behavior at all, so a click listener is the only action it performs.'
          },
          {
            type: 'p',
            text: 'A reset button clears the fields back to their defaults. That is rarely what someone wants after typing, so prefer submit and leave reset out unless the form is short and disposable.'
          },
          {
            type: 'note',
            text: 'Give each option a value. Without one, the browser sends the visible text, which may change when you edit the copy.'
          }
        ],
        quiz: {
          question: 'A form has a button with type="button" and a click listener that saves a draft. What happens on click?',
          options: [
            'The form submits and the page reloads.',
            'The listener runs and the form does not submit.',
            'Nothing happens until the form is submitted.'
          ],
          answer: 1,
          explanation: 'Type button removes the submit behavior, so the listener is the only action. Type submit would submit the form as well.'
        },
        challenge: {
          prompt:
            'Build a form with a labelled topic menu and a submit button. The menu should offer HTML and CSS. Before checking, predict the visible label and the submitted value when a reader selects CSS. For extra practice in a separate copy, change the visible label to Stylesheets and keep its submitted value css.',
          requirements: [
            'Use one form.',
            'Use a label with for="topic" and the text "Topic".',
            'Use a select with id="topic" and name="topic".',
            'Add two options with values html and css and the text HTML and CSS.',
            'Add a button with type="submit" and the text "Send".'
          ],
          starter: page('Choices', ''),
          solution: page(
            'Choices',
            `    <form>
      <label for="topic">Topic</label>
      <select id="topic" name="topic">
        <option value="html">HTML</option>
        <option value="css">CSS</option>
      </select>
      <button type="submit">Send</button>
    </form>`
          ),
          hint: 'Options go inside the select. The label points to the select id, not to an option.',
          tests: [
            {
              label: 'There is one form.',
              run: ({ doc }) => doc.querySelectorAll('form').length === 1
            },
            {
              label: 'The label points to topic and says "Topic".',
              run: ({ doc }) => {
                const select = doc.querySelector('select#topic');
                const label = doc.querySelector('label[for="topic"]');
                return Boolean(select && label?.control === select && select.form === doc.querySelector('form') &&
                  doc.querySelectorAll('#topic').length === 1 && textOf(doc, 'label[for="topic"]') === 'Topic');
              }
            },
            {
              label: 'The select has id and name set to topic.',
              run: ({ doc }) =>
                doc.querySelector('select#topic')?.getAttribute('name') === 'topic'
            },
            {
              label: 'There are two options.',
              run: ({ doc }) => doc.querySelectorAll('select#topic option').length === 2
            },
            {
              label: 'The option values are html and css.',
              run: ({ doc }) => {
                const values = Array.from(doc.querySelectorAll('select#topic option')).map((option) =>
                  option.getAttribute('value')
                );
                return values.length === 2 && values[0] === 'html' && values[1] === 'css';
              }
            },
            {
              label: 'The option labels are HTML and CSS.',
              run: ({ doc }) => {
                const labels = textsOf(doc, 'select#topic option');
                return labels.length === 2 && labels[0] === 'HTML' && labels[1] === 'CSS';
              }
            },
            {
              label: 'The button is a submit button that says "Send".',
              run: ({ doc }) =>
                [...doc.querySelectorAll('button[type="submit"]')].some((button) =>
                  button.form === doc.querySelector('form') && button.textContent.trim() === 'Send'
                )
            }
          ]
        }
      },
      {
        id: 'html-14',
        title: 'Tables hold data',
        minutes: 9,
        xp: 25,
        objective: 'Build a table with a caption, column headers, and one data row.',
        theory: [
          {
            type: 'p',
            text: 'A table is for data that belongs in rows and columns. It is not a layout tool. The caption names the table. The thead holds the header row, and the tbody holds the data rows.'
          },
          {
            type: 'code',
            lang: 'html',
            code: `<table>
  <caption>Lesson plan</caption>
  <thead>
    <tr><th scope="col">Day</th><th scope="col">Topic</th></tr>
  </thead>
  <tbody>
    <tr><td>Monday</td><td>HTML</td></tr>
  </tbody>
</table>`
          },
          {
            type: 'p',
            text: 'Use th for header cells and td for data cells. The scope attribute tells a screen reader whether a header belongs to a column or a row. A data cell that holds a number is still a td; the header cell is the one that names the value.'
          },
          {
            type: 'note',
            text: 'The caption is part of the table. Do not replace it with a heading above the table, and do not use a table to lay out a page.'
          }
        ],
        quiz: {
          question: 'In a table of study minutes, which cell names the "Minutes" column?',
          options: [
            'A td in the first data row.',
            'A th in the header row with scope="col".',
            'A th in the first column of each row with scope="row".'
          ],
          answer: 1,
          explanation: 'A column header is a th in the header row with scope="col". A row header names the row instead, and a td holds data.'
        },
        challenge: {
          prompt:
            'Build a table titled "Study log" with two column headers, Day and Minutes, and one data row for Tuesday and 40.',
          requirements: [
            'Use one table with the caption "Study log".',
            'Put one header row in thead with th scope="col" cells Day and Minutes.',
            'Put one data row in tbody with the cells Tuesday and 40.',
            'Use td for the data cells.'
          ],
          starter: page('Tables', ''),
          solution: page(
            'Tables',
            `    <table>
      <caption>Study log</caption>
      <thead>
        <tr><th scope="col">Day</th><th scope="col">Minutes</th></tr>
      </thead>
      <tbody>
        <tr><td>Tuesday</td><td>40</td></tr>
      </tbody>
    </table>`
          ),
          hint: 'The caption goes directly inside the table. Header cells use th; data cells use td, even when the value is a number.',
          tests: [
            {
              label: 'There is one table.',
              run: ({ doc }) => doc.querySelectorAll('table').length === 1
            },
            {
              label: 'The caption says "Study log".',
              run: ({ doc }) => textOf(doc, 'table caption') === 'Study log'
            },
            {
              label: 'The header row has two column headers.',
              run: ({ doc }) =>
                doc.querySelectorAll('table > thead > tr').length === 1 &&
                doc.querySelectorAll('table > thead > tr > *').length === 2 &&
                doc.querySelectorAll('table > thead > tr > th[scope="col" i]').length === 2
            },
            {
              label: 'The headers are Day and Minutes.',
              run: ({ doc }) => {
                const headers = textsOf(doc, 'table thead th');
                return headers.length === 2 && headers[0] === 'Day' && headers[1] === 'Minutes';
              }
            },
            {
              label: 'The body has one row with two data cells.',
              run: ({ doc }) =>
                doc.querySelectorAll('table > tbody > tr').length === 1 &&
                doc.querySelectorAll('table > tbody > tr > *').length === 2 &&
                doc.querySelectorAll('table > tbody > tr > td').length === 2
            },
            {
              label: 'The row says Tuesday and 40.',
              run: ({ doc }) => {
                const cells = textsOf(doc, 'table tbody td');
                return cells.length === 2 && cells[0] === 'Tuesday' && cells[1] === '40';
              }
            }
          ]
        }
      },
      {
        id: 'html-15',
        title: 'Row headers',
        minutes: 8,
        xp: 25,
        objective: 'Use th scope="row" to name each row in a table.',
        theory: [
          {
            type: 'p',
            text: 'A table can have column headers and row headers. A row header names the row, like a time or a name. Put a th as the first cell in the row and set scope to row.'
          },
          {
            type: 'code',
            lang: 'html',
            code: `<table>
  <caption>Reading log</caption>
  <thead>
    <tr><th scope="col">Week</th><th scope="col">Pages</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">One</th><td>24</td></tr>
    <tr><th scope="row">Two</th><td>31</td></tr>
  </tbody>
</table>`
          },
          {
            type: 'p',
            text: 'Header cells are not limited to the top row. A th in the first column gives each row a name that a screen reader can announce with its data. The header is chosen by role, not by whether the label looks like a number: a time of day or a year can name a row.'
          },
          {
            type: 'note',
            text: 'Keep numeric measurements in td cells. A number that names the row, such as a year, can still be a th.'
          }
        ],
        quiz: {
          question: 'A table lists temperatures at 08:00 and 12:00. Which markup makes each time a row header?',
          options: [
            '<th scope="row">08:00</th> as the first cell in the row.',
            '<td>08:00</td> as the first cell, because it is a number.',
            '<caption>08:00</caption> inside the row.'
          ],
          answer: 0,
          explanation: 'A row header is a th with scope="row" in the first cell. A time can name a row even though it contains digits.'
        },
        challenge: {
          prompt:
            'Build a temperature log with two times. Each row needs a row header and a reading.',
          requirements: [
            'Use one table with the caption "Temperature log".',
            'Put column headers Time and Celsius in thead with scope="col".',
            'Put two rows in tbody.',
            'Start each row with th scope="row": 08:00 and 12:00.',
            'Put the readings 18 and 23 in td cells.'
          ],
          starter: page('Temperature log', ''),
          solution: page(
            'Temperature log',
            `    <table>
      <caption>Temperature log</caption>
      <thead>
        <tr><th scope="col">Time</th><th scope="col">Celsius</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row">08:00</th><td>18</td></tr>
        <tr><th scope="row">12:00</th><td>23</td></tr>
      </tbody>
    </table>`
          ),
          hint: 'The row header is the first cell in the row. It uses th and scope="row", even though the time contains digits.',
          tests: [
            {
              label: 'The caption says "Temperature log".',
              run: ({ doc }) => doc.querySelectorAll('table').length === 1 && textOf(doc, 'table > caption') === 'Temperature log'
            },
            {
              label: 'The column headers are Time and Celsius.',
              run: ({ doc }) => {
                const headers = textsOf(doc, 'table > thead > tr > th[scope="col" i]');
                return doc.querySelectorAll('table > thead > tr').length === 1 &&
                  doc.querySelectorAll('table > thead > tr > *').length === 2 && headers.length === 2 && headers[0] === 'Time' && headers[1] === 'Celsius';
              }
            },
            {
              label: 'The body has two rows.',
              run: ({ doc }) => doc.querySelectorAll('table tbody tr').length === 2
            },
            {
              label: 'Every row starts with a row header.',
              run: ({ doc }) =>
                doc.querySelectorAll('table tbody tr').length === 2 &&
                Array.from(doc.querySelectorAll('table tbody tr')).every(
                  (row) => row.cells.length === 2 && row.cells[1].tagName === 'TD' && row.firstElementChild?.tagName === 'TH' &&
                    row.firstElementChild.getAttribute('scope') === 'row'
                )
            },
            {
              label: 'The row headers are 08:00 and 12:00.',
              run: ({ doc }) => {
                const headers = textsOf(doc, 'table tbody th');
                return headers.length === 2 && headers[0] === '08:00' && headers[1] === '12:00';
              }
            },
            {
              label: 'The readings are 18 and 23.',
              run: ({ doc }) => {
                const cells = textsOf(doc, 'table tbody td');
                return cells.length === 2 && cells[0] === '18' && cells[1] === '23';
              }
            }
          ]
        }
      }
    ]
  },
  {
    id: 'html-m4',
    title: 'A page that holds together',
    description:
                    'Five lessons on metadata, ids and classes, grouping, clean markup, and a page that uses all of it.',
    review: {
      prompt: 'Without scrolling back: what does charset declare, what does lang declare, and why does a duplicate id break a fragment link?',
      answer: 'charset declares the text encoding. lang declares the language of the text. Duplicate IDs are invalid. A fragment link targets the first matching ID in document order.'
    },
    lessons: [
      {
        id: 'html-16',
        title: 'The head describes the page',
        minutes: 8,
        xp: 25,
        objective: 'Write a head with a charset, viewport, title, and description.',
        theory: [
          {
            type: 'p',
            text: 'The head is not visible, but it tells the browser and search engines what the page is. The charset declares the text encoding, so characters arrive as the author intended. The viewport tells a phone to use the screen width instead of pretending to be a desktop. The title names the tab and the search result. The description suggests a summary.'
          },
          {
            type: 'code',
            lang: 'html',
            code: `<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Field notes</title>
  <meta name="description" content="Notes on building pages.">
</head>`
          },
          {
            type: 'p',
            text: 'Set the language on the html element. It is separate from the character encoding: lang="en" names the language, while charset="UTF-8" names how the bytes become characters. Both help screen readers and search engines, and neither one is a translation.'
          },
          {
            type: 'note',
            text: 'The description is a suggestion, not a guarantee. A search engine may rewrite or ignore it, so write one clear sentence that matches the page rather than trying to control the result.'
          }
        ],
        quiz: {
          question: 'Which statement about the description meta tag is accurate?',
          options: [
            'It guarantees the sentence shown under the title in search results.',
            'It suggests a summary, and a search engine may write its own.',
            'It keeps the page out of search results.'
          ],
          answer: 1,
          explanation: 'The description is a suggestion. Search engines can replace it, and the robots meta tag is what controls indexing.'
        },
        challenge: {
          prompt:
            'Write a complete document for a page called "Field notes". Set the language, charset, viewport, title, description, and an h1.',
          requirements: [
            'Start with <!DOCTYPE html>.',
            'Set lang="en" on the html element.',
            'Include meta charset="UTF-8" and a viewport with width=device-width and initial-scale=1.',
            'Set the title to "Field notes".',
            'Add a description that says "Notes on building pages."',
            'Put an h1 in the body that says "Field notes".'
          ],
          starter: page('Field notes', ''),
          solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="Notes on building pages.">
    <title>Field notes</title>
  </head>
  <body>
    <h1>Field notes</h1>
  </body>
</html>`,
          hint: 'The viewport and description are meta elements in the head. The h1 belongs in the body.',
          tests: [
            {
              label: 'The document starts with <!DOCTYPE html>.',
              run: ({ raw }) => /^\s*<!doctype html>/i.test(raw)
            },
            {
              label: 'The html element declares lang="en".',
              run: ({ doc }) => doc.documentElement?.getAttribute('lang') === 'en'
            },
            {
              label: 'The charset is UTF-8.',
              run: ({ doc }) =>
                (doc.querySelector('head > meta[charset]')?.getAttribute('charset') || '').toUpperCase() ===
                'UTF-8'
            },
            {
              label: 'The viewport meta tag is present.',
              run: ({ doc }) =>
                validViewport(doc)
            },
            {
              label: 'The title is "Field notes".',
              run: ({ doc }) => textOf(doc, 'head > title') === 'Field notes'
            },
            {
              label: 'The description is "Notes on building pages."',
              run: ({ doc }) =>
                doc.querySelector('head > meta[name="description" i]')?.getAttribute('content') ===
                'Notes on building pages.'
            },
            {
              label: 'The body has an h1 that says "Field notes".',
              run: ({ doc }) => textOf(doc, 'body h1') === 'Field notes'
            }
          ]
        }
      },
      {
        id: 'html-17',
        title: 'Ids and classes',
        minutes: 8,
        xp: 25,
        objective: 'Use one unique id and a class shared by two elements.',
        theory: [
          {
            type: 'p',
            text: 'An id names one element. It must be unique on the page. A class names a group, so several elements can share it. Use ids for fragment links and labels, and classes for groups you want to style or describe.'
          },
          {
            type: 'code',
            lang: 'html',
            code: `<h2 id="summary">Summary</h2>
<p class="note">First note.</p>
<p class="note">Second note.</p>
<p><a href="#summary">Jump to summary</a></p>`
          },
          {
            type: 'p',
            text: 'The hash link jumps to the element with that id. A class does not create a jump target, but it can mark a group for styling or for a script. Under the usual standards-mode rules, class and id values in selectors are case-sensitive, so keep them lowercase and consistent.'
          },
          {
            type: 'p',
            text: 'A label also points at an id with its for attribute. That is why duplicate ids cause more than one problem: two labels can point at the same control, and a fragment link can reach the wrong element. The fragment algorithm targets the first matching ID in document order.'
          },
          {
            type: 'note',
            text: 'Do not repeat an id. Count the ids when a jump link or a label behaves strangely; the duplicate is often the cause.'
          }
        ],
        quiz: {
          question: 'Two elements share id="summary", and a link points to #summary. What happens?',
          options: [
            'The document is invalid, and the fragment targets the first matching element in tree order.',
            'The link jumps to both elements in turn.',
            'The browser makes the second id unique automatically, so both elements remain valid.'
          ],
          answer: 0,
          explanation: 'An id must be unique. With a duplicate, the document is invalid and the fragment targets the first matching ID in document order.'
        },
        challenge: {
          prompt:
            'Create a summary heading with id "summary", two notes that share the class "note", and a link that jumps to the summary.',
          requirements: [
            'Use an h2 with id="summary" and the text "Summary".',
            'Use exactly two p elements with class="note".',
            'The notes say "First note." and "Second note.".',
            'Add a link with href="#summary" and the text "Jump to summary".'
          ],
          starter: page('Ids and classes', ''),
          solution: page(
            'Ids and classes',
            `    <h2 id="summary">Summary</h2>
    <p class="note">First note.</p>
    <p class="note">Second note.</p>
    <p><a href="#summary">Jump to summary</a></p>`
          ),
          hint: 'The id goes on one element. The class goes on both note paragraphs.',
          tests: [
            {
              label: 'The summary heading has id="summary" and says "Summary".',
              run: ({ doc }) =>
                textOf(doc, 'h2#summary') === 'Summary' &&
                doc.querySelectorAll('[id="summary"]').length === 1
            },
            {
              label: 'There are exactly two notes with class="note".',
              run: ({ doc }) => doc.querySelectorAll('p.note').length === 2
            },
            {
              label: 'The notes say "First note." and "Second note.".',
              run: ({ doc }) => {
                const notes = textsOf(doc, 'p.note');
                return notes.length === 2 && notes[0] === 'First note.' && notes[1] === 'Second note.';
              }
            },
            {
              label: 'The link points to #summary and says "Jump to summary".',
              run: ({ doc }) => textOf(doc, 'a[href="#summary"]') === 'Jump to summary'
            },
            {
              label: 'Every id on the page is unique.',
              run: ({ doc }) => {
                const ids = Array.from(doc.querySelectorAll('[id]')).map((node) => node.id);
                return new Set(ids).size === ids.length;
              }
            }
          ]
        }
      },
      {
        id: 'html-18',
        title: 'Grouping with div and span',
        minutes: 7,
        xp: 25,
        objective: 'Group block content with div and inline words with span.',
        theory: [
          {
            type: 'p',
            text: 'A div groups block content. A span groups a few words inside a sentence. Both are generic containers: they carry no meaning on their own, so use a semantic element first when one fits. Their default display values are div: block and span: inline, and CSS can change either one.'
          },
          {
            type: 'code',
            lang: 'html',
            code: `<div class="notes">
  <p>First note.</p>
  <p>Second note.</p>
</div>
<p>Read the <span class="term">field notes</span> first.</p>`
          },
          {
            type: 'p',
            text: 'Classes give a group a name. A div with class notes can be styled as one block. A span with class term can be styled without breaking the sentence. The element chooses the default display; the class only gives you a handle for CSS.'
          },
          {
            type: 'note',
            text: 'A div inside a paragraph is invalid. The parser closes the paragraph early, so the tree you get is not the one you wrote. Use span for a piece of a sentence and div for a block.'
          }
        ],
        quiz: {
          question: 'Which markup is invalid?',
          options: [
            '<p>Read the <span>notes</span> first.</p>',
            '<div><p>Notes</p></div>',
            '<p>Read the <div>notes</div> first.</p>'
          ],
          answer: 2,
          explanation: 'A paragraph can hold phrasing content, not a div. The parser closes the paragraph before the div, so the source and the tree disagree.'
        },
        challenge: {
          prompt:
            'Group two notes in a div with class "notes", then mark the words "field notes" with a span inside a sentence.',
          requirements: [
            'Use one div with class="notes".',
            'Put exactly two p elements inside the div.',
            'The notes say "First note." and "Second note.".',
            'Use a p outside the div with a span class="term" around "field notes".'
          ],
          starter: page('Grouping', ''),
          solution: page(
            'Grouping',
            `    <div class="notes">
      <p>First note.</p>
      <p>Second note.</p>
    </div>
    <p>Read the <span class="term">field notes</span> first.</p>`
          ),
          hint: 'The span sits inside the sentence. The div holds the two paragraphs.',
          tests: [
            {
              label: 'There is one div with class="notes".',
              run: ({ doc }) => doc.querySelectorAll('div.notes').length === 1
            },
            {
              label: 'The div holds exactly two paragraphs.',
              run: ({ doc }) => doc.querySelectorAll('div.notes > p').length === 2
            },
            {
              label: 'The notes say "First note." and "Second note.".',
              run: ({ doc }) => {
                const notes = textsOf(doc, 'div.notes > p');
                return notes.length === 2 && notes[0] === 'First note.' && notes[1] === 'Second note.';
              }
            },
            {
              label: 'A span with class="term" wraps "field notes".',
              run: ({ doc }) => textOf(doc, 'span.term') === 'field notes'
            },
            {
              label: 'The span is inside a paragraph.',
              run: ({ doc }) => [...doc.querySelectorAll('p span.term')].some((term) =>
                !term.closest('div.notes') && term.textContent.trim() === 'field notes'
              )
            }
          ]
        }
      },
      {
        id: 'html-19',
        title: 'Comments and tidy nesting',
        minutes: 7,
        xp: 25,
        objective: 'Leave a useful comment and keep a list properly nested inside main.',
        theory: [
          {
            type: 'p',
            text: 'An HTML comment starts with <!-- and ends with -->. The browser ignores it. Comments are for the next person who reads the source, not for hiding content from visitors.'
          },
          {
            type: 'code',
            lang: 'html',
            code: `<!-- Field notes -->
<main>
  <ul>
    <li>Read</li>
    <li>Write</li>
    <li>Check</li>
  </ul>
</main>`
          },
          {
            type: 'p',
            text: 'Tidy nesting means every element closes inside its parent. A list item belongs inside a list, and the list belongs inside main. The browser can recover from mistakes, but the tree may not be the one you meant. Repairs hide the defect: the page looks fine while the source stays invalid.'
          },
          {
            type: 'p',
            text: 'Debugging markup starts with the source, not the pixels. Count opening and closing tags, check which element contains the next one, and look for a closing tag with no partner. A validator reports the same problems without guessing.'
          },
          {
            type: 'note',
            text: 'Do not put one comment inside another. The first --> closes the comment, and the rest becomes visible text. Comments are also not a place for secrets; anyone can read the source.'
          }
        ],
        quiz: {
          question: 'The browser shows the list correctly, but the source has a stray </div>. What does that tell you?',
          options: [
            'The browser recovered, but the source is still invalid.',
            'The source is valid because the page renders.',
            'The stray tag removes the next element from the page.'
          ],
          answer: 0,
          explanation: 'Error recovery is a browser convenience, not a validity check. The source still needs balanced tags and correct nesting.'
        },
        challenge: {
          prompt:
            'Repair this page. Move the list inside main, remove the closing div that has no opening tag, and add a comment that says "Field notes" before main.',
          requirements: [
            'Add exactly one HTML comment with the text "Field notes".',
            'Use one main element.',
            'Put one ul inside main.',
            'The list has three li elements: Read, Write, Check.',
            'Remove the stray closing div so every tag is balanced.'
          ],
          starter: page(
            'Comments',
            `    <main>
      <h2>Field notes</h2>
    </main>
    <ul>
      <li>Read</li>
      <li>Write</li>
      <li>Check</li>
    </ul>
    </div>`
          ),
          solution: page(
            'Comments',
            `    <!-- Field notes -->
    <main>
      <h2>Field notes</h2>
      <ul>
        <li>Read</li>
        <li>Write</li>
        <li>Check</li>
      </ul>
    </main>`
          ),
          hint: 'The ul is a sibling of main right now; move it inside. The closing div has no opening tag, so delete it. The comment goes before main.',
          tests: [
            {
              label: 'The source has exactly one comment.',
              run: ({ raw }) => (raw.match(/<!--/g) || []).length === 1
            },
            {
              label: 'The comment says "Field notes".',
              run: ({ raw }) => /<!--\s*Field notes\s*-->/i.test(raw)
            },
            {
              label: 'There is one main element.',
              run: ({ doc }) => doc.querySelectorAll('main').length === 1
            },
            {
              label: 'The list is inside main.',
              run: ({ doc }) => Boolean(doc.querySelector('main > ul'))
            },
            {
              label: 'The list has the three steps in order.',
              run: ({ doc }) => {
                const steps = textsOf(doc, 'main > ul > li');
                return (
                  steps.length === 3 &&
                  steps[0] === 'Read' &&
                  steps[1] === 'Write' &&
                  steps[2] === 'Check'
                );
              }
            },
            {
              label: 'Every div is opened and closed.',
              run: ({ raw }) => {
                const openings = (raw.match(/<div\b/gi) || []).length;
                const closings = (raw.match(/<\/div\s*>/gi) || []).length;
                return openings === closings;
              }
            }
          ]
        }
      },
      {
        id: 'html-20',
        title: 'Milestone: a field notes page',
        minutes: 12,
        xp: 40,
        objective: 'Build one page with landmarks, a figure, a list, and a working jump link.',
        theory: [
          {
            type: 'p',
            text: 'This is the first milestone, not the end of the course. It brings modules one to four together: a reader should find the header, jump to the notes, read an article, see a captioned figure, and reach the footer without guessing.'
          },
          {
            type: 'code',
            lang: 'html',
            code: `<header>
  <h1>Field notes</h1>
  <nav><a href="#notes">Notes</a></nav>
</header>
<main id="notes">
  <article>
    <h2>A page is a tree</h2>
    <p>Structure comes before style.</p>
  </article>
</main>
<footer><p>Kodingu</p></footer>`
          },
          {
            type: 'p',
            text: 'Work in stages. First place header, main, and footer. Then add the nav and its target id. Next put the article inside main with its h2 and paragraph. Finally add the figure and the list. Check the page after each stage instead of writing everything at once.'
          },
          {
            type: 'p',
            text: 'The milestone asks for a small number of choices you have already practised. It does not ask for every element in the course, and passing it does not mean you have finished HTML. The guided project A recipe page is the next place to combine these skills.'
          },
          {
            type: 'note',
            text: 'The page should still make sense with the styles removed. That is the test of good structure.'
          }
        ],
        quiz: {
          question: 'Which element should wrap the main content once?',
          options: ['<header>', '<main>', '<article>'],
          answer: 1,
          explanation: 'Main wraps the main content and appears once. Article can appear more than once, and header introduces rather than holds the main content.'
        },
        challenge: {
          prompt:
            'Build the milestone page for field notes. Work in stages: regions, navigation, article, then the figure and list. The nav link should jump to main.',
          requirements: [
            'Set the title to "Field notes".',
            'Use one header with an h1 "Field notes" and a nav link to #notes that says "Notes".',
            'Use one main with id="notes" containing one article.',
            'Put an h2 "A page is a tree", a paragraph, a figure, and a ul inside the article.',
            'The figure needs the supplied seal image with alt "A vermilion square" and the caption "The Kodingu seal".',
            'The list has two items: Structure and Style.',
            'Use one footer with the text "Kodingu".'
          ],
          starter: page('Field notes', `    <!-- Seal image source: ${seal} -->`),
          solution: page(
            'Field notes',
            `    <header>
      <h1>Field notes</h1>
      <nav><a href="#notes">Notes</a></nav>
    </header>
    <main id="notes">
      <article>
        <h2>A page is a tree</h2>
        <p>Structure comes before style.</p>
        <figure>
          <img src="${seal}" alt="A vermilion square">
          <figcaption>The Kodingu seal</figcaption>
        </figure>
        <ul>
          <li>Structure</li>
          <li>Style</li>
        </ul>
      </article>
    </main>
    <footer>
      <p>Kodingu</p>
    </footer>`
          ),
          hint: 'Start with the regions: header, main with id="notes", footer. Then the nav link, then the article. Copy the seal image source from the starter comment into src.',
          tests: [
            {
              label: 'The title is "Field notes".',
              run: ({ doc }) => textOf(doc, 'title') === 'Field notes'
            },
            {
              label: 'The header has an h1 "Field notes" and a nav link "Notes".',
              run: ({ doc }) =>
                textOf(doc, 'header h1') === 'Field notes' &&
                textOf(doc, 'header nav a[href="#notes"]') === 'Notes'
            },
            {
              label: 'There is one main with id="notes".',
              run: ({ doc }) =>
                doc.querySelectorAll('main').length === 1 &&
                doc.querySelector('main#notes') !== null && doc.querySelectorAll('#notes').length === 1
            },
            {
              label: 'The article is inside main.',
              run: ({ doc }) => doc.querySelectorAll('main#notes > article').length === 1 && doc.querySelectorAll('article').length === 1
            },
            {
              label: 'The article starts with the h2 "A page is a tree" and a paragraph.',
              run: ({ doc }) =>
                textOf(doc, 'main article h2') === 'A page is a tree' &&
                Boolean(doc.querySelector('main article p'))
            },
            {
              label: 'The figure has the supplied seal image with alt text.',
              run: ({ doc }) => {
                const image = doc.querySelector('main article figure > img');
                return isSuppliedSeal(image) && image.getAttribute('alt') === 'A vermilion square' &&
                  doc.querySelectorAll('main article figure img').length === 1;
              }
            },
            {
              label: 'The figure caption says "The Kodingu seal".',
              run: ({ doc }) => textOf(doc, 'main article figure figcaption') === 'The Kodingu seal'
            },
            {
              label: 'The list has the items Structure and Style.',
              run: ({ doc }) => {
                const items = textsOf(doc, 'main article ul > li');
                return items.length === 2 && items[0] === 'Structure' && items[1] === 'Style';
              }
            },
            {
              label: 'The footer says "Kodingu".',
              run: ({ doc }) => textOf(doc, 'footer') === 'Kodingu'
            },
            {
              label: 'The page has one h1 and one main.',
              run: ({ doc }) =>
                doc.querySelectorAll('h1').length === 1 && doc.querySelectorAll('main').length === 1
            }
          ]
        }
      }
    ]
  }
];

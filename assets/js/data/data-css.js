import {
  cssHas,
  hasSelector,
  cssOrder,
  cssRule,
  parseCss
} from './data-helpers.js';

const notesPreview = `<header>
  <h1>Field notes</h1>
  <p id="intro" class="note">A quiet page about structure and style.</p>
</header>
<main>
  <p>Read the <span class="term">notes</span> first.</p>
  <p class="note">Style comes after structure.</p>
  <p class="tag">Style comes last.</p>
  <p><a href="#intro">Back to the intro</a></p>
</main>`;

const cardPreview = `<main>
  <div class="card">
    <h2>A card</h2>
    <p>Padding, border, and margin decide how this box sits on the page.</p>
  </div>
</main>`;

export const cssFoundations = [
  {
    id: 'css-m1',
    title: 'Foundations',
    description:
      'Six lessons on rules, selectors, the cascade, color, type, and the box model.',
    review: {
      prompt: 'Without scrolling back: when a selector matches an element, what decides which declaration wins, and which parts of a border-box width include padding?',
      answer: 'Origin and importance come first, then cascade layers, then specificity, then source order. A border-box width includes content, padding, and border, but not margin.'
    },
    lessons: [
      {
        id: 'css-01',
        title: 'A rule has two parts',
        minutes: 7,
        xp: 25,
        language: 'css',
        preview: notesPreview,
                    objective: 'Write a CSS rule with a selector and a declaration, and explain how the stylesheet reaches the page.',
            theory: [
              {
                type: 'p',
                text: 'A CSS rule points at an element and says how it should look. The selector comes first, then a block of declarations in braces. Each declaration is a property, a colon and a value. Semicolons separate declarations.'
              },
              {
                type: 'p',
                text: 'The stylesheet is a separate file, connected in the head with <link rel="stylesheet" href="styles.css">. An embedded style element works too. This editor supplies the HTML around your CSS and inserts your rules into the page, so you can practise the rule syntax without writing the link first.'
              },
          {
            type: 'code',
            lang: 'css',
            code: `h1 {
  color: #b23a2f;
}`
          },
          {
            type: 'p',
            text: 'This rule selects every h1 on the page and sets its text color. The selector is h1. The declaration is color: #b23a2f. A missing colon makes a declaration invalid. A missing semicolon between declarations can make the browser read them as one invalid declaration. The final semicolon before the closing brace is optional.'
          },
          {
            type: 'note',
            text: 'CSS comments use /* and */. They are useful for section labels, but do not leave commented-out code behind.'
          }
        ],
        quiz: {
          question: 'Which line connects an external stylesheet to a page?',
          options: [
            '<script src="styles.css"></script>',
            '<style src="styles.css"></style>',
            '<link rel="stylesheet" href="styles.css">'
          ],
          answer: 2,
          explanation: 'A link element with rel="stylesheet" loads the file. A script element loads JavaScript, and a style element holds CSS directly instead of linking a file.'
        },
        challenge: {
          prompt: 'Repair the malformed declaration, then finish the rule so notes inside a paragraph are #275da8.',
          requirements: [
            'Keep the p.note selector.',
            'Set color to #275da8.',
            'Use a colon between the property and the value.',
            'End the declaration with a semicolon.'
          ],
          starter: `/* Repair the declaration and finish the rule. */
p.note {
  color #275da8
}
`,
          solution: `p.note {
  color: #275da8;
}`,
          hint: 'A declaration needs a colon after the property name. End it with a semicolon for this drill so another declaration can follow later.',
          tests: [
            {
              label: 'There is a rule for p.note.',
              run: ({ css }) => cssRule(css, 'p.note') !== null
            },
            {
              label: 'The note color is #275da8.',
              run: ({ css }) => cssHas(css, 'p.note', 'color', '#275da8')
            },
            {
              label: 'The declaration has a colon and a closing semicolon.',
              run: ({ raw }) => /color:\s*(?:#275da8|rgb\(\s*39\s*,\s*93\s*,\s*168\s*\))\s*;/i.test(raw)
            },
            {
              label: 'No malformed color declaration remains.',
              run: ({ raw }) => !/color\s+#[0-9a-f]{3,6}/i.test(raw)
            }
          ]
        }
      },
      {
        id: 'css-02',
        title: 'Selectors point at elements',
        minutes: 8,
        xp: 25,
        language: 'css',
        preview: notesPreview,
        objective: 'Target an element, a class, and an id with the right selector.',
        theory: [
          {
            type: 'p',
            text: 'An element selector names a tag: p, h1, a. A class selector starts with a dot and matches class="note". An id selector starts with a hash and matches id="intro".'
          },
          {
            type: 'code',
            lang: 'css',
            code: `p {
  margin-block: 0 1rem;
}

.note {
  border-left: 3px solid #b23a2f;
}

#intro {
  letter-spacing: 0.01em;
}`
          },
          {
            type: 'p',
            text: 'Classes are for groups, so they are the usual choice for styling. Ids are for one element. An id is also more specific than a class, which matters when two rules set the same property.'
          },
          {
            type: 'p',
            text: 'A selector can combine parts. A comma groups selectors, so h1, h2 applies the same declarations to both. A space means descendant: .note a matches a link inside any element with class note. A selector that matches nothing is not an error; it simply styles nothing.'
          },
          {
            type: 'note',
            text: 'A selector only needs enough detail to find the element. Long chains of tags and classes are hard to reuse. If a rule seems to do nothing, check whether the selector matches any node before changing the declarations.'
          }
        ],
        quiz: {
          question: 'Which elements match the selector .note a?',
          options: [
            'Links inside any element with class note.',
            'An element with both class note and the tag a.',
            'Only the first link on the page.'
          ],
          answer: 0,
          explanation: 'The space is a descendant combinator. A compound selector would be a.note, with no space.'
        },
        challenge: {
          prompt:
            'Write three rules: paragraphs in ink, notes in vermilion, and the intro in semibold.',
          requirements: [
            'Set p color to #1f1d1a.',
            'Set .note color to #b23a2f.',
            'Set #intro font-weight to 600.'
          ],
          starter: `/* Three selectors, three jobs. */

`,
          solution: `p {
  color: #1f1d1a;
}

.note {
  color: #b23a2f;
}

#intro {
  font-weight: 600;
}`,
          hint: 'The class selector starts with a dot. The id selector starts with a hash.',
          tests: [
            {
              label: 'Paragraphs are set to #1f1d1a.',
              run: ({ css }) => cssHas(css, 'p', 'color', '#1f1d1a')
            },
            {
              label: 'The note class is set to #b23a2f.',
              run: ({ css }) => cssHas(css, '.note', 'color', '#b23a2f')
            },
            {
              label: 'The intro id has a font weight of 600.',
              run: ({ css }) => cssHas(css, '#intro', 'font-weight', '600')
            },
            {
              label: 'All three rules use braces.',
              run: ({ css }) => ['p', '.note', '#intro'].every((selector) => cssRule(css, selector) !== null)
            }
          ]
        }
      },
      {
        id: 'css-03',
        title: 'The cascade decides',
        minutes: 9,
        xp: 25,
        language: 'css',
        preview: notesPreview,
        objective: 'Predict when specificity wins over a later rule and when source order breaks a tie.',
        theory: [
          {
            type: 'p',
            text: 'When two rules set the same property on the same element, the browser has to choose. For both experiments, use matching normal, unlayered author rules. Layered rules can take precedence at a different step of the cascade. Once those conditions are equal, specificity decides. Compare ID, class, and element counts in that order. If specificity ties, the later rule wins.'
          },
          {
            type: 'code',
            lang: 'css',
            code: `/* Specificity: p.badge beats .badge */
p.badge {
  color: #8a3b2f;
}

.badge {
  color: #2f5d50;
}

/* Equal specificity: the later rule wins */
.link {
  color: #1f1d1a;
}

.link {
  color: #2f5d50;
}`
          },
          {
            type: 'p',
            text: 'The first pair separates specificity from order. The second pair keeps both selectors equal, so only order decides. Inheritance is a third idea: an element with no matching declaration can take an inherited value from its parent, which is not a cascade winner at all.'
          },
          {
            type: 'note',
            text: 'Do not fight the cascade with !important. Fix the selector instead. Important is for rare cases like third-party overrides.'
          }
        ],
        quiz: {
          question: 'Two matching normal author rules in the same layer have equal specificity and set the same property. Which one wins?',
          options: [
            'The rule with more declarations.',
            'The later rule in the stylesheet.',
            'The rule that appears first in the HTML.'
          ],
          answer: 1,
          explanation: 'With equal origin, importance, layer, and specificity, source order decides: the later rule wins.'
        },
        challenge: {
          prompt:
            'Write two pairs of normal rules outside any layer. Put the blue .note rule after the vermilion p.note rule. Then write two .tag rules, dark first and blue second. Predict both rendered colors before selecting Run.',
          requirements: [
            'Set .note color to #275da8.',
            'Set p.note color to #b23a2f.',
            'Put p.note before .note.',
            'Write two .tag rules with colors #1f1d1a then #275da8.'
          ],
          starter: `/* Run the specificity experiment, then the order experiment. */

`,
          solution: `p.note {
  color: #b23a2f;
}

.note {
  color: #275da8;
}

.tag {
  color: #1f1d1a;
}

.tag {
  color: #275da8;
}`,
          hint: 'Count the classes in each note selector. If they tie, count the element names. For the second experiment, keep both selectors identical and change only the color in the later rule.',
          tests: [
            {
              label: 'The later .note rule sets color to #275da8.',
              run: ({ css }) => cssHas(css, '.note', 'color', '#275da8')
            },
            {
              label: 'The p.note rule sets color to #b23a2f.',
              run: ({ css }) => cssHas(css, 'p.note', 'color', '#b23a2f')
            },
            {
              label: 'The p.note rule comes before .note, with neither color marked important.',
              run: ({ css }) => {
                const selectors = ['p.note', '.note'];
                const usesImportant = parseCss(css).some((rule) =>
                  selectors.some((selector) => hasSelector(rule, selector)) &&
                  rule.style.getPropertyPriority('color') === 'important'
                );
                return cssOrder(css, selectors) && !usesImportant;
              }
            },
            {
              label: 'The rendered note is vermilion, so specificity won.',
              run: ({ computed }) => computed('.note').getPropertyValue('color') === 'rgb(178, 58, 47)'
            },
            {
              label: 'The rendered tag is blue, so the later equal rule won.',
              run: ({ computed }) => computed('.tag').getPropertyValue('color') === 'rgb(39, 93, 168)'
            },
            {
              label: 'The two .tag rules set dark ink first and blue second.',
              run: ({ css }) => {
                const rules = parseCss(css).filter((rule) =>
                  hasSelector(rule, '.tag')
                );
                const reference = document.createElement('span').style;
                reference.color = '#1f1d1a';
                const darkInk = reference.color;
                reference.color = '#275da8';
                return rules.length === 2 && rules[0].style.color === darkInk &&
                  rules[1].style.color === reference.color &&
                  rules.every((rule) => !rule.style.getPropertyPriority('color'));
              }
            }
          ]
        }
      },
      {
        id: 'css-04',
        title: 'Color and contrast',
        minutes: 9,
        xp: 25,
        language: 'css',
        preview: notesPreview,
        objective: 'Set readable text and background colors with enough contrast.',
        theory: [
          {
            type: 'p',
            text: 'Color sets the text. Background-color sets the surface behind it. The two need enough contrast to read. WCAG AA asks for at least 4.5:1 for normal body text and 3:1 for large text.'
          },
          {
            type: 'code',
            lang: 'css',
            code: `main {
  color: #1f1d1a;
  background-color: #fffdf7;
}

nav a {
  color: #8a3b2f;
}`
          },
          {
            type: 'p',
            text: 'Contrast is a ratio, not a feeling. Dark ink on warm paper is easy to read. A pale gray on white may look calm and still fail. Color is inherited, so a link inside a paragraph takes its own color if one is set, or the inherited color if none is.'
          },
          {
            type: 'p',
            text: 'Normal text needs 4.5:1. Large text needs at least 3:1, and the threshold applies to text around 24px, or 18.66px when bold. A pair that passes for a heading can still fail for body text. Color must also not be the only cue: a link needs more than a different hue if the words around it do not already say it is a link.'
          },
          {
            type: 'note',
            text: 'Do not use color alone to carry meaning. Add a label, a line, or another cue.'
          }
        ],
        quiz: {
          question: 'What is the WCAG AA minimum for large text?',
          options: ['7:1', '3:1', '4.5:1'],
          answer: 1,
          explanation: 'Large text needs at least 3:1. Normal text needs 4.5:1, and 7:1 is the AAA level for normal text.'
        },
        challenge: {
          prompt:
            'Set the page text to #1f1d1a on #f3efe6, and make links #b23a2f. Both pairs should pass 4.5:1.',
          requirements: [
            'Set body color to #1f1d1a.',
            'Set body background-color to #f3efe6.',
            'Set a color to #b23a2f.',
            'Both text pairs must reach 4.5:1 contrast.'
          ],
          starter: `/* Readable by design. */

`,
          solution: `body {
  color: #1f1d1a;
  background-color: #f3efe6;
}

a {
  color: #b23a2f;
}`,
          hint: 'The contrast test reads the body color, the body background, and the link color.',
          tests: [
            {
              label: 'The body text is #1f1d1a.',
              run: ({ computed }) => computed('body').getPropertyValue('color') === 'rgb(31, 29, 26)'
            },
            {
              label: 'The body background is #f3efe6.',
              run: ({ computed }) => computed('body').getPropertyValue('background-color') === 'rgb(243, 239, 230)'
            },
            {
              label: 'Links are #b23a2f.',
              run: ({ computed }) => computed('a').getPropertyValue('color') === 'rgb(178, 58, 47)'
            },
            {
              label: 'Body text reaches 4.5:1 against the background.',
              run: ({ contrast }) => contrast('body') >= 4.5
            },
            {
              label: 'Link text reaches 4.5:1 against the background.',
              run: ({ contrast }) => contrast('a') >= 4.5
            }
          ]
        }
      },
      {
        id: 'css-05',
        title: 'Type and spacing',
        minutes: 8,
        xp: 25,
        language: 'css',
        preview: notesPreview,
        objective: 'Set a type stack, a readable line height, and simple spacing.',
        theory: [
          {
            type: 'p',
            text: 'Font-family takes a list. The browser uses the first font it can find, so end the list with a generic family like serif or sans-serif. Font-size sets the scale. Line-height sets the space between lines.'
          },
          {
            type: 'p',
            text: 'A px is a CSS pixel, not a physical pixel on every screen. A rem is the root font size, usually 16px unless the reader changes it. On font-size, em uses the inherited font size. With a 16px parent, a child with font-size: 1.25em computes to 20px. On most other properties, em uses the element’s own font size, so padding: 1em on that child is 20px. Relative units let the page follow the reader instead of freezing one size.'
          },
          {
            type: 'code',
            lang: 'css',
            code: `article {
  font-family: "Iowan Old Style", Georgia, serif;
  font-size: 1.125rem;
  line-height: 1.7;
}

h2 {
  font-size: 1.5rem;
}

article p {
  margin-bottom: 1.25rem;
}`
          },
          {
            type: 'p',
            text: 'A unitless line-height is a multiplier of the font size, so it scales when the text grows. A pixel line-height stays fixed and can crowd larger text. Values are inherited: a paragraph without its own font-size uses the body size.'
          },
          {
            type: 'note',
            text: 'Use a small type scale. Two or three sizes are usually enough for a lesson page.'
          }
        ],
        quiz: {
          question: 'With a root font size of 16px, what does 2rem compute to?',
          options: ['32px', '2px', 'Two percent of the parent element.'],
          answer: 0,
          explanation: 'Rem is relative to the root font size, so 2 times 16px is 32px. On font-size, em would use the inherited size. On padding, em would use the element’s own computed size.'
        },
        challenge: {
          prompt:
            'Set a serif body at 1rem with a 1.6 line height. Make h1 2rem and give paragraphs a 1rem bottom margin.',
          requirements: [
            'Set body font-family to Georgia with a serif fallback.',
            'Set body font-size to 1rem and line-height to 1.6.',
            'Set h1 font-size to 2rem.',
            'Use a unitless line-height, not a fixed pixel value.',
            'Set p margin-bottom to 1rem.'
          ],
          starter: `/* Type first, decoration later. */

`,
          solution: `body {
  font-family: Georgia, serif;
  font-size: 1rem;
  line-height: 1.6;
}

h1 {
  font-size: 2rem;
}

p {
  margin-bottom: 1rem;
}`,
          hint: 'The body rule holds the base type. The h1 and p rules adjust the scale and spacing.',
          tests: [
            {
              label: 'The body uses a Georgia stack with a serif fallback.',
              run: ({ css }) =>
                /^['"]?georgia['"]?\s*,\s*serif$/i.test(cssRule(css, 'body')?.declarations.fontFamily || '')
            },
            {
              label: 'The body font size is 1rem.',
              run: ({ css }) => cssHas(css, 'body', 'font-size', '1rem')
            },
            {
              label: 'The body line height is 1.6.',
              run: ({ css }) => cssHas(css, 'body', 'line-height', '1.6')
            },
            {
              label: 'The h1 font size is 2rem.',
              run: ({ computed }) => computed('h1').fontSize === '32px'
            },
            {
              label: 'Paragraphs have a 1rem bottom margin.',
              run: ({ computed }) => computed('p').marginBottom === '16px'
            }
          ]
        }
      },
      {
        id: 'css-06',
        title: 'The box model',
        minutes: 9,
        xp: 25,
        language: 'css',
        preview: cardPreview,
        objective: 'Build a card with padding, a border, a margin, and border-box sizing.',
        theory: [
          {
            type: 'p',
            text: 'Every element is a box. The content sits in the middle. Padding is the space inside the border. The border wraps the padding. Margin is the space outside the border. Margin is never part of the width, and it does not take the background color.'
          },
          {
            type: 'code',
            lang: 'css',
            code: `/* content-box: declared width plus padding plus border */
.card {
  box-sizing: content-box;
  width: 200px;
  padding: 20px;
  border: 2px solid #1f1d1a;
}

/* border-box: declared width includes padding and border */
.card {
  box-sizing: border-box;
  width: 200px;
  padding: 20px;
  border: 2px solid #1f1d1a;
}`
          },
          {
            type: 'p',
            text: 'With content-box, the outer card is 200 + 20 + 20 + 2 + 2 = 244px wide. With border-box, the outer card stays 200px and the content area shrinks to 156px. The same width declaration gives two different boxes, which is why box-sizing is part of the calculation.'
          },
          {
            type: 'diagram',
            name: 'box-model',
            caption: 'The 200px border box, with its parts labelled',
            text: 'The outer border box is 200px. Padding takes 20px on each side and the border takes 2px, leaving 156px for content. Margin sits outside the border box and is not part of the width.'
          },
          {
            type: 'note',
            text: 'Use margin between boxes, not padding. Padding belongs inside the border. A width of 100% with content-box can overflow its container once padding and border are added.'
          }
        ],
        quiz: {
          question: 'A box has width: 200px, padding: 20px, border: 2px, and box-sizing: content-box. What is its border-box width?',
          options: ['200px', '240px', '244px'],
          answer: 2,
          explanation: 'Content-box adds both paddings and both borders: 200 + 20 + 20 + 2 + 2 = 244px. Border-box would keep the outer width at 200px.'
        },
        challenge: {
          prompt:
            'The card should be 240px wide in total, with 1rem padding and a 1px border. Fix its box sizing so the declared width includes the padding and border, then keep 1rem vertical margin.',
          requirements: [
            'Set .card box-sizing to border-box.',
            'Set width to 240px.',
            'Set padding to 1rem.',
            'Set border to 1px solid #1f1d1a.',
            'Set margin to 1rem 0.',
            'The rendered card measures 240px across.'
          ],
          starter: `.card {
  width: 240px;
  padding: 1rem;
  border: 1px solid #1f1d1a;
}`,
          solution: `.card {
  box-sizing: border-box;
  width: 240px;
  padding: 1rem;
  border: 1px solid #1f1d1a;
  margin: 1rem 0;
}`,
          hint: 'Border-box makes the declared width include padding and border. Add it to the existing rule instead of changing the width, then add the vertical margin.',
          tests: [
            {
              label: 'The card uses border-box sizing.',
              run: ({ computed }) => computed('.card').boxSizing === 'border-box'
            },
            {
              label: 'The declared width is 240px.',
              run: ({ css }) => cssHas(css, '.card', 'width', '240px')
            },
            {
              label: 'The card has 1rem of padding.',
              run: ({ computed }) => ['Top', 'Right', 'Bottom', 'Left'].every((side) => computed('.card')['padding' + side] === '16px')
            },
            {
              label: 'The card has a 1px solid ink border.',
              run: ({ computed }) => ['Top', 'Right', 'Bottom', 'Left'].every((side) => {
                const style = computed('.card');
                return style['border' + side + 'Width'] === '1px' &&
                  style['border' + side + 'Style'] === 'solid' &&
                  style['border' + side + 'Color'] === 'rgb(31, 29, 26)';
              })
            },
            {
              label: 'The card has 1rem vertical margin.',
              run: ({ computed }) => computed('.card').marginTop === '16px' && computed('.card').marginBottom === '16px'
            },
            {
              label: 'The card measures 240px across in the browser.',
              run: ({ layout }) => {
                const box = layout('.card');
                return Boolean(box) && Math.abs(box.width - 240) <= 1;
              }
            }
          ]
        }
      }
    ]
  }
];

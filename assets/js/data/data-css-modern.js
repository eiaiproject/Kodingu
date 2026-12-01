import {
  challenge,
  check,
  code,
  css,
  lesson,
  lessonModule,
  note,
  p,
  quiz
} from './lesson-builder.js';
import { cssHas, cssValue } from './data-helpers.js';

const notesPreview = `<main>
  <h1 id="title">Field notes</h1>
  <p class="note">A quiet page.</p>
  <p class="tag">Style comes last.</p>
</main>`;

const badgePreview = `<div class="wrap">
  <p class="note">Field notes</p>
  <span class="badge">New</span>
</div>`;

const cardPreview = `<article class="card">
  <h2>Field notes</h2>
  <p>Short notes about the web.</p>
</article>`;

export const cssModern = [
  lessonModule(
    'css-m3',
    'Modern CSS',
    'Three lessons on custom properties, positioning, and motion that respects the reader.',
    [
      lesson(
        'css-13',
        'Values with names',
        8,
        'Store colors in custom properties and use them with var().',
        [
          p('A custom property is a value with a name. Declare it on :root and every rule on the page can use it. Change it once and the whole page follows. Custom properties follow the cascade and inherit, so a rule on a child can override one value without touching the rest of the page.'),
          code(
            'css',
            `:root {
  --ink: #1f1d1a;
  --paper: #f3efe6;
}

body {
  color: var(--ink);
  background: var(--paper);
}`
          ),
          p('Custom properties start with two dashes. The var() function reads one. The name is case sensitive, so --ink and --Ink are different properties. A local declaration of --ink on .note wins for that element and its children, while body keeps the inherited :root value.'),
          p('A fallback is the second argument: var(--accent, #275da8). It is used when the property is missing, or when it has no usable custom-property value, such as when a reference cycle makes it invalid. If --accent is 12px, var(--accent, blue) supplies 12px even to color, which cannot use it. Check the token name and the value separately.'),
          note('Use a fallback when a token is optional. Do not use it to hide a token that should always exist; a missing design token is usually a bug.')
        ],
        quiz(
          'A custom property is declared on body, not on :root. Can a child element use var(--ink)?',
          [
            'No, custom properties only work when declared on :root.',
            'Yes, because custom properties inherit.',
            'Only if the child declares --ink again.'
          ],
          1,
          'Custom properties inherit like other properties. :root is a convention for page-wide tokens, not a requirement.'
        ),
        challenge(
          'Declare --ink as #1f1d1a and --paper as #f3efe6 on :root, use them for the body, then override --ink on .note and add a fallback color on .tag.',
          [
            'Declare --ink: #1f1d1a on :root.',
            'Declare --paper: #f3efe6 on :root.',
            'Set the body color to var(--ink).',
            'Set the body background to var(--paper).',
            'Set --ink to #b23a2f on .note and read it with var(--ink).',
            'Set .tag color to var(--accent, #275da8).'
          ],
          `body {
  color: #1f1d1a;
  background: #f3efe6;
}`,
          `:root {
  --ink: #1f1d1a;
  --paper: #f3efe6;
}

body {
  color: var(--ink);
  background: var(--paper);
}

.note {
  --ink: #b23a2f;
  color: var(--ink);
}

.tag {
  color: var(--accent, #275da8);
}`,
          'Declare both tokens in a :root rule, then replace the hex values in body with var(). The local --ink on .note is a cascade override, and the .tag rule has no declared --accent, so its fallback is used.',
          [
            css(':root declares --ink as #1f1d1a.', ':root', '--ink', '#1f1d1a'),
            css(':root declares --paper as #f3efe6.', ':root', '--paper', '#f3efe6'),
            css('The body color reads var(--ink).', 'body', 'color', 'var(--ink)'),
            check('The body background reads var(--paper).', ({ css: source }) =>
              cssHas(source, 'body', 'background', 'var(--paper)') ||
              cssHas(source, 'body', 'background-color', 'var(--paper)')
            ),
            css('The note overrides --ink.', '.note', '--ink', '#b23a2f'),
            check('The tag has a fallback color.', ({ css: source }) =>
              /^var\(\s*--accent\s*,/.test(cssValue(source, '.tag', 'color'))
            ),
            check('The rendered note uses the local override.', ({ computed }) =>
              computed('.note').getPropertyValue('color') === 'rgb(178, 58, 47)'
            ),
            check('The rendered tag uses the fallback.', ({ computed }) =>
              computed('.tag').getPropertyValue('color') === 'rgb(39, 93, 168)'
            )
          ]
        ),
        { language: 'css', preview: notesPreview }
      ),
      lesson(
        'css-14',
        'Positioning a badge',
        9,
        'Place a badge in the corner of a container with relative and absolute positioning.',
        [
          p('Normal flow places one block under the next. Position: relative keeps the element in flow and lets you offset it. Position: absolute removes it from flow and places it against a containing block, which is usually the nearest positioned ancestor.'),
          code(
            'css',
            `.wrap {
  position: relative;
}

.badge {
  position: absolute;
  top: 0;
  right: 0;
}`
          ),
          p('The nearest positioned ancestor is the common case, not the only one. A transformed ancestor, a grid area, or the initial containing block can also define the box. Without position: relative on the container, the badge can escape to the page itself.'),
          note('Absolute positioning removes the element from flow, so reserve space for it another way. A corner badge can overlap text at a narrow width, so check it with a long label and a small screen.')
        ],
        quiz(
          'An absolutely positioned badge has no ancestor that establishes its containing block. Which block does it use?',
          [
            'The initial containing block, usually the viewport.',
            'The nearest article element, whatever its position.',
            'The body element, but only if it has a class.'
          ],
          0,
          'The badge uses the initial containing block when no ancestor establishes one. Positioning or a transform on an ancestor can establish one.'
        ),
        challenge(
          'Make .wrap the positioning reference, then place .badge in its top right corner with absolute positioning.',
          [
            'Set .wrap to position: relative.',
            'Set .badge to position: absolute.',
            'Set the badge top to 0.',
            'Set the badge right to 0.'
          ],
          `.wrap {
  padding: 1rem;
}

.badge {
  background: #b23a2f;
  color: #ffffff;
}`,
          `.wrap {
  position: relative;
  padding: 1rem;
}

.badge {
  position: absolute;
  top: 0;
  right: 0;
  background: #b23a2f;
  color: #ffffff;
}`,
          'The container needs relative and the badge needs absolute, then top and right place it in the corner.',
          [
            check('.wrap is a positioning reference.', ({ computed }) => computed('.wrap').position === 'relative'),
            check('.badge is absolutely positioned.', ({ computed }) => computed('.badge').position === 'absolute'),
            check('The badge sits at the top edge.', ({ computed }) => computed('.badge').top === '0px'),
            check('The badge sits at the right edge.', ({ computed }) => computed('.badge').right === '0px')
          ]
        ),
        { language: 'css', preview: badgePreview }
      ),
      lesson(
        'css-15',
        'Motion that respects the reader',
        9,
        'Ease a 2px hover lift over 150ms and disable both the transition and the lift for reduced motion.',
        [
          p('A transition moves a property from one value to another over time. A transform moves or scales the element without changing the layout of its neighbours. One hundred and fifty milliseconds is enough to feel smooth without delaying the reader.'),
          code(
            'css',
            `.card {
  transition: transform 150ms ease;
}

.card:hover {
  transform: translateY(-2px);
}

@media (prefers-reduced-motion: reduce) {
  .card {
    transition: none;
  }
  .card:hover {
    transform: none;
  }
}`
          ),
          p('The hover rule only applies while the pointer is over the card, so a touch reader may never see it. The media query applies when the operating system reports that the reader prefers less motion. Removing only the transition leaves the jump; the reduced-motion rule should also remove the movement. The media query decides when the rule applies. It leaves specificity unchanged, so use .card:hover again to tie the original selector and win by coming later.'),
          note('Transition the property that changes, not all of them. transition: all hides which properties are animating and can surprise the reader. Never put essential information only in a hover state.')
        ],
        quiz(
          'Beyond removing a transition, what should a prefers-reduced-motion rule do?',
          [
            'Nothing; removing the transition is enough.',
            'Add a longer animation so the change is easier to follow.',
            'Remove the movement itself, so the card does not jump without a transition.'
          ],
          2,
          'The preference asks for less motion, not for the same movement at a different speed. Remove the transform as well as the transition.'
        ),
        challenge(
          'Transition the transform of .card over 150ms, lift it 2px on hover, and remove both the transition and the movement when the reader prefers reduced motion.',
          [
            'Give .card a transition on transform of 150ms.',
            'Lift .card:hover with translateY(-2px).',
            'Inside a prefers-reduced-motion: reduce query, set .card transition to none.',
            'In the same query, set .card:hover transform to none so it does not move.'
          ],
          `.card {
  padding: 1rem;
  border: 1px solid #d6cfc2;
}

.card:hover {
  transform: none;
}`,
          `.card {
  padding: 1rem;
  border: 1px solid #d6cfc2;
  transition: transform 150ms ease;
}

.card:hover {
  transform: translateY(-2px);
}

@media (prefers-reduced-motion: reduce) {
  .card {
    transition: none;
  }
  .card:hover {
    transform: none;
  }
}`,
          'The transition belongs on the base rule. Inside the query, match the selector that introduced each effect. Which selector actually lifts the card?',
          [
            check('.card declares a 150ms transform transition.', ({ css }) =>
              cssHas(css, '.card', 'transition-property', 'transform') &&
              (cssHas(css, '.card', 'transition-duration', '150ms') ||
                cssHas(css, '.card', 'transition-duration', '0.15s'))
            ),
            css('.card:hover declares translateY(-2px).', '.card:hover', 'transform', 'translateY(-2px)'),
            css(
              'The reduced-motion query declares transition: none on .card.',
              '.card',
              'transition',
              'none',
              'prefers-reduced-motion: reduce'
            ),
            css(
              'The reduced-motion query declares transform: none on .card:hover.',
              '.card:hover',
              'transform',
              'none',
              'prefers-reduced-motion: reduce'
            )
          ]
        ),
        { language: 'css', preview: cardPreview }
      )
    ],
    {
      review: {
        prompt: 'Without scrolling back: where does a custom property inherit from, and what two things should a reduced-motion rule remove?',
        answer: 'Custom properties inherit through the tree and follow the cascade, so a local declaration overrides the inherited one. A reduced-motion rule removes the transition and the movement itself. Match the hover selector’s specificity so it can override the lift.'
      }
    }
  )
];

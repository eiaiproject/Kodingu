import {
  challenge,
  code,
  css,
  lesson,
  lessonModule,
  note,
  p,
  quiz
} from './lesson-builder.js';

const cardPreview = `<article class="card">
  <h2>Field notes</h2>
  <p>Short notes about the web.</p>
</article>`;

const linkPreview = `<main>
  <a class="link" href="#notes">Read the notes</a>
  <p class="note">Field notes</p>
</main>`;

const coverPreview = `<div class="frame">
  <img class="cover" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='100'%3E%3Crect width='160' height='100' fill='%23B23A2F'/%3E%3C/svg%3E" alt="">
</div>`;

const fluidPreview = `<main>
  <h1 class="title">Field notes</h1>
  <p class="lede">A short page about structure, style, and behavior.</p>
</main>`;

export const cssComponents = [
  lessonModule(
    'css-m4',
    'Surfaces and states',
    'Four lessons on borders, shadows, interaction states, box sizing, and type that scales.',
    [
      lesson(
        'css-16',
        'Surfaces with borders and shadows',
        8,
        'Style a card with a border, radius, background, and a single shadow.',
        [
          p('A surface needs enough definition to sit above the page without becoming decoration. A border, a background, and a small shadow can do that job together. Keep the shadow soft and low.'),
          code(
            'css',
            `.panel {
  border: 2px solid #b9ae9d;
  border-radius: 0.5rem;
  background: #faf8f3;
  box-shadow: 0 4px 12px rgba(31, 29, 26, 0.16);
}`
          ),
          p('Border draws the edge. Border-radius rounds the corners. Background fills the box. Box-shadow adds a horizontal offset, a vertical offset, a blur radius, and a color outside the box. The shadow does not take up layout space and does not move its neighbours.'),
          p('A soft shadow is a convention, not a CSS rule. Multiple shadows are valid, and a hard shadow can be a deliberate style. Choose one effect and keep it consistent with the rest of the page.'),
          note('One shadow with an elevation job is enough. A second shadow or a glow tends to make the card look heavier than its content.')
        ],
        quiz(
          'Does box-shadow take up layout space?',
          [
            'No, it paints outside the box without moving its neighbours.',
            'Yes, it adds to the element height.',
            'Only when the blur is larger than the offset.'
          ],
          0,
          'A shadow is painted, not laid out. It can overlap nearby content, which is why a large blur needs checking at narrow widths.'
        ),
        challenge(
          'Style .card with a 1px solid #d6cfc2 border, 0.75rem corners, a white background, and the shadow 0 2px 8px rgba(31, 29, 26, 0.12).',
          [
            'Set border to 1px solid #d6cfc2.',
            'Set border-radius to 0.75rem.',
            'Set background to #ffffff.',
            'Set box-shadow to 0 2px 8px rgba(31, 29, 26, 0.12).'
          ],
          `.card {
  padding: 1rem;
}`,
          `.card {
  padding: 1rem;
  border: 1px solid #d6cfc2;
  border-radius: 0.75rem;
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(31, 29, 26, 0.12);
}`,
          'All four properties belong in the .card rule. The shadow value starts with the horizontal and vertical offset.',
          [
            css('The card has a thin border.', '.card', 'border', '1px solid #d6cfc2'),
            css('The corners are rounded.', '.card', 'border-radius', '0.75rem'),
            css('The card has a white surface.', '.card', 'background', '#ffffff'),
            css(
              'The card has one quiet shadow.',
              '.card',
              'box-shadow',
              '0 2px 8px rgba(31, 29, 26, 0.12)'
            )
          ]
        ),
        { language: 'css', preview: cardPreview }
      ),
      lesson(
        'css-17',
        'States and generated content',
        9,
        'Give a link a hover color, a visible focus ring, and a generated New label.',
        [
          p('A pseudo-class selects an element in a state. :hover applies while the pointer is over it. :focus-visible applies when the browser decides focus should be visible, which usually means keyboard focus rather than a mouse click. These states tell the reader that the page heard them.'),
          code(
            'css',
            `.link:hover {
  color: #b23a2f;
}

.link:focus-visible {
  outline: 2px solid #b23a2f;
  outline-offset: 2px;
}

.note::before {
  content: "New";
  color: #b23a2f;
  margin-right: 0.5rem;
}`
          ),
          p('A pseudo-element creates a part that is not in the HTML. ::before inserts content at the start of the element. It needs the content property, even when the value is an empty string. The double colon marks a pseudo-element; a single colon marks a pseudo-class.'),
          p('Generated text is decorative or redundant. It is not a reliable place for a status that matters, because some assistive technology does not announce it and it cannot be selected or translated like ordinary text. Put a real status in the HTML, then use ::before only as a visual label.'),
          note('Do not remove a focus outline without replacing it. The focus ring is how a keyboard user knows which control will respond.')
        ],
        quiz(
          'Which selector is a pseudo-element?',
          [':hover', '::before', ':focus-visible'],
          1,
          'The double colon marks a pseudo-element. :hover and :focus-visible are pseudo-classes that select a state.'
        ),
        challenge(
          'Make .link turn #b23a2f on hover. Give .link:focus-visible a 2px solid #b23a2f outline with a 2px offset. Add the generated text "New" before .note.',
          [
            'Set .link:hover color to #b23a2f.',
            'Set .link:focus-visible outline to 2px solid #b23a2f.',
            'Set .link:focus-visible outline-offset to 2px.',
            'Add content: "New" to .note::before.'
          ],
          `.link {
  color: #1f1d1a;
}

.note {
  color: #1f1d1a;
}`,
          `.link {
  color: #1f1d1a;
}

.link:hover {
  color: #b23a2f;
}

.link:focus-visible {
  outline: 2px solid #b23a2f;
  outline-offset: 2px;
}

.note {
  color: #1f1d1a;
}

.note::before {
  content: "New";
  color: #b23a2f;
  margin-right: 0.5rem;
}`,
          'Write a separate rule for each state. The generated content belongs in a ::before rule on .note.',
          [
            css('.link:hover declares the color #b23a2f.', '.link:hover', 'color', '#b23a2f'),
            css(
              '.link:focus-visible declares a 2px solid #b23a2f outline.',
              '.link:focus-visible',
              'outline',
              '2px solid #b23a2f'
            ),
            css('.link:focus-visible declares a 2px outline offset.', '.link:focus-visible', 'outline-offset', '2px'),
            {
              label: 'The note has a generated New label.',
              run: ({ computed }) => computed('.note', '::before').content === '"New"'
            }
          ]
        ),
        { language: 'css', preview: linkPreview }
      ),
      lesson(
        'css-18',
        'Boxes that keep their size',
        9,
        'Build a frame that keeps its width, never exceeds its container, scrolls its overflow, and crops an image with object-fit.',
        [
          p('This lesson builds on the box model. By default, width sets the content box, so a 24rem box with 1.5rem padding becomes wider than 24rem. Box-sizing: border-box includes padding and border in the width, and max-width: 100% stops the box from exceeding its container on a narrow screen.'),
          code(
            'css',
            `.panel {
  box-sizing: border-box;
  width: 24rem;
  max-width: 100%;
  padding: 1.5rem;
  overflow: auto;
}

.thumb {
  width: 100%;
  height: 10rem;
  object-fit: cover;
}`
          ),
          p('Overflow decides what happens when content is larger than its box. Auto adds a scrollbar only when it is needed. Object-fit decides how an image fills its box: cover crops the edges to fill it, while contain fits the whole image inside and leaves empty space. The supplied image is not square, so the difference is visible.'),
          note('Border-box makes a width predictable. It does not make content smaller. Long words and large images still need overflow or a flexible width. Cropping with cover can hide important parts of an image, so check what the crop keeps.')
        ],
        quiz(
          'Which object-fit value fills the box by cropping instead of stretching the image?',
          ['object-fit: contain', 'object-fit: fill', 'object-fit: cover'],
          2,
          'Cover fills the box and crops the overflow. Contain fits the whole image and leaves space, while fill stretches it.'
        ),
        challenge(
          'Make .frame use border-box, a 20rem width that never exceeds its container, 1rem padding, and auto overflow. Make .cover fill the width, stand 8rem tall, and cover its box.',
          [
            'Set .frame box-sizing to border-box.',
            'Set .frame width to 20rem and max-width to 100%.',
            'Set .frame padding to 1rem.',
            'Set .frame overflow to auto.',
            'Set .cover width to 100% and height to 8rem.',
            'Set .cover object-fit to cover.'
          ],
          `.frame {
  width: 20rem;
  padding: 1rem;
}

.cover {
  width: 100%;
}`,
          `.frame {
  box-sizing: border-box;
  width: 20rem;
  max-width: 100%;
  padding: 1rem;
  overflow: auto;
}

.cover {
  width: 100%;
  height: 8rem;
  object-fit: cover;
}`,
          'Border-box belongs on the frame that has padding. Object-fit belongs on the image that has both a width and a height. Max-width keeps the frame inside a narrow screen.',
          [
            {
              label: 'The frame includes 1rem of padding on every side in its border-box width.',
              run: ({ computed }) => {
                const frame = computed('.frame');
                return frame.boxSizing === 'border-box' &&
                  ['Top', 'Right', 'Bottom', 'Left'].every((side) => frame['padding' + side] === '16px');
              }
            },
            {
              label: 'The frame never exceeds its container.',
              widths: [280, 335, 336, 337],
              run: ({ at, computed, layout }) =>
                computed('.frame').maxWidth === '100%' && layout('.frame').width === 320 &&
                [280, 335, 336, 337].every((width) => {
                  const view = at(width);
                  const available = view.doc.body.clientWidth;
                  return Math.abs(view.layout('.frame').width - Math.min(320, available)) < 1;
                })
            },
            {
              label: 'The frame scrolls only when it needs to.',
              run: ({ computed, doc }) => {
                const style = computed('.frame');
                const frame = doc.querySelector('.frame');
                const content = doc.createElement('div');
                content.style.width = '640px';
                frame.append(content);
                try {
                  frame.scrollLeft = 40;
                  return style.overflowX === 'auto' && style.overflowY === 'auto' &&
                    frame.scrollWidth > frame.clientWidth && Math.abs(frame.scrollLeft) > 0;
                } finally {
                  content.remove();
                  frame.scrollLeft = 0;
                }
              }
            },
            {
              label: 'The image fills the content width and stands 8rem tall.',
              observe: ({ layout, doc }) => {
                const image = layout('.cover');
                const contentWidth = doc.querySelector('.frame').clientWidth - 32;
                return `At 1024px, the image measures ${Math.round(image.width)}px wide and ${Math.round(image.height)}px tall. The space inside the required padding is ${contentWidth}px wide.`;
              },
              run: ({ at }) => [280, 1024].every((width) => {
                const view = at(width);
                const frame = view.doc.querySelector('.frame');
                const image = view.layout('.cover');
                return Math.abs(image.width - (frame.clientWidth - 32)) < 1 && image.height === 128;
              })
            },
            {
              label: 'The supplied image uses object-fit cover.',
              run: ({ computed, doc }) => {
                const image = doc.querySelector('.cover');
                if (image.naturalWidth !== 160 || image.naturalHeight !== 100) {
                  throw new Error('The supplied image is unavailable.');
                }
                return computed('.cover').objectFit === 'cover';
              }
            }
          ]
        ),
        { language: 'css', preview: coverPreview }
      ),
      lesson(
        'css-19',
        'Type that scales',
        8,
        'Set a fluid heading with clamp and limit the reading measure to 60ch.',
        [
          p('A fixed font size cannot suit every screen. Clamp() takes a minimum, a preferred value, and a maximum. The browser picks the preferred value but keeps it inside the two limits.'),
          code(
            'css',
            `.headline {
  font-size: clamp(2rem, 5vw, 3rem);
}

.copy {
  max-width: 55ch;
}`
          ),
          p('Vw is one percent of the viewport width, so 4vw grows on a wider screen. Ch is the width of the zero glyph, which makes it a useful estimate for a line of text, not a count of characters: a line of narrow letters fits more than 60, and a line of wide ones fits fewer. A 60ch cap keeps the reading measure from getting too wide.'),
          p('Check the typography at text zoom as well as at different window widths. A clamp that works at 320px can still crowd the page at 200 percent zoom, and a line cap that ignores zoom can leave a very short measure. This is the last CSS lesson: apply it in the guided project A reading room, then adapt the page in your own files.'),
          note('Clamp is not a substitute for every breakpoint. Use it when one value can move smoothly between a sensible minimum and maximum.')
        ],
        quiz(
          'Which statement about the ch unit is accurate?',
          [
            'It is exactly one character wide for every character.',
            'It is one percent of the viewport width.',
            'It is the width of the zero glyph, a practical measure for line length.'
          ],
          2,
          'Ch is based on the zero glyph, so it estimates line length rather than counting characters. Vw is the viewport unit.'
        ),
        challenge(
          'Set .title to clamp(1.75rem, 4vw, 2.5rem) and cap .lede at 60ch.',
          [
            'Set .title font-size to clamp(1.75rem, 4vw, 2.5rem).',
            'Set .lede max-width to 60ch.'
          ],
          `.title {
  font-size: 2rem;
}

.lede {
  max-width: 100%;
}`,
          `.title {
  font-size: clamp(1.75rem, 4vw, 2.5rem);
}

.lede {
  max-width: 60ch;
}`,
          'The three clamp values are minimum, preferred, and maximum. The paragraph cap uses the ch unit.',
          [
            css(
              'The heading scales between a floor and a ceiling.',
              '.title',
              'font-size',
              'clamp(1.75rem, 4vw, 2.5rem)'
            ),
            css('The paragraph is capped at 60ch.', '.lede', 'max-width', '60ch')
          ]
        ),
        { language: 'css', preview: fluidPreview }
      )
    ],
    {
      review: {
        prompt: 'Without scrolling back: does a shadow take layout space, what does object-fit: cover do, and what does the ch unit measure?',
        answer: 'A shadow is painted outside the box and takes no layout space. Cover fills the box and crops the image. ch is the width of the zero glyph, an estimate for line length.'
      }
    }
  )
];

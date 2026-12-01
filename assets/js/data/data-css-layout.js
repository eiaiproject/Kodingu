import { cssHas, cssRule } from './data-helpers.js';

const flexRowPreview = `<main>
  <div class="row">
    <span class="chip">One</span>
    <span class="chip">Two</span>
    <span class="chip">Three</span>
  </div>
</main>`;

const centerPreview = `<main>
  <div class="board">
    <div class="card">Centered</div>
  </div>
</main>`;

const gridPreview = `<main>
  <div class="grid">
    <div class="cell">One</div>
    <div class="cell">Two</div>
    <div class="cell">Three</div>
    <div class="cell">Four</div>
  </div>
</main>`;

const placementPreview = `<main>
  <div class="grid">
    <header class="wide">Header</header>
    <aside class="side">Index</aside>
    <section class="main">Notes</section>
  </div>
</main>`;

const responsivePreview = `<main>
  <div class="layout">
    <section class="content">Notes</section>
    <aside class="side">Index</aside>
  </div>
</main>`;

const capstonePreview = `<main class="page">
  <header class="top">
    <h1>Field notes</h1>
    <a href="#notes">Notes</a>
  </header>
  <div class="layout">
    <section class="cards" id="notes">
      <article class="card">One</article>
      <article class="card">Two</article>
    </section>
    <aside class="side">Index</aside>
  </div>
</main>`;

export const cssLayout = [
  {
    id: 'css-m2',
    title: 'Layout',
    description:
      'Six lessons on flexbox, grid, and pages that reflow from one column to two.',
    review: {
      prompt: 'Without scrolling back: which axis does justify-content follow in a column, why can a 1fr track overflow, and what does a base-first media query change?',
      answer: 'Justify-content follows the main axis, which is vertical in a column. A 1fr track has an automatic minimum based on content, so minmax(0, 1fr) may be needed. A base-first query adds a wider layout on top of the small-screen rules.'
    },
    lessons: [
      {
        id: 'css-07',
        title: 'A row with flexbox',
        minutes: 8,
        xp: 25,
        language: 'css',
        preview: flexRowPreview,
                    objective: 'Turn a block into a wrapping flex row with a gap and let the chips share space.',
        theory: [
          {
            type: 'p',
            text: 'A block element takes the full width and stacks above the next block. Set display: flex on the parent and its direct children sit in a row. The parent is the flex container; the children are flex items. Only direct children become items.'
          },
          {
            type: 'code',
            lang: 'css',
            code: `.row {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}`
          },
          {
            type: 'p',
            text: 'Gap sets the space between items. It does not add space at the start or end. Flex-wrap lets items move to a new line when the container is too narrow, which keeps a row readable on a phone.'
          },
          {
            type: 'p',
            text: 'Flex sizing belongs on the items, not the container. flex-grow decides how much of the leftover space an item takes, flex-shrink decides whether it may shrink, and flex-basis sets its starting size. The shorthand flex: 1 1 6rem means grow from 6rem, shrink if needed, and share the remaining space.'
          },
          {
            type: 'note',
            text: 'Put display: flex on the container, not on each item. The container decides how its children sit; the children decide how much space each one takes.'
          }
        ],
        quiz: {
          question: 'Which property lets one flex item take a share of the leftover space?',
          options: ['flex-grow', 'gap', 'justify-content'],
          answer: 0,
          explanation: 'flex-grow is an item property. Gap and justify-content are set on the container and distribute space without changing how an item grows.'
        },
        challenge: {
          prompt:
            'Make the row a flex container with a 0.75rem gap and wrapping. Then let each chip start at 6rem and share the leftover space.',
          requirements: [
            'Target the .row container.',
            'Set display to flex.',
            'Set gap to 0.75rem.',
            'Set flex-wrap to wrap.',
            'Give .chip a flex-grow of 1 and a flex-basis of 6rem.'
          ],
          starter: `/* Lay the chips out in a row. */\n\n`,
          solution: `.row {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.chip {
  flex: 1 1 6rem;
}`,
          hint: 'The first three declarations belong on the container. The chip sizing belongs on the items, in its own .chip rule.',
          tests: [
            {
              label: 'There is a rule for .row.',
              run: ({ css }) => cssRule(css, '.row') !== null
            },
            {
              label: 'The row is a flex container.',
              run: ({ computed }) => computed('.row').display === 'flex'
            },
            {
              label: 'The gap is 0.75rem.',
              run: ({ computed }) => computed('.row').rowGap === '12px' && computed('.row').columnGap === '12px'
            },
            {
              label: 'The items can wrap.',
              run: ({ computed }) => computed('.row').flexWrap === 'wrap'
            },
            {
              label: 'The chips can grow.',
              run: ({ computed }) => computed('.chip').flexGrow === '1'
            },
            {
              label: 'The chips start at 6rem.',
              run: ({ computed }) => computed('.chip').flexBasis === '96px'
            }
          ]
        }
      },
      {
        id: 'css-08',
        title: 'Center on both axes',
        minutes: 8,
        xp: 25,
        language: 'css',
        preview: centerPreview,
        objective: 'Center one card inside a flex container with justify-content and align-items.',
        theory: [
          {
            type: 'p',
            text: 'A flex container has a main axis and a cross axis. In a row, the main axis runs left to right. In a column, it runs top to bottom. Justify-content moves items along the main axis. Align-items moves them along the cross axis.'
          },
          {
            type: 'code',
            lang: 'css',
            code: `.board {
  display: flex;
  min-height: 12rem;
  justify-content: center;
  align-items: center;
}`
          },
          {
            type: 'p',
            text: 'Center on the main axis needs justify-content. Center on the cross axis needs align-items. The container needs room before centering is visible, which is why this board has a minimum height. In a column, the same two properties swap directions: justify-content now moves items vertically, and align-items moves them horizontally. Writing mode can change the axes again, but start with the direction in front of you.'
          },
          {
            type: 'diagram',
            name: 'flex-axes',
            caption: 'Main and cross axes in a row and a column',
            text: 'In a row, the main axis runs left to right, so justify-content acts horizontally. In a column, the main axis runs top to bottom, so justify-content acts vertically. align-items always follows the cross axis.'
          },
          {
            type: 'note',
            text: 'Justify-content uses values like flex-start, center, and space-between. Align-items uses stretch, center, and flex-start. Name the axis before choosing the property.'
          }
        ],
        quiz: {
          question: 'A flex container has flex-direction: column and justify-content: center. Which direction does the centering act on?',
          options: [
            'Across the page, because justify-content is always horizontal.',
            'Along the cross axis, which is horizontal here.',
            'Along the main axis, which is vertical here.'
          ],
          answer: 2,
          explanation: 'In a column, the main axis is vertical, so justify-content centers vertically. Align-items would handle the horizontal cross axis.'
        },
        challenge: {
          prompt:
            'Center the card in a column board. The board should run top to bottom, be at least 12rem tall, and center on both axes.',
          requirements: [
            'Target the .board container.',
            'Set display to flex and flex-direction to column.',
            'Set min-height to 12rem.',
            'Set justify-content to center.',
            'Set align-items to center.'
          ],
          starter: `/* Center the card on both axes, in a column. */\n\n`,
          solution: `.board {
  display: flex;
  flex-direction: column;
  min-height: 12rem;
  justify-content: center;
  align-items: center;
}`,
          hint: 'Set the direction first. In a column, justify-content centers vertically and align-items centers horizontally.',
          tests: [
            {
              label: 'The board is a flex container.',
              run: ({ computed }) => computed('.board').display === 'flex'
            },
            {
              label: 'The board runs top to bottom.',
              run: ({ computed }) => computed('.board').flexDirection === 'column'
            },
            {
              label: 'The board is at least 12rem tall.',
              run: ({ computed }) => computed('.board').minHeight === '192px'
            },
            {
              label: 'Items are centered on the main axis.',
              run: ({ computed }) => computed('.board').justifyContent === 'center'
            },
            {
              label: 'Items are centered on the cross axis.',
              run: ({ computed }) => computed('.board').alignItems === 'center'
            }
          ]
        }
      },
      {
        id: 'css-09',
        title: 'Grid tracks',
        minutes: 9,
        xp: 25,
        language: 'css',
        preview: gridPreview,
        objective: 'Build a two-column grid with equal tracks and a gap.',
        theory: [
          {
            type: 'p',
            text: 'Grid works in two directions at once. Display grid turns the parent into a grid container. Grid-template-columns lists the column tracks. A fraction unit, written fr, takes one share of the space that is left.'
          },
          {
            type: 'code',
            lang: 'css',
            code: `.grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}`
          },
          {
            type: 'p',
            text: 'Repeat(2, 1fr) means two equal columns. It is shorter than writing 1fr 1fr and easier to change. Gap sets the space between rows and columns.'
          },
          {
            type: 'p',
            text: 'A fraction is not a fixed width. A 1fr track also has an automatic minimum size based on its content, so one long word can push a column wider than its neighbour. minmax(0, 1fr) removes that automatic minimum and lets the track shrink.'
          },
          {
            type: 'note',
            text: 'A grid item can be smaller than its track, but the track still keeps its share of the row. Use minmax(0, 1fr) when long content needs to shrink instead of expanding the grid.'
          }
        ],
        quiz: {
          question: 'Two columns are 1fr 1fr. One cell holds a long unbreakable word. Why can the columns become unequal?',
          options: [
            'Because 1fr ignores the content of its track.',
            'Because each track has an automatic minimum size based on its content.',
            'Because gap is not counted in the free space.'
          ],
          answer: 1,
          explanation: 'The content minimum can make one track wider. minmax(0, 1fr) lets it shrink below that minimum.'
        },
        challenge: {
          prompt:
            'Turn the grid into a two-column layout with equal tracks that can shrink past long content, and a 1rem gap.',
          requirements: [
            'Target the .grid container.',
            'Set display to grid.',
            'Use two equal, shrinkable tracks with minmax(0, 1fr), written separately or using repeat(2, …).',
            'Set gap to 1rem.'
          ],
          starter: `/* Two equal columns that can shrink. */\n\n`,
          solution: `.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}`,
          hint: 'The track list goes on the container. minmax(0, 1fr) keeps the two tracks equal while allowing their content minimum to be ignored.',
          tests: [
            {
              label: 'The grid is a grid container.',
              run: ({ computed }) => computed('.grid').display === 'grid'
            },
            {
              label: 'There are two shrinkable equal columns.',
              run: ({ css }) =>
                cssHas(css, '.grid', 'grid-template-columns', 'repeat(2, minmax(0, 1fr))') ||
                cssHas(css, '.grid', 'grid-template-columns', 'minmax(0, 1fr) minmax(0, 1fr)')
            },
            {
              label: 'The gap is 1rem.',
              run: ({ computed }) => computed('.grid').rowGap === '16px' && computed('.grid').columnGap === '16px'
            }
          ]
        }
      },
      {
        id: 'css-10',
        title: 'Place items on the grid',
        minutes: 9,
        xp: 25,
        language: 'css',
        preview: placementPreview,
        objective: 'Span one item across every column of a two-column grid.',
        theory: [
          {
            type: 'p',
            text: 'Grid items land in the next open cell, row by row. You can place one item by hand. Grid-column: 1 / -1 starts at the first column line and ends at the last one, so the item spans the full explicit grid. Lines are not tracks: a two-column grid has three column lines.'
          },
          {
            type: 'code',
            lang: 'css',
            code: `.panel {
  display: grid;
  grid-template-columns: 1fr 3fr;
  gap: 0.5rem;
}

.banner {
  grid-column: 1 / -1;
}`
          },
          {
            type: 'p',
            text: 'The first column takes one share and the second takes three. The banner spans both, then the side and main sections fill the next row in that order. Items beyond the explicit rows land in implicit rows, which the grid creates as needed.'
          },
          {
            type: 'note',
            text: 'Line numbers start at 1. The last line is -1. Spanning 1 / -1 works even when the number of columns changes later, but it only covers the explicit grid.'
          }
        ],
        quiz: {
          question: 'What does grid-column: 1 / -1 do in a three-column explicit grid?',
          options: [
            'Spans from the first line to the last, covering all three columns.',
            'Places the item in column 1 only.',
            'Creates a new implicit column at the end.'
          ],
          answer: 0,
          explanation: 'Line 1 is the start and -1 is the last explicit line, so the item covers every explicit column.'
        },
        challenge: {
          prompt:
            'Build a two-column grid where the first column takes one share and the second takes two. Make the header span the full row.',
          requirements: [
            'Target the .grid container.',
            'Set display to grid.',
            'Set grid-template-columns to 1fr 2fr.',
            'Set gap to 1rem.',
            'Make .wide span from the first line to the last line.'
          ],
          starter: `/* Two tracks, one full-width header. */\n\n`,
          solution: `.grid {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 1rem;
}

.wide {
  grid-column: 1 / -1;
}`,
          hint: 'The header gets its own .wide rule. Grid-column: 1 / -1 spans the full grid.',
          tests: [
            {
              label: 'The grid is a grid container.',
              run: ({ computed }) => computed('.grid').display === 'grid'
            },
            {
              label: 'The columns are 1fr and 2fr.',
              run: ({ css }) => cssHas(css, '.grid', 'grid-template-columns', '1fr 2fr')
            },
            {
              label: 'The gap is 1rem.',
              run: ({ computed }) => computed('.grid').rowGap === '16px' && computed('.grid').columnGap === '16px'
            },
            {
              label: 'The wide item spans every column.',
              run: ({ computed, layout }) => {
                const style = computed('.wide');
                return style.gridColumnStart === '1' && style.gridColumnEnd === '-1' &&
                  Math.abs(layout('.wide').width - layout('.grid').width) < 1;
              }
            }
          ]
        }
      },
      {
        id: 'css-11',
        title: 'A page that bends',
        minutes: 10,
        xp: 25,
        language: 'css',
        preview: responsivePreview,
        objective: 'Start with one column and add a second column at a wider screen.',
        theory: [
          {
            type: 'p',
            text: 'A responsive page starts with the small screen. Write the one-column layout first, then add a media query for wider screens. This keeps the phone layout simple instead of overriding a desktop layout.'
          },
          {
            type: 'code',
            lang: 'css',
            code: `.page {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

@media (min-width: 720px) {
  .page {
    grid-template-columns: 3fr 1fr;
  }
}`
          },
          {
            type: 'p',
            text: 'A media query applies its rules only when the condition is true. Min-width: 720px means 720 pixels and wider. Below that, the single column stays in place. Test just below, at, and just above the breakpoint; a query that works at 728px can still fail at 719px.'
          },
          {
            type: 'p',
            text: 'Choose the breakpoint where the content needs more room, not where a popular device happens to sit. In a media query, em and rem are based on the initial font size, not on a root font-size declaration later in your stylesheet, so a 40em query does not move when you style the page.'
          },
          {
            type: 'note',
            text: 'Use em or rem in breakpoints when you can. They follow the reader initial font size, while pixels stay fixed.'
          }
        ],
        quiz: {
          question: 'A media query says (min-width: 40em). What does 40em mean there?',
          options: [
            '40 times your CSS root font-size declaration.',
            '40 times the current element font size.',
            '40 times the initial font size, before your CSS changes it.'
          ],
          answer: 2,
          explanation: 'Media query em units use the initial font size. A later :root font-size rule does not change the breakpoint.'
        },
        challenge: {
          prompt:
            'Start the layout as one column with a 1.5rem gap. At 640px and wider, change it to a 2fr and 1fr grid.',
          requirements: [
            'Set .layout display to grid.',
            'Set the base grid-template-columns to 1fr.',
            'Set the gap to 1.5rem.',
            'Add a media query for min-width: 640px.',
            'Inside the media query, set .layout grid-template-columns to 2fr 1fr.'
          ],
          starter: `/* One column first, then two. */\n\n`,
          solution: `.layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
}

@media (min-width: 640px) {
  .layout {
    grid-template-columns: 2fr 1fr;
  }
}`,
          hint: 'The base rule holds one column. The wider rule belongs inside @media (min-width: 640px).',
          tests: [
            {
              label: 'The layout is a grid container.',
              widths: [320, 639, 640, 641],
              run: ({ at }) => [320, 639, 640, 641, 1024].every(
                (width) => at(width).computed('.layout').display === 'grid'
              )
            },
            {
              label: 'The small screen uses one column.',
              run: ({ at }) => [320, 639].every(
                (width) => at(width).computed('.layout').gridTemplateColumns.split(' ').length === 1
              )
            },
            {
              label: 'The gap is 1.5rem.',
              run: ({ at }) => [320, 639, 640, 641, 1024].every((width) => {
                const style = at(width).computed('.layout');
                return style.rowGap === '24px' && style.columnGap === '24px';
              })
            },
            {
              label: 'The wider screen gets two columns.',
              run: ({ at }) => [640, 641, 1024].every((width) => {
                const tracks = at(width).computed('.layout').gridTemplateColumns.split(' ').map(Number.parseFloat);
                return tracks.length === 2 && Math.abs(tracks[0] - 2 * tracks[1]) < 1;
              })
            },
            {
              label: 'There is a min-width 640px media query.',
              run: ({ css }) => /@media[^{]*min-width: *640px/i.test(css)
            }
          ]
        }
      },
      {
        id: 'css-12',
        title: 'Milestone: a responsive notes page',
        minutes: 14,
        xp: 40,
        language: 'css',
        preview: capstonePreview,
        objective: 'Build a full page with a flexible header, a responsive layout, and a card grid.',
        theory: [
          {
            type: 'p',
            text: 'This is the layout milestone, not the end of the CSS course. The page is centered and capped at a readable width. The header is a flex row that wraps. The body starts as one column, then splits into content and an index at 720 pixels.'
          },
          {
            type: 'code',
            lang: 'css',
            code: `.page {
  max-width: 60rem;
  margin: 0 auto;
  padding: 1.5rem;
}

.top {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: center;
  justify-content: space-between;
}`
          },
          {
            type: 'p',
            text: 'The cards use their own grid. One column on a phone, two equal columns from 720 pixels. The outer layout can change at the same breakpoint or a different one. Work in stages: shell, header, outer layout, cards, then verification at narrow and wide widths.'
          },
          {
            type: 'p',
            text: 'The starter already holds the page shell, so you can spend attention on the header and the two grids. Passing this milestone means the layout holds at both widths; it does not mean every CSS topic is finished. The guided project A reading room is the next place to apply it.'
          },
          {
            type: 'note',
            text: 'Keep the small screen rules outside the media query. The media query should add to the base layout, not repeat it.'
          }
        ],
        quiz: {
          question: 'Which rule keeps the page from growing wider than 60rem?',
          options: ['width: 100%', 'max-width: 60rem', 'min-width: 60rem'],
          answer: 1,
          explanation: 'Max-width caps the page at 60rem while still allowing it to shrink on a phone.'
        },
        challenge: {
          prompt:
            'Complete the milestone page. The shell is provided; add the wrapping header, the one-column body that becomes two columns at 720px, and the one-column card grid that becomes two columns at the same breakpoint.',
          requirements: [
            'Cap .page at 60rem, center it with auto side margins, and add 1.5rem padding.',
            'Set .top display to flex, flex-wrap to wrap, gap to 1rem, align-items to center, and justify-content to space-between.',
            'Set .layout display to grid, grid-template-columns to 1fr, and gap to 1.5rem.',
            'Set .cards display to grid, grid-template-columns to 1fr, and gap to 1rem.',
            'At min-width 720px, set .layout to 2fr 1fr and .cards to repeat(2, 1fr).'
          ],
          starter: `.page {
  max-width: 60rem;
  margin: 0 auto;
  padding: 1.5rem;
}

/* Add the header and the two grids below. */
`,
          hint: 'Write the small screen layout first. Then the 720px media query changes only the two grid-template-columns values. Check the page at 719px and 720px before you finish.',
          solution: `.page {
  max-width: 60rem;
  margin: 0 auto;
  padding: 1.5rem;
}

.top {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: center;
  justify-content: space-between;
}

.layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
}

.cards {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

@media (min-width: 720px) {
  .layout {
    grid-template-columns: 2fr 1fr;
  }

  .cards {
    grid-template-columns: repeat(2, 1fr);
  }
}`,
          tests: [
            {
              label: 'The page is capped at 60rem.',
              run: ({ computed }) => computed('.page').maxWidth === '960px'
            },
            {
              label: 'The page is centered with auto side margins.',
              widths: [1280],
              run: ({ at }) => {
                const { computed, layout, doc } = at(1280);
                const style = computed('.page');
                const box = layout('.page');
                return Math.abs(Number.parseFloat(style.marginLeft) - Number.parseFloat(style.marginRight)) < 1 &&
                  Math.abs(box.x + box.width / 2 - doc.documentElement.clientWidth / 2) < 1;
              }
            },
            {
              label: 'The page has 1.5rem of padding on every side.',
              run: ({ computed }) => ['Top', 'Right', 'Bottom', 'Left'].every(
                (side) => computed('.page')['padding' + side] === '24px'
              )
            },
            {
              label: 'The header is a wrapping flex row.',
              run: ({ computed }) => {
                const style = computed('.top');
                return style.display === 'flex' && style.flexDirection === 'row' && style.flexWrap === 'wrap';
              }
            },
            {
              label: 'The header has a 1rem gap, aligns to center, and spreads items apart.',
              observe: ({ computed }) => {
                const style = computed('.top');
                return `Observed row gap ${style.rowGap}, column gap ${style.columnGap}, align-items ${style.alignItems}, justify-content ${style.justifyContent}.`;
              },
              run: ({ computed }) => {
                const style = computed('.top');
                return style.rowGap === '16px' && style.columnGap === '16px' &&
                  style.alignItems === 'center' && style.justifyContent === 'space-between';
              }
            },
            {
              label: 'The body uses grid with a 1.5rem gap at every assessed width.',
              widths: [320, 375, 719, 720, 721],
              run: ({ at }) => [320, 375, 719, 720, 721, 1024].every((width) => {
                const style = at(width).computed('.layout');
                return style.display === 'grid' && style.rowGap === '24px' && style.columnGap === '24px';
              })
            },
            {
              label: 'The cards use grid with a 1rem gap at every assessed width.',
              run: ({ at }) => [320, 375, 719, 720, 721, 1024].every((width) => {
                const style = at(width).computed('.cards');
                return style.display === 'grid' && style.rowGap === '16px' && style.columnGap === '16px';
              })
            },
            {
              label: 'Below 720px both grids stack without horizontal overflow.',
              run: ({ at }) => [320, 375, 719].every((width) => {
                const { doc, layout } = at(width);
                const cards = layout('.cards');
                const index = layout('.side');
                const first = layout('.card:first-child');
                const second = layout('.card:last-child');
                return Math.abs(cards.x - index.x) < 1 && index.y > cards.y &&
                  Math.abs(first.x - second.x) < 1 && second.y > first.y &&
                  doc.documentElement.scrollWidth <= width;
              })
            },
            {
              label: 'From 720px, the body uses a 2:1 split and the cards have equal columns.',
              run: ({ at }) => [720, 721, 1024].every((width) => {
                const { computed, layout, doc } = at(width);
                const cards = layout('.cards');
                const index = layout('.side');
                const first = layout('.card:first-child');
                const second = layout('.card:last-child');
                return computed('.layout').gridTemplateColumns.split(' ').length === 2 &&
                  computed('.cards').gridTemplateColumns.split(' ').length === 2 &&
                  Math.abs(cards.width - 2 * index.width) < 1 && index.x > cards.x &&
                  Math.abs(first.width - second.width) < 1 && second.x > first.x &&
                  doc.documentElement.scrollWidth <= width;
              })
            }
          ]
        }
      }
    ]
  }
];

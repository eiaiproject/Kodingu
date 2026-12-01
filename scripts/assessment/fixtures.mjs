import { readFileSync } from 'node:fs';
import { alternativeFor } from './alternatives.mjs';

const criterionCases = JSON.parse(readFileSync(new URL('./criterion-cases.json', import.meta.url), 'utf8'));
const missing = {
  'html-01': [' initial-scale=1', ''],
  'html-02': ['</h3>', '</h3><h3>Extra</h3>'],
  'html-03': ['<strong>Do not</strong>', 'Do not'],
  'html-04': ['id="details"', 'id="missing"'],
  'html-05': ['>Bake<', '>Cool<'],
  'html-06': ['alt="A vermilion square"', 'alt=""'],
  'html-07': ['<cite>', '<span>'],
  'html-08': ['&lt;p', '<p'],
  'html-09': ['<figcaption>', '<p>'],
  'html-10': ['<article>', '<section>'],
  'html-11': ['for="name"', 'for="missing"'],
  'html-12': ['autocomplete="email"', 'autocomplete="off"'],
  'html-13': ['value="css"', 'value="js"'],
  'html-14': ['scope="col"', 'scope="row"'],
  'html-15': ['>18<', '>23<'],
  'html-16': ['initial-scale=1', 'initial-scale=2'],
  'html-17': ['href="#summary"', 'href="#wrong"'],
  'html-18': ['class="term"', 'class="other"'],
  'html-19': ['<!-- Field notes -->', '<!-- Other notes -->'],
  'html-20': ['href="#notes"', 'href="#other"'],
  'html-21': ['content="index, follow"', 'content="noindex, follow"'],
  'html-22': ['summary_large_image', 'summary'],
  'html-23': ['"@type": "Course"', '"@type": "Event"'],
  'html-24': ['960w', '961w'],
  'html-25': ['kind="captions"', 'kind="subtitles"'],
  'html-26': ['href="#main"', 'href="#missing"'],
  'html-27': ['name="contact"', 'name="alternate"'],
  'html-28': ['minlength="2"', 'minlength="1"'],
  'html-29': ['loading="lazy"', 'loading="eager"'],
  'html-30': ['role="img"', 'role="presentation"'],
  'html-31': ['aria-describedby="chart-desc"', 'aria-describedby="absent"'],
  'html-32': ['mailto:hello@example.com', 'mailto:other@example.com'],
  'css-01': ['#275da8', '#000'],
  'css-02': ['font-weight: 600', 'font-weight: 400'],
  'css-03': ['#b23a2f', '#000'],
  'css-04': ['#b23a2f', '#f3efe6'],
  'css-05': ['line-height: 1.6', 'line-height: 16px'],
  'css-06': ['width: 240px', 'width: 140px'],
  'css-07': ['flex-wrap: wrap', 'flex-wrap: nowrap'],
  'css-08': ['justify-content: center', 'justify-content: start'],
  'css-09': ['display: grid', 'display: block'],
  'css-10': ['grid-column: 1 / -1', 'grid-column: 1 / 2'],
  'css-11': ['640px', '641px'],
  'css-12': ['display: grid;', 'display: block;'],
  'css-13': ['--accent, #275da8', '--accent, #000'],
  'css-14': ['position: absolute', 'position: static'],
  'css-15': ['transition: none;', ''],
  'css-16': ['border-radius: 0.75rem', 'border-radius: 0'],
  'css-17': ['outline-offset: 2px', 'outline-offset: 0'],
  'css-18': ['width: 20rem;', ''],
  'css-19': ['60ch', '90ch'],
  'js-01': ['count = count + 1;', 'count = count;'],
  'js-02': ['.toLowerCase()', '.toUpperCase()'],
  'js-03': ['Keep going.', 'Incorrect.'],
  'js-04': ['Plan', 'Other'],
  'js-05': ['return amount * 1.2;', 'return ({ 25: 30, 40: 48 })[amount] ?? amount;'],
  'js-06': ['querySelectorAll(\'.note\')', 'querySelectorAll(\'.missing\')'],
  'js-07': ['count += 1;', 'count += 2;'],
  'js-08': ['Note ${count}', 'Entry ${count}'],
  'js-09': ['lesson[field]', 'lesson.title'],
  'js-10': ['item.textContent = topic;', 'item.innerHTML = topic;'],
  'js-11': ['error.name', "'Error'"],
  'js-12': ['same number', 'different number'],
  'js-13': ['count += 1;', 'count += 2;'],
  'js-14': ['this.title = title;', "this.title = 'Other';"],
  'js-15': ["    const payload = await load(scenario);", "    const payload = await loadPayload(scenario);"],
  'js-16': ['minutes: 9', 'minutes: 10'],
  'js-17': ['  event.preventDefault();\n  showData();', '  event.preventDefault();'],
  'js-18': ['No draft saved.', 'Wrong draft.'],
  'js-19': ['Number(profile.lessons)', 'String(profile.lessons)'],
  'extra-html-01': ['2026-11-14', '2026-11-15'],
  'extra-html-02': ['scope="row"', 'scope="col"'],
  'extra-css-01': ['grid-template-columns: 1fr auto;', ''],
  'extra-css-02': ['border-top:', 'border-left:'],
  'extra-js-01': ["setAttribute('aria-selected', String(selected))", "setAttribute('aria-selected', 'false')"],
  'extra-js-02': ['words.length', 'words.length + 1']
};

function mutate(source, [from, to], id) {
  if (!source.includes(from)) throw new Error(`Fixture ${id} could not find ${JSON.stringify(from)}`);
  return source.replace(from, to);
}

export function assessmentFixtures(exercise) {
  const { id } = exercise;
  const { solution, starter } = exercise.challenge || exercise;
  const alternate = alternativeFor(id, solution);
  const fixture = (kind, source, expected, criterion, extra = {}) => ({
    id: id + '.' + kind, exerciseId: id, kind, expected, criterion, source, ...extra
  });
  const beforeAndAfter = missing[id];
  const wrong = beforeAndAfter && !solution.includes(beforeAndAfter[0]) && id === 'js-15'
    ? solution.replace('const data = await Promise.resolve(JSON.parse(payload));', "const data = { title: 'Field notes', count: 3 };")
    : mutate(solution, beforeAndAfter, id);
  return [
    fixture('authored', solution, 'pass', 'Authored solution', { alternativeKind: 'authored' }),
    fixture('alternative', alternate.source, 'pass', alternate.note,
      { alternativeKind: alternate.kind }),
    fixture('missing', starter, 'fail', 'Starter leaves mandatory work incomplete'),
    fixture('wrong', wrong, 'fail', `Remove or change ${beforeAndAfter[0]}`)
  ];
}

export function alternativeCounts() {
  return import('./alternatives.mjs').then(({ alternativeKindCounts }) => alternativeKindCounts());
}

const edgeCases = JSON.parse(readFileSync(new URL('./edge-cases.json', import.meta.url), 'utf8'));

export function criticalFixtures(exercise) {
  const cases = assessmentFixtures(exercise);
  const { id } = exercise;
  const { solution } = exercise.challenge || exercise;
  const negatives = (edgeCases[id] || []).map(([name, replacement]) => ({
    id: id + '.edge-' + name,
    exerciseId: id,
    kind: 'edge',
    expected: 'fail',
    criterion: 'Change ' + replacement[0],
    source: mutate(solution, replacement, id + '.' + name)
  }));
  const disconnected = disconnectedDisplays[id];
  if (disconnected) {
    negatives.push({
      id: id + '.edge-disconnected-display',
      exerciseId: id,
      kind: 'edge',
      expected: 'fail',
      criterion: 'The displayed values must follow the supplied inputs.',
      source: disconnected
    });
  }
  const variation = validVariations[id];
  const positives = variation ? [{
    id: id + '.valid-variation',
    exerciseId: id,
    kind: 'variation',
    expected: 'pass',
    criterion: variation.note,
    source: mutate(solution, variation.replacement, id + '.valid-variation')
  }] : [];
  return [...cases, ...negatives, ...targetedFixtures(exercise), ...positives];
}

export function targetedFixtures(exercise) {
  const { id } = exercise;
  const { solution, tests } = exercise.challenge || exercise;
  return (criterionCases[id] || []).map(([name, target, from, to]) => {
    const label = target;
    if (!tests.some((test) => test.label === label)) throw new Error(`Unknown criterion for ${id}: ${label}`);
    const fixtureId = id + '.criterion-' + name;
    return {
      id: fixtureId,
      exerciseId: id,
      kind: 'criterion',
      expected: 'fail',
      criterion: label,
      expectedFailedChecks: [label],
      source: mutate(solution, [from, to], fixtureId)
    };
  });
}

const disconnectedDisplays = {
  'js-02': `const course = 'HTML';
const lesson = 12;
const unused = \`\${course.toLowerCase()}/\${lesson}\`;
document.querySelector('#greeting').textContent = 'HTML lesson 12';
document.querySelector('#path').textContent = '/course/html/lesson-12';`,
  'js-05': `function withTax(amount) { return amount * 1.2; }
document.querySelector('#price').textContent = 'Total: $30.00';
document.querySelector('#tax').textContent = 'Tax: $5.00';
document.querySelector('#second').textContent = 'Total: $48.00';`
};


const validVariations = {
  'js-06': {
    note: 'Uses querySelectorAll on the main element.',
    replacement: ["document.querySelectorAll('.note')", "document.querySelector('main').querySelectorAll('.note')"]
  },
  'js-10': {
    note: 'A comment about innerHTML does not affect safe text insertion.',
    replacement: ['item.textContent = topic;', '// textContent keeps the topic literal, unlike innerHTML.\n  item.textContent = topic;']
  },
  'js-18': {
    note: 'Stores the retrieved string before parsing it.',
    replacement: [
      "const saved = JSON.parse(localStorage.getItem('kodingu.profile'));",
      "const stored = localStorage.getItem('kodingu.profile');\nconst saved = JSON.parse(stored);"
    ]
  }
};

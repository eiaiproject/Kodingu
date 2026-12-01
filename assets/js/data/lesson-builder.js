import {
  cssHas as cssHasRule,
  cssIncludes as cssIncludesRule,
  textOf,
  textsOf
} from './data-helpers.js';

export const p = (text) => ({ type: 'p', text });
export const note = (text) => ({ type: 'note', text });
export const code = (lang, source) => ({ type: 'code', lang, code: source });

export const quiz = (question, options, answer, explanation) => ({
  question,
  options,
  answer,
  explanation
});

export const challenge = (prompt, requirements, starter, solution, hint, tests) => ({
  prompt,
  requirements,
  starter,
  solution,
  hint,
  tests
});

export const lesson = (id, title, minutes, objective, theory, ...practice) => {
  const [quizData, challengeData, extra = {}] = practice;
  return {
    id,
    title,
    minutes,
    xp: 25,
    ...extra,
    objective,
    theory,
    quiz: quizData,
    challenge: challengeData
  };
};

export const lessonModule = (id, title, description, lessons, extra = {}) => ({
  id,
  title,
  description,
  ...extra,
  lessons
});

const makeTest = (label, run, probe, evidence) => ({
  label,
  run,
  ...(probe ? { probe } : {}),
  ...(evidence ? { evidence } : {})
});

export const check = (label, run) => makeTest(label, run);
export const raw = (label, pattern) =>
  makeTest(
    label,
    ({ raw: source }) => pattern.test(source),
    { kind: 'raw', pattern: pattern.source, flags: pattern.flags }
  );
export const exists = (label, selector) => {
  const probe = { kind: 'exists', selector };
  return makeTest(
    label,
    ({ doc }) => Boolean(doc.querySelector(selector)),
    probe,
    probe
  );
};
export const text = (label, selector, expected) => {
  const probe = { kind: 'text', selector, expected };
  return makeTest(
    label,
    ({ doc }) => textOf(doc, selector) === expected,
    probe,
    probe
  );
};
export const texts = (label, selector, expected) => {
  const probe = { kind: 'texts', selector, expected };
  return makeTest(
    label,
    ({ doc }) => textsOf(doc, selector).join('|') === expected.join('|'),
    probe,
    probe
  );
};
export const attr = (label, selector, name, expected) => {
  const probe = { kind: 'attr', selector, name, expected };
  return makeTest(
    label,
    ({ doc }) => doc.querySelector(selector)?.getAttribute(name) === expected,
    probe,
    probe
  );
};
export const attrIncludes = (label, selector, name, expected) => {
  const probe = { kind: 'attrIncludes', selector, name, expected };
  return makeTest(
    label,
    ({ doc }) => (doc.querySelector(selector)?.getAttribute(name) || '').includes(expected),
    probe,
    probe
  );
};
export const attrStarts = (label, selector, name, expected) => {
  const probe = { kind: 'attrStarts', selector, name, expected };
  return makeTest(
    label,
    ({ doc }) => (doc.querySelector(selector)?.getAttribute(name) || '').startsWith(expected),
    probe,
    probe
  );
};
export const count = (label, selector, expected) => {
  const probe = { kind: 'count', selector, expected };
  return makeTest(
    label,
    ({ doc }) => doc.querySelectorAll(selector).length === expected,
    probe,
    probe
  );
};

export const css = (label, selector, property, expected, media) => {
  const probe = { kind: 'css', selector, property, expected, media };
  return makeTest(
    label,
    ({ css: source }) => cssHasRule(source, selector, property, expected, media),
    probe,
    probe
  );
};
export const cssIncludes = (label, selector, property, expected) => {
  const probe = { kind: 'cssIncludes', selector, property, expected };
  return makeTest(
    label,
    ({ css: source }) => cssIncludesRule(source, selector, property, expected),
    probe,
    probe
  );
};

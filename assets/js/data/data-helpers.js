export const normalize = (value) => (value || '').replace(/\s+/g, ' ').trim();

export const textOf = (doc, selector) => normalize(doc.querySelector(selector)?.textContent);

export const textsOf = (doc, selector) =>
  Array.from(doc.querySelectorAll(selector)).map((node) => normalize(node.textContent));

export function uniqueMetadata(doc, selector) {
  const entries = doc.querySelectorAll(selector);
  return entries.length === 1 && entries[0].parentElement === doc.head ? entries[0] : null;
}

export function parseJsonLd(doc) {
  const node = uniqueMetadata(doc, 'script[type="application/ld+json" i]');
  if (!node) return null;
  try {
    const value = JSON.parse(node.textContent);
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

function mediaText(value) {
  return value.trim().toLowerCase().replace(/^(?:all|screen) and /, '')
    .replace(/^\((.*)\)$/, '$1').split(':').map((part) => part.trim()).join(':');
}

export function parseCss(css, media = null) {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  const rules = Array.from(sheet.cssRules);
  if (media === null) return rules.filter((rule) => rule instanceof CSSStyleRule);
  return rules
    .filter((rule) => rule instanceof CSSMediaRule && Array.from(rule.media).some((query) => mediaText(query) === mediaText(media)))
    .flatMap((rule) => Array.from(rule.cssRules))
    .filter((rule) => rule instanceof CSSStyleRule);
}

function selectorEnd(source, start) {
  let quote = '';
  let depth = 0;
  for (let index = start; index < source.length; index += 1) {
    const character = source[index];
    if (character === '\\') {
      index += 1;
    } else if (quote) {
      if (character === quote) quote = '';
    } else if (character === '"' || character === "'") {
      quote = character;
    } else if (character === '(' || character === '[') {
      depth += 1;
    } else if (character === ')' || character === ']') {
      depth -= 1;
    } else if (depth === 0 && character === ',') {
      return index;
    }
  }
  return source.length;
}

export function hasSelector(rule, selector) {
  const source = rule.selectorText;
  let start = 0;
  while (start < source.length) {
    const end = selectorEnd(source, start);
    if (source.slice(start, end).trim() === selector) return true;
    start = end + 1;
  }
  return false;
}

export function cssRule(css, selector, media = null) {
  const rules = parseCss(css, media).filter((rule) => hasSelector(rule, selector));
  if (!rules.length) return null;
  const declarations = document.createElement('span').style;
  declarations.cssText = rules.map((rule) => rule.style.cssText).join(' ');
  for (const { style } of rules) {
    for (const property of style) {
      const value = style.getPropertyValue(property);
      if (value && style.getPropertyPriority(property) === 'important') {
        declarations.setProperty(property, value, 'important');
      }
    }
  }
  return { declarations };
}

export function cssValue(css, selector, property, media = null) {
  return cssRule(css, selector, media)?.declarations.getPropertyValue(property).trim() || '';
}

export function cssHas(css, selector, property, expected, media = null) {
  const value = cssValue(css, selector, property, media);
  if (!value || expected === undefined) return Boolean(value);
  const reference = document.createElement('span').style;
  reference.setProperty(property, expected);
  return value === reference.getPropertyValue(property).trim();
}

export function cssIncludes(css, selector, property, needle, media = null) {
  return cssValue(css, selector, property, media).toLowerCase().includes(needle.toLowerCase());
}

export function evaluateProbe(probe, { doc, raw = '', css = '' }) {
  switch (probe.kind) {
    case 'raw':
      return new RegExp(probe.pattern, probe.flags).test(raw);
    case 'exists':
      return Boolean(doc.querySelector(probe.selector));
    case 'text':
      return textOf(doc, probe.selector) === probe.expected;
    case 'texts':
      return textsOf(doc, probe.selector).join('|') === probe.expected.join('|');
    case 'attr':
      return doc.querySelector(probe.selector)?.getAttribute(probe.name) === probe.expected;
    case 'attrIncludes':
      return (doc.querySelector(probe.selector)?.getAttribute(probe.name) || '').includes(probe.expected);
    case 'attrStarts':
      return (doc.querySelector(probe.selector)?.getAttribute(probe.name) || '').startsWith(probe.expected);
    case 'count':
      return doc.querySelectorAll(probe.selector).length === probe.expected;
    case 'css':
      return cssHas(css, probe.selector, probe.property, probe.expected, probe.media);
    case 'cssIncludes':
      return cssIncludes(css, probe.selector, probe.property, probe.expected, probe.media);
    default:
      throw new TypeError(`Unknown check kind: ${probe.kind}`);
  }
}

export function cssOrder(css, selectors, media = null) {
  const rules = parseCss(css, media);
  const positions = selectors.map((selector) => rules.findIndex((rule) => hasSelector(rule, selector)));
  return positions.every(
    (position, index) => position !== -1 && (index === 0 || position > positions[index - 1])
  );
}

export function parseColor(value) {
  const text = String(value || '').trim().toLowerCase();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(text);
  if (hex) {
    const raw = hex[1];
    const full = raw.length === 3 ? raw.split('').map((part) => part + part).join('') : raw;
    return {
      r: Number.parseInt(full.slice(0, 2), 16),
      g: Number.parseInt(full.slice(2, 4), 16),
      b: Number.parseInt(full.slice(4, 6), 16)
    };
  }
  const rgb = /^rgba?\(([^)]+)\)$/.exec(text);
  if (rgb) {
    const parts = rgb[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    if (parts.length >= 3 && parts.slice(0, 3).every((part) => Number.isFinite(part))) {
      return { r: parts[0], g: parts[1], b: parts[2], a: parts[3] ?? 1 };
    }
  }
  return null;
}

function luminance({ r, g, b }) {
  const channel = (value) => {
    const part = value / 255;
    return part <= 0.03928 ? part / 12.92 : Math.pow((part + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function colorContrast(first, second) {
  if (!first || !second) return 0;
  const one = luminance(first);
  const two = luminance(second);
  return (Math.max(one, two) + 0.05) / (Math.min(one, two) + 0.05);
}

function blend(ink, paper) {
  const alpha = ink.a ?? 1;
  return {
    r: ink.r * alpha + paper.r * (1 - alpha),
    g: ink.g * alpha + paper.g * (1 - alpha),
    b: ink.b * alpha + paper.b * (1 - alpha)
  };
}

export function textContrast(element) {
  const view = element.ownerDocument.defaultView;
  const backgrounds = [];
  for (let node = element; node; node = node.parentElement) {
    const color = parseColor(view.getComputedStyle(node).backgroundColor);
    if (color) backgrounds.push(color);
  }
  const paper = backgrounds.reduceRight((below, above) => blend(above, below), { r: 255, g: 255, b: 255 });
  const ink = parseColor(view.getComputedStyle(element).color);
  return ink ? colorContrast(blend(ink, paper), paper) : 0;
}


export function validViewport(doc) {
  const tags = doc.querySelectorAll('meta[name="viewport" i]');
  if (tags.length !== 1 || tags[0].parentElement !== doc.head) return false;
  const settings = new Map();
  for (const part of tags[0].content.toLowerCase().split(',')) {
    const [key, value, extra] = part.split('=').map((token) => token.trim());
    if (!key || !value || extra !== undefined || settings.has(key)) return false;
    settings.set(key, value);
  }
  const scale = settings.get('initial-scale') || '';
  return settings.get('width') === 'device-width' && /^0*1(?:\.0+)?$/.test(scale);
}


export function isSuppliedSeal(image) {
  const source = image?.getAttribute('src') || '';
  const data = /^data:image\/svg\+xml(;base64)?,(.+)$/i.exec(source);
  if (!data || data[2].length > 2048) return false;
  try {
    const encoded = decodeURIComponent(data[2]);
    const svg = new DOMParser().parseFromString(data[1] ? atob(encoded) : encoded, 'image/svg+xml').documentElement;
    const rect = svg.firstElementChild;
    return svg.localName === 'svg' && svg.namespaceURI === 'http://www.w3.org/2000/svg' &&
      svg.getAttribute('width') === '160' && svg.getAttribute('height') === '100' &&
      svg.attributes.length === 3 && svg.children.length === 1 &&
      rect.localName === 'rect' && rect.attributes.length === 3 && rect.children.length === 0 &&
      rect.getAttribute('width') === '160' && rect.getAttribute('height') === '100' &&
      rect.getAttribute('fill')?.toLowerCase() === '#b23a2f';
  } catch {
    return false;
  }
}

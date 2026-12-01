// Valid-alternative solutions for the labelled assessment corpus.
// Every exercise has an entry. `semantic` changes structure, encoding, units,
// property form or algorithm; `construct-limited` records why the authored
// contract leaves only formatting freedom.

const swap = (from, to) => (source) => {
  if (!source.includes(from)) throw new Error(`Alternative could not find ${JSON.stringify(from)}`);
  return source.replace(from, to);
};

const wrapBody = (source) =>
  source.replace('<body>', '<body>\n    <main>').replace('</body>', '    </main>\n  </body>');

const cases = {
  'html-01': {
    kind: 'structural',
    note: 'Wraps the heading in a main landmark; the required head metadata is unchanged.',
    build: wrapBody
  },
  'html-02': {
    kind: 'structural',
    note: 'Drops the optional prose paragraphs that the heading contract never requires.',
    build: (source) => source.replace(/\n\s*<p>[^<]*<\/p>/g, '')
  },
  'html-03': {
    kind: 'structural',
    note: 'Places the required sentence inside a main landmark.',
    build: wrapBody
  },
  'html-04': {
    kind: 'structural',
    note: 'Groups each destination link in a navigation landmark.',
    build: (source) => source.replace(/<p>(<a [^>]*>[^<]*<\/a>)<\/p>/g, '<nav>$1</nav>')
  },
  'html-05': {
    kind: 'semantic',
    note: 'Reorders the unordered supplies; an unordered list carries no sequence.',
    build: swap('<li>Flour</li>\n      <li>Salt</li>', '<li>Salt</li>\n      <li>Flour</li>')
  },
  'html-06': {
    kind: 'semantic',
    note: 'Uses the base64 form of the same supplied SVG image.',
    build: (source) =>
      source.replace(
        /src="[^"]*"/,
        'src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPScxNjAnIGhlaWdodD0nMTAwJz48cmVjdCB3aWR0aD0nMTYwJyBoZWlnaHQ9JzEwMCcgZmlsbD0nI0IyM0EyRicvPjwvc3ZnPg=="'
      )
  },
  'html-07': {
    kind: 'structural',
    note: 'Moves the citation into a footer while keeping it outside and after the quotation.',
    build: swap('<p>From <cite>Kodingu field notes</cite></p>', '<footer><cite>Kodingu field notes</cite></footer>')
  },
  'html-08': {
    kind: 'semantic',
    note: 'Uses the valid uppercase named character references &LT; and &GT;.',
    build: (source) => source.replaceAll('&lt;', '&LT;').replaceAll('&gt;', '&GT;')
  },
  'html-09': {
    kind: 'structural',
    note: 'Places the caption before the image; figcaption may be the first child of figure.',
    build: (source) => source
      .replace('      <figcaption>The Kodingu seal</figcaption>\n', '')
      .replace('      <img ', '      <figcaption>The Kodingu seal</figcaption>\n      <img ')
  },
  'html-10': {
    kind: 'semantic',
    note: 'Adds explicit landmark roles to the already semantic regions.',
    build: (source) =>
      source
        .replace('<header>', '<header role="banner">')
        .replace('<main>', '<main role="main">')
        .replace('<footer>', '<footer role="contentinfo">')
  },
  'html-11': {
    kind: 'structural',
    note: 'Places the input before its label; the explicit for association still controls it.',
    build: swap('      <label for="name">Name</label>\n      <input id="name" name="name" type="text">',
      '      <input id="name" name="name" type="text">\n      <label for="name">Name</label>')
  },
  'html-12': {
    kind: 'structural',
    note: 'Groups the labelled control in a fieldset with a legend.',
    build: (source) =>
      source
        .replace('<form>\n      <label for="email">', '<form>\n      <fieldset>\n        <legend>Subscribe</legend>\n        <label for="email">')
        .replace('      <button type="submit">Subscribe</button>\n    </form>',
          '        <button type="submit">Subscribe</button>\n      </fieldset>\n    </form>')
  },
  'html-13': {
    kind: 'structural',
    note: 'Places the submit button before the labelled control.',
    build: (source) =>
      source
        .replace('      <label for="topic">Topic</label>',
          '      <button type="submit">Send</button>\n      <label for="topic">Topic</label>')
        .replace('      <button type="submit">Send</button>\n    </form>', '    </form>')
  },
  'html-14': {
    kind: 'structural',
    note: 'Adds an explicit colgroup while leaving the required header and body cells intact.',
    build: swap('    <table>\n      <caption>', '    <table>\n      <colgroup><col span="2"></colgroup>\n      <caption>')
  },
  'html-15': {
    kind: 'structural',
    note: 'Adds an explicit colgroup; row and column headers keep their scopes.',
    build: swap('    <table>\n      <caption>', '    <table>\n      <colgroup><col span="2"></colgroup>\n      <caption>')
  },
  'html-16': {
    kind: 'structural',
    note: 'Adds a theme-color hint and wraps the heading in main; required metadata is unchanged.',
    build: (source) =>
      wrapBody(source.replace('<meta charset="UTF-8">',
        '<meta charset="UTF-8">\n    <meta name="theme-color" content="#f3efe6">'))
  },
  'html-17': {
    kind: 'structural',
    note: 'Makes the jump link a navigation landmark.',
    build: swap('<p><a href="#summary">Jump to summary</a></p>', '<nav><a href="#summary">Jump to summary</a></nav>')
  },
  'html-18': {
    kind: 'structural',
    note: 'Wraps the grouped notes and the term paragraph in a main landmark.',
    build: wrapBody
  },
  'html-19': {
    kind: 'structural',
    note: 'Moves the single comment after the list inside main and labels the landmark.',
    build: (source) =>
      source
        .replace('    <!-- Field notes -->\n', '')
        .replace('<main>', '<main aria-label="Field notes">')
        .replace('    </main>', '    </main>\n    <!-- Field notes -->')
  },
  'html-20': {
    kind: 'structural',
    note: 'Groups the required list in a navigation landmark inside the article.',
    build: (source) => source
      .replace('<ul>', '<nav aria-label="Sections">\n          <ul>')
      .replace('        </ul>', '        </ul>\n        </nav>')
  },
  'html-21': {
    kind: 'semantic',
    note: 'Uses the explicit index permission without the optional follow token.',
    build: swap('content="index, follow"', 'content="index"')
  },
  'html-22': {
    kind: 'semantic',
    note: 'Uses a different absolute HTTPS image host and adds a site name.',
    build: (source) =>
      source
        .replace('https://example.com/field-notes.png', 'https://cdn.example.com/notes/cover.png')
        .replace('    <meta name="twitter:card"', '    <meta property="og:site_name" content="Kodingu">\n    <meta name="twitter:card"')
  },
  'html-23': {
    kind: 'semantic',
    note: 'Adds valid Course properties without changing the required type, name or provider.',
    build: swap('"description": "Learn the structure of a web page.",',
      '"description": "Learn the structure of a web page.",\n      "inLanguage": "en",')
  },
  'html-24': {
    kind: 'semantic',
    note: 'Offers the same width candidates in the opposite order; srcset is a set.',
    build: swap('field-notes-480.jpg 480w, field-notes-960.jpg 960w', 'field-notes-960.jpg 960w, field-notes-480.jpg 480w')
  },
  'html-25': {
    kind: 'structural',
    note: 'Groups the video with a figure caption and marks the captions track as default.',
    build: (source) =>
      source
        .replace('    <video', '    <figure>\n    <video')
        .replace('    </video>', '    </video>\n    <figcaption>Field notes tour</figcaption>\n    </figure>')
        .replace('<track kind="captions"', '<track default kind="captions"')
  },
  'html-26': {
    kind: 'structural',
    note: 'Wraps the navigation link in a list inside the labelled nav element.',
    build: swap('    <nav aria-label="Main">\n      <a href="index.html">Home</a>\n    </nav>',
      '    <nav aria-label="Main">\n      <ul>\n        <li><a href="index.html">Home</a></li>\n      </ul>\n    </nav>')
  },
  'html-27': {
    kind: 'structural',
    note: 'Wraps each radio in its label while keeping the required explicit for association.',
    build: (source) =>
      source
        .replace('        <label for="contact-email">Email</label>\n        <input id="contact-email" type="radio" name="contact" value="email" checked>',
          '        <label for="contact-email">Email\n          <input id="contact-email" type="radio" name="contact" value="email" checked>\n        </label>')
        .replace('        <label for="contact-phone">Phone</label>\n        <input id="contact-phone" type="radio" name="contact" value="phone">',
          '        <label for="contact-phone">Phone\n          <input id="contact-phone" type="radio" name="contact" value="phone">\n        </label>')
  },
  'html-28': {
    kind: 'structural',
    note: 'Wraps each input in its label while keeping the explicit for association.',
    build: (source) =>
      source
        .replace('      <label for="email">Email</label>\n      <input id="email" name="email" type="email" required>',
          '      <label for="email">Email\n        <input id="email" name="email" type="email" required>\n      </label>')
        .replace('      <label for="name">Name</label>\n      <input id="name" name="name" type="text" minlength="2" required>',
          '      <label for="name">Name\n        <input id="name" name="name" type="text" minlength="2" required>\n      </label>')
  },
  'html-29': {
    kind: 'semantic',
    note: 'Uses numeric character references for the srcdoc markup.',
    build: swap('srcdoc="&lt;p&gt;Field notes&lt;/p&gt;"', 'srcdoc="&#60;p&#62;Field notes&#60;/p&#62;"')
  },
  'html-30': {
    kind: 'structural',
    note: 'Provides the fallback as a paragraph inside the canvas.',
    build: swap('      A bar chart of three notes.\n', '      <p>A bar chart of three notes.</p>\n')
  },
  'html-31': {
    kind: 'structural',
    note: 'Groups the rectangle in a g element inside the SVG.',
    build: swap('      <rect x="20" y="18" width="80" height="24" fill="#b23a2f"></rect>',
      '      <g>\n        <rect x="20" y="18" width="80" height="24" fill="#b23a2f"></rect>\n      </g>')
  },
  'html-32': {
    kind: 'semantic',
    note: 'Adds lazy decoding hints and a main landmark; the required ampersand entity remains.',
    build: (source) =>
      wrapBody(source.replace('alt="A vermilion seal">', 'alt="A vermilion seal" loading="lazy" decoding="async">'))
  },
  'css-01': {
    kind: 'semantic',
    note: 'Uses the equivalent rgb() color value while keeping the explicit declaration form.',
    build: swap('color: #275da8;', 'color: rgb(39, 93, 168);')
  },
  'css-02': {
    kind: 'semantic',
    note: 'Uses rgb() color values; CSSOM resolves them to the same colors.',
    build: (source) =>
      source.replace('#1f1d1a', 'rgb(31, 29, 26)').replace('#b23a2f', 'rgb(178, 58, 47)')
  },
  'css-03': {
    kind: 'semantic',
    note: 'Uses rgb() color values while preserving specificity and source order.',
    build: (source) =>
      source.replaceAll('#b23a2f', 'rgb(178, 58, 47)').replaceAll('#275da8', 'rgb(39, 93, 168)').replaceAll('#1f1d1a', 'rgb(31, 29, 26)')
  },
  'css-04': {
    kind: 'semantic',
    note: 'Uses rgb() values for the text, surface and link colors.',
    build: (source) =>
      source.replace('#1f1d1a', 'rgb(31, 29, 26)').replace('#f3efe6', 'rgb(243, 239, 230)').replace('#b23a2f', 'rgb(178, 58, 47)')
  },
  'css-05': {
    kind: 'semantic',
    note: 'Uses the logical margin-block-end longhand for the paragraph spacing.',
    build: swap('  margin-bottom: 1rem;', '  margin-block-end: 1rem;')
  },
  'css-06': {
    kind: 'semantic',
    note: 'Splits the border into longhands and the margin into logical block and inline values.',
    build: (source) =>
      source
        .replace('  border: 1px solid #1f1d1a;', '  border-width: 1px;\n  border-style: solid;\n  border-color: #1f1d1a;')
        .replace('  margin: 1rem 0;', '  margin-block: 1rem;\n  margin-inline: 0;')
  },
  'css-07': {
    kind: 'semantic',
    note: 'Writes the flex shorthand as its three longhands.',
    build: swap('  flex: 1 1 6rem;', '  flex-grow: 1;\n  flex-shrink: 1;\n  flex-basis: 6rem;')
  },
  'css-08': {
    kind: 'semantic',
    note: 'Uses the logical min-block-size property for the same 12rem floor.',
    build: swap('  min-height: 12rem;', '  min-block-size: 12rem;')
  },
  'css-09': {
    kind: 'semantic',
    note: 'Writes both shrinkable tracks explicitly instead of using repeat().',
    build: (source) =>
      source.replace('repeat(2, minmax(0, 1fr))', 'minmax(0, 1fr) minmax(0, 1fr)').replace('gap: 1rem;', 'gap: 16px;')
  },
  'css-10': {
    kind: 'semantic',
    note: 'Splits the wide span into grid-column-start and grid-column-end.',
    build: swap('  grid-column: 1 / -1;', '  grid-column-start: 1;\n  grid-column-end: -1;')
  },
  'css-11': {
    kind: 'semantic',
    note: 'Adds the screen media type to the required min-width query.',
    build: swap('@media (min-width: 640px)', '@media screen and (min-width: 640px)')
  },
  'css-12': {
    kind: 'semantic',
    note: 'Uses explicit equal tracks and logical padding longhands.',
    build: (source) =>
      source
        .replace('  padding: 1.5rem;', '  padding-block: 1.5rem;\n  padding-inline: 1.5rem;')
        .replace('grid-template-columns: repeat(2, 1fr);', 'grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);')
  },
  'css-13': {
    kind: 'semantic',
    note: 'Uses the background-color longhand and an equivalent rgb() fallback color.',
    build: (source) => source
      .replace('  background: var(--paper);', '  background-color: var(--paper);')
      .replace('var(--accent, #275da8)', 'var(--accent, rgb(39, 93, 168))')
  },
  'css-14': {
    kind: 'semantic',
    note: 'Uses logical inset properties that resolve to the same top and right edges.',
    build: swap('  top: 0;\n  right: 0;', '  inset-block-start: 0;\n  inset-inline-end: 0;')
  },
  'css-15': {
    kind: 'semantic',
    note: 'Uses transition-property and transition-duration longhands plus the accepted 0.15s duration.',
    build: swap('  transition: transform 150ms ease;', '  transition-property: transform;\n  transition-duration: 0.15s;')
  },
  'css-16': {
    kind: 'semantic',
    note: 'Uses rgb() values for the border and surface; CSSOM resolves them to the required colors.',
    build: (source) =>
      source.replace('1px solid #d6cfc2', '1px solid rgb(214, 207, 194)').replace('background: #ffffff', 'background: rgb(255, 255, 255)')
  },
  'css-17': {
    kind: 'semantic',
    note: 'Uses an rgb() outline color and single-quoted generated content.',
    build: (source) =>
      source.replace('outline: 2px solid #b23a2f', 'outline: 2px solid rgb(178, 58, 47)').replace("content: \"New\"", "content: 'New'")
  },
  'css-18': {
    kind: 'semantic',
    note: 'Uses logical padding longhands for the required 1rem on every side.',
    build: swap('  padding: 1rem;', '  padding-block: 1rem;\n  padding-inline: 1rem;')
  },
  'css-19': {
    kind: 'construct-limited',
    note: 'Both checks compare the exact clamp() and 60ch declaration values; only whitespace can vary.',
    build: swap('clamp(1.75rem, 4vw, 2.5rem)', 'clamp(1.75rem , 4vw , 2.5rem)')
  },
  'js-01': {
    kind: 'semantic',
    note: 'Uses the prefix increment form.',
    build: swap('count = count + 1;', '++count;')
  },
  'js-02': {
    kind: 'semantic',
    note: 'Builds the path with concatenation while keeping a template literal for the greeting.',
    build: (source) =>
      source
        .replace('function showLesson(courseName, lessonNumber) {', 'function showLesson(name, number) {')
        .replace('`${courseName} lesson ${lessonNumber}`', '`${name} lesson ${number}`')
        .replace('`/course/${courseName.toLowerCase()}/lesson-${lessonNumber}`',
          "'/course/' + name.toLowerCase() + '/lesson-' + number")
  },
  'js-03': {
    kind: 'semantic',
    note: 'Uses a not-equal draft test while keeping the required if/else, >= and && structure.',
    build: swap('draft > 0 && completed < 10', 'draft !== 0 && completed < 10')
  },
  'js-04': {
    kind: 'semantic',
    note: 'Renames the loop binding and uses appendChild.',
    build: (source) =>
      source.replaceAll('step of steps', 'entry of steps').replaceAll('const item', 'const li')
        .replaceAll('item.textContent = step;', 'li.textContent = entry;').replace('list.append(item);', 'list.appendChild(li);')
  },
  'js-05': {
    kind: 'semantic',
    note: 'Computes the same twenty percent tax with an equivalent addition expression.',
    build: swap('return amount * 1.2;', 'return amount + amount * 0.2;')
  },
  'js-06': {
    kind: 'semantic',
    note: 'Iterates the same querySelectorAll result through its entries iterator.',
    build: swap("document.querySelectorAll('.note').forEach((note, index) => {\n  note.textContent = `Note ${index + 1}`;\n  note.classList.add('is-set');\n});",
      "for (const [index, note] of [...document.querySelectorAll('.note')].entries()) {\n  note.textContent = `Note ${index + 1}`;\n  note.classList.add('is-set');\n}")
  },
  'js-07': {
    kind: 'semantic',
    note: 'Uses the postfix increment and lets textContent coerce the number.',
    build: (source) => source.replace('count += 1;', 'count++;').replace('String(count)', 'count')
  },
  'js-08': {
    kind: 'semantic',
    note: 'Uses postfix increment and concatenation for the labels.',
    build: (source) =>
      source
        .replace('count += 1;', 'count++;')
        .replace('`${count} ${count === 1 ? \'note\' : \'notes\'}`', "count + ' ' + (count === 1 ? 'note' : 'notes')")
        .replace('`Note ${count}`', "'Note ' + count")
  },
  'js-09': {
    kind: 'semantic',
    note: 'Builds the summary with string concatenation while keeping dot and computed property reads.',
    build: swap('`${lesson[field]} minutes`', "String(lesson[field]) + ' minutes'")
  },
  'js-10': {
    kind: 'semantic',
    note: 'Renames the map binding and appends the finished items with spread.',
    build: (source) =>
      source
        .replace('topics.map((topic) => {', 'topics.map((entry) => {')
        .replace('item.textContent = topic;', 'item.textContent = entry;')
        .replace('items.forEach((item) => list.append(item));', 'list.append(...items);')
  },
  'js-11': {
    kind: 'semantic',
    note: 'Renames both catch bindings while preserving both try/catch and parse paths.',
    build: (source) =>
      source.replaceAll('} catch (error) {', '} catch (failure) {').replaceAll('error.name', 'failure.name')
  },
  'js-12': {
    kind: 'semantic',
    note: 'Stores the explicit conversion in a variable before the strict comparison.',
    build: (source) =>
      source.replace("document.querySelector('#value').textContent =\n  count === Number(label) ? 'same number' : 'different';",
        "const converted = Number(label);\ndocument.querySelector('#value').textContent =\n  count === converted ? 'same number' : 'different';")
  },
  'js-13': {
    kind: 'semantic',
    note: 'Returns the prefix increment directly.',
    build: swap('count += 1;\n    return count;', 'return ++count;')
  },
  'js-14': {
    kind: 'semantic',
    note: 'Builds the label with concatenation instead of a template literal.',
    build: swap('return `${this.title} (${this.minutes} min)`;', "return this.title + ' (' + this.minutes + ' min)';")
  },
  'js-15': {
    kind: 'semantic',
    note: 'Builds the same summary with concatenation instead of a template literal.',
    build: swap('`${data.count} notes`', "data.count + ' notes'")
  },
  'js-16': {
    kind: 'semantic',
    note: 'Reverses the object destructuring order while keeping the same bindings.',
    build: swap('const { title, minutes } = lesson;', 'const { minutes, title } = lesson;')
  },
  'js-17': {
    kind: 'semantic',
    note: 'Passes the FormData entries iterator explicitly to Object.fromEntries.',
    build: swap('Object.fromEntries(new FormData(form))', 'Object.fromEntries(new FormData(form).entries())')
  },
  'js-18': {
    kind: 'semantic',
    note: 'Uses Object.is for the missing-key check while keeping the inline parse contract.',
    build: swap("if (draft === null) {\n  document.querySelector('#draft').textContent = 'No draft saved.';\n}",
      "if (Object.is(draft, null)) {\n  document.querySelector('#draft').textContent = 'No draft saved.';\n}")
  },
  'js-19': {
    kind: 'semantic',
    note: 'Stores typeof in a variable before warning and keeps the Number conversion.',
    build: swap("console.warn('lessons should be a number, received', typeof profile.lessons);",
      "const type = typeof profile.lessons;\nconsole.warn('lessons should be a number, received', type);")
  },
  'extra-html-01': {
    kind: 'structural',
    note: 'Adds a real #schedule target so the existing jump link resolves.',
    build: (source) => source + '\n<section id="schedule">\n  <h2>Schedule</h2>\n</section>'
  },
  'extra-html-02': {
    kind: 'structural',
    note: 'Adds an explicit colgroup while preserving every required header and row cell.',
    build: swap('<table>\n  <caption>', '<table>\n  <colgroup><col span="2"></colgroup>\n  <caption>')
  },
  'extra-css-01': {
    kind: 'semantic',
    note: 'Writes the two tracks explicitly and splits the left border into longhands.',
    build: (source) =>
      source
        .replace('grid-template-columns: 1fr auto;', 'grid-template-columns: repeat(2, 1fr);')
        .replace('border-left: 4px solid #b23a2f;', 'border-left-width: 4px;\n  border-left-style: solid;\n  border-left-color: #b23a2f;')
  },
  'extra-css-02': {
    kind: 'semantic',
    note: 'Uses logical padding longhands and a logical block border.',
    build: (source) =>
      source
        .replace('  padding: 1.5rem;', '  padding-block: 1.5rem;\n  padding-inline: 1.5rem;')
        .replace('  border-top: 1px solid #b9b0a1;\n  border-bottom: 1px solid #b9b0a1;', '  border-block: 1px solid #b9b0a1;')
  },
  'extra-js-01': {
    kind: 'semantic',
    note: 'Uses a ternary expression for the aria-selected value.',
    build: swap("item.setAttribute('aria-selected', String(selected));",
      "item.setAttribute('aria-selected', selected ? 'true' : 'false');")
  },
  'extra-js-02': {
    kind: 'semantic',
    note: 'Uses a Unicode-aware whitespace split and an explicit non-empty filter.',
    build: (source) =>
      source
        .replace('split(/\\s+/)', 'split(/\\s+/u)')
        .replace('.filter(Boolean)', '.filter((word) => word !== \'\')')
  }
};

export function alternativeFor(id, solution) {
  const entry = cases[id];
  if (!entry) throw new Error(`No labelled alternative for ${id}`);
  const source = entry.build(solution);
  if (!source || source === solution) throw new Error(`Alternative for ${id} did not change the source`);
  return { source, kind: entry.kind, note: entry.note };
}

export function alternativeKindCounts() {
  return Object.values(cases).reduce((counts, entry) => {
    counts[entry.kind] = (counts[entry.kind] || 0) + 1;
    return counts;
  }, {});
}

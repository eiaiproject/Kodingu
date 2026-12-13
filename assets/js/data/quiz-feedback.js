const hints = {
  'html-01': ['Think about where encoding and other page settings belong.', 'Think about the difference between a browser tab label and page content.'],
  'html-02': ['Can headings for sibling sections share the same rank?', 'Trace which heading introduces a section and which introduces a subsection.'],
  'html-03': ['Would your choice still make sense with the default styles turned off?', 'Which part of this particular sentence needs extra importance?'],
  'html-04': ['What does the first dot-dot segment do to the current directory?', 'Look for a scheme and hostname in the path. What origin does a relative link start from?'],
  'html-05': ['Try swapping the baking and cooling steps. Would the recipe still mean the same thing?', 'Try changing the order of ingredients and steps separately. Which group depends on order?'],
  'html-06': ['Imagine reading this without seeing the chart. What would you learn about the data?', 'Think about why the chart is on the page and which information it contributes.'],
  'html-07': ['Would putting the attribution there make it look like part of the quoted words?', 'Which quotation does the attribution describe when there are several on a page?'],
  'html-08': ['Preformatted text preserves spacing. Think about what still happens to angle brackets.', 'A code element marks the purpose of its content. Does it change how tags are parsed?'],
  'html-09': ['Compare what the two strings actually communicate about the image.', 'Could a caption tell a reader something that a visual description leaves out?'],
  'html-10': ['Could a reader understand each post if it were shared on its own?', 'Look for an element that communicates more than styling or grouping.'],
  'html-11': ['Consider what happens to the placeholder when someone starts typing.', 'Check how a persistent label connects to its input.'],
  'html-12': ['Which conditions does a placeholder enforce on an input?', 'What does autocomplete do when no suggestion is filled in?'],
  'html-13': ['Look at the button type before deciding whether activation submits the form.', 'Is a click listener able to run as soon as its button is activated?'],
  'html-14': ['Distinguish the name of the column from the value in one row.', 'Follow the direction of the cells that the scope value names.'],
  'html-15': ['A cell’s content can be numeric and still name the whole row.', 'Which part of the table does a caption describe?'],
  'html-16': ['Can a search engine choose to show a different snippet for a particular query?', 'Distinguish a suggested summary from an instruction about indexing.'],
  'html-17': ['Consider how many destinations a single fragment navigation chooses.', 'Consider the fragment algorithm separately from the effects of duplicate IDs on other features.'],
  'html-18': ['Can a phrasing element sit inside a sentence?', 'Check whether the outer element permits a paragraph as a child.'],
  'html-19': ['A browser can recover from invalid markup. Inspect what the source actually contains.', 'Compare the repaired document tree with the markup around the stray closing tag.'],
  'html-20': ['Consider whether that element introduces content or holds the central content.', 'Can a page contain several independently readable pieces?'],
  'html-21': ['Could someone with the URL still load the page directly?', 'Does a preferred public URL change whether this draft can be fetched?'],
  'html-22': ['Which metadata vocabulary is this preview exercise using?', 'Does this property provide a URL or select a kind of card?'],
  'html-23': ['Check the quote characters around the key in the example.', 'Look at what comes immediately after the final property value.'],
  'html-24': ['Think about whether a width descriptor measures bytes or pixels.', 'Which part of responsive image markup describes the expected slot on the screen?'],
  'html-25': ['Would this track communicate a doorbell or an alarm as well as dialogue?', 'Is the question asking about information conveyed by images or audio?'],
  'html-26': ['Think about the control that lets a reader avoid tabbing through navigation.', 'A reader needs to reach a skip control before passing the links it skips.'],
  'html-27': ['Would these controls let someone choose email and phone at the same time?', 'Distinguish choosing a value from sending the entire form.'],
  'html-28': ['Can a request reach the server without going through this browser form?', 'What can the browser tell from the shape of the address alone?'],
  'html-29': ['What permission does that token add?', 'Compare an omitted attribute with a present attribute that grants no permissions.'],
  'html-30': ['Separate the backing pixels from the dimensions of the rendered element.', 'Which element attributes set the size available to the drawing script?'],
  'html-31': ['Read the four numbers as coordinates and dimensions.', 'Look for the separate SVG attribute that assigns a color to a shape.'],
  'html-32': ['Which character is commonly called less-than?', 'Think about the symbol printed before a copyright notice.'],
  'css-01': ['Which kind of resource is a script element meant to load?', 'Can this element load an external file through src, or does it contain CSS text?'],
  'css-02': ['What does the space between the two selector parts mean?', 'Is a positional selector present anywhere in the rule?'],
  'css-03': ['Compare only the declarations that compete for the same property.', 'Where are the two CSS declarations ordered?'],
  'css-04': ['Check whether that threshold applies to AA or to a higher conformance level.', 'Does the large-text exception use the same minimum as ordinary text?'],
  'css-05': ['Multiply by the root font size before converting to pixels.', 'Check which element the r in rem refers to.'],
  'css-06': ['In content-box sizing, which other measurements are added outside the declared width?', 'Check both sides of the box for the border thickness.'],
  'css-07': ['Does this property size an item or put space between items?', 'Look for a property set on the item itself.'],
  'css-08': ['Determine the main axis after applying flex-direction.', 'Which alignment property follows the main axis?'],
  'css-09': ['Consider the automatic minimum size of a track that contains a long word.', 'Would the columns still have a problem if the gap were removed?'],
  'css-10': ['Read the two values as start and end grid lines.', 'From which edge does a negative line number count?'],
  'css-11': ['Would editing a style rule change when this media query begins to match?', 'A media query can run before a particular element is selected. What can supply its em base?'],
  'css-12': ['Try a container that is wider than 60rem.', 'Is that property a floor or a ceiling?'],
  'css-13': ['Check whether the parent passes its custom property down the tree.', 'Changing a value locally and reading an inherited value are separate operations.'],
  'css-14': ['Does being an article alone establish a containing block?', 'Does the presence of a class alone affect layout?'],
  'css-15': ['Imagine the hover transform applied instantly. Does the element still move?', 'Think about whether changing the duration removes the displacement.'],
  'css-16': ['Which part is painted beyond the border without changing the box dimensions?', 'Changing blur changes painting. Does either of these values enter the box model?'],
  'css-17': ['Does this selector match an element’s state or a generated part?', 'Try counting the colons and identifying whether the selector describes focus state.'],
  'css-18': ['Would preserving the entire image guarantee the box is filled?', 'Would this setting preserve the image proportions?'],
  'css-19': ['Compare how far a narrow letter and a wide letter advance in the same font.', 'Which unit is tied to viewport width?'],
  'js-01': ['Check whether this declaration permits reassignment.', 'Where is an existing constant assigned a second value?'],
  'js-02': ['Inside interpolation, the braces surround an expression rather than literal words.', 'Check the type of lesson before applying plus.'],
  'js-03': ['Find which of these operators writes to a variable.', 'Check whether strict comparison changes the operand types.'],
  'js-04': ['Start counting positions from the first array item.', 'Is this position for the first item or the second item?'],
  'js-05': ['Look for a separate statement that writes to the DOM.', 'Trace what happens at the call site after the function exits.'],
  'js-06': ['Check whether null has a property you can assign.', 'Think about whether this assignment has a guard or optional branch.'],
  'js-07': ['What value is passed to addEventListener after the parentheses call finishes?', 'Does passing an argument stop those parentheses from calling the handler immediately?'],
  'js-08': ['Trace when the reset clears both the count and the items.', 'Continue the trace through the final Add after reset.'],
  'js-09': ['Would dot notation look up the string stored in key or the literal name key?', 'Look at what parentheses ask JavaScript to do with lesson.'],
  'js-10': ['Does this property parse the input as markup?', 'Think about what the HTML method inserts when the text contains tags.'],
  'js-11': ['A thrown value can contain more than location information. Consider what throw can take.', 'Look at the parameter in catch and what the preceding block threw.'],
  'js-12': ['Distinguish an empty string from a string containing a digit.', 'Consider whether an array is still an object when it contains no items.'],
  'js-13': ['Look at where count is declared relative to the factory function.', 'Trace what scope the first returned function remembers after a second call.'],
  'js-14': ['What does new construct before the constructor sets properties?', 'Look at which object receives the assignment to this.title.'],
  'js-15': ['Which code path is suspended while another part of the page handles an event?', 'Look for the separate operation that converts JSON text to a value.'],
  'js-16': ['Trace the identity of the nested object after the top-level copy.', 'Does this syntax change what properties can be edited?'],
  'js-17': ['Would an unchecked choice be considered a successful control?', 'Distinguish a missing entry from an entry whose value is empty.'],
  'js-18': ['Check the storage API’s missing-value convention.', 'Can the same API store a real empty string? How would you distinguish that from a missing key?'],
  'js-19': ['Does this method assign a severity or just log a value?', 'Compare the severity for an unexpected value with the severity for a failure.']
};

export function distractorHint(lessonId, selected, answer) {
  if (!Number.isInteger(selected) || selected < 0 || selected > 2 || selected === answer) return '';
  return hints[lessonId]?.[selected < answer ? selected : selected - 1] || '';
}

// Optional, ungraded retrieval tasks. Keep these distinct from the scored quiz
// and fixed code exercise: the learner explains a new example before revealing
// the reference reasoning. No attempt or answer is persisted.
import lessonReviews from './lesson-reviews.json' with { type: 'json' };
export { lessonReviews };

// Shared pure renderer for the interactive lesson and the reading generator.
// All authored text is escaped by the caller's HTML text encoder.
export function lessonRecallMarkup(lessonId, escapeHtml) {
  const review = lessonReviews[lessonId];
  if (!review) return '';
  return `
    <details class="module-review lesson-review">
      <summary>Recall and apply (optional)</summary>
      <p class="module-review-prompt">Try to explain this without looking back at the reading. Return tomorrow or later in the week and try again.</p>
      <p class="module-review-prompt" data-recall-prompt>${escapeHtml(review.prompt)}</p>${review.cue ? `
      <details class="module-review-answer">
        <summary>Get a small hint</summary>
        <p data-recall-cue>${escapeHtml(review.cue)}</p>
      </details>` : ''}
      <details class="module-review-answer" data-recall-explanation>
        <summary>Compare with an explanation</summary>
        <p data-recall-answer>${escapeHtml(review.answer)}</p>
        <p>Compare the reasoning, not just the words. If a step was unclear, revisit the reading and try the question again later.</p>
      </details>
      <p class="module-review-prompt">This is private practice. It does not award XP or change your quiz, checks or completion.</p>
    </details>
  `;
}


// Cumulative questions combine concepts from the current and earlier modules.
export const cumulativeReviews = {
  "html-m1": {
    "from": [
      "html-01",
      "html-04",
      "html-05"
    ],
    "prompt": "Plan a short event page with a tab title, a heading and an ordered agenda. Add a jump link to the agenda. Explain where each piece belongs.",
    "answer": "Keep title in head; place the heading and ol agenda in body. Link to a unique id on the agenda heading. Order matters for an agenda."
  },
  "html-m2": {
    "from": [
      "html-02",
      "html-04",
      "html-06",
      "html-10"
    ],
    "prompt": "A guide contains two independent stories and a trail photo. Plan its headings, article structure, image alternative and link to the second story.",
    "answer": "Use one page h1, story h2 headings in article elements, meaningful alt for the trail photo, and a fragment pointing to the second story's unique id."
  },
  "html-m3": {
    "from": [
      "html-05",
      "html-10",
      "html-11",
      "html-14"
    ],
    "prompt": "A workshop page offers signup and a timetable. Explain where the form belongs, how labels connect, and why the timetable is not a list of cards.",
    "answer": "Use main for the central signup/timetable. Match label for to unique input id and give submitted fields names. A table expresses row/column relationships with caption and th; a list represents a sequence or collection."
  },
  "html-m4": {
    "from": [
      "html-01",
      "html-09",
      "html-16",
      "html-17"
    ],
    "prompt": "Diagnose a page with the correct visible heading, a wrong tab title, duplicate jump IDs and an image caption inside a paragraph.",
    "answer": "Correct title in head, give targets unique IDs, update href fragments and wrap the image and its figcaption in figure. Keep the heading in body."
  },
  "html-m5": {
    "from": [
      "html-16",
      "html-17",
      "html-21",
      "html-23"
    ],
    "prompt": "An article has two public URLs, a wrong shared-link picture and a private draft. Which controls belong in head, and which problem requires server permission?",
    "answer": "Use title/description and canonical for public metadata, Open Graph for sharing, structured data for machine-readable meaning. A private draft requires access control, not canonical or noindex."
  },
  "html-m6": {
    "from": [
      "html-06",
      "html-09",
      "html-24",
      "html-26"
    ],
    "prompt": "Plan an accessible trail article with a responsive photo, caption, captioned video and a skip link. Explain which content is still needed when images cannot be seen.",
    "answer": "Use meaningful alt, figure/figcaption, real srcset widths and sizes, video captions with meaningful sounds, and a skip link to main. Provide text equivalents for important visual information."
  },
  "html-m7": {
    "from": [
      "html-11",
      "html-13",
      "html-27",
      "html-28"
    ],
    "prompt": "Design an event signup with one time choice, optional extras and a Preview button. Explain both the browser and server checks.",
    "answer": "Group radios by name and use a legend and labels; use independent checkboxes for extras. Preview is type=button. Browser constraints guide input, but server validation is still necessary."
  },
  "html-m8": {
    "from": [
      "html-06",
      "html-08",
      "html-29",
      "html-31"
    ],
    "prompt": "A guide displays sample markup, an embedded demo and a diagram. How do you avoid executing the displayed source and make the other content understandable?",
    "answer": "Escape source in pre/code; give the iframe a title and least-privilege sandbox; use an accessible SVG name or equivalent text/data for a canvas drawing."
  },
  "css-m1": {
    "from": [
      "html-17",
      "css-02",
      "css-03",
      "css-06"
    ],
    "prompt": "Two cards share class card but one is featured. Style the featured card without adding duplicate IDs, then explain specificity and its border-box width.",
    "answer": "Use a shared class and a second class such as featured; .card.featured is more specific than .card. In border-box, declared width includes padding and border, not margin."
  },
  "css-m2": {
    "from": [
      "css-03",
      "css-06",
      "css-09",
      "css-11"
    ],
    "prompt": "A mobile-first layout has equal columns but one long title causes overflow on wide screens. Explain how the breakpoint, track minimum and box sizing interact.",
    "answer": "Start with one column, override at min-width, use minmax(0,1fr) for shrinkable equal tracks and handle long text. Border-box includes padding/border in width."
  },
  "css-m3": {
    "from": [
      "css-03",
      "css-06",
      "css-13",
      "css-15"
    ],
    "prompt": "A badge uses a shared color token and appears on hover with motion. Keep it inside the card and remove motion for a reader who requests reduced motion.",
    "answer": "Declare the token at a shared ancestor, set card position: relative and badge absolute offsets. Override transition and transform under prefers-reduced-motion with sufficient cascade precedence."
  },
  "css-m4": {
    "from": [
      "css-04",
      "css-11",
      "css-17",
      "css-19"
    ],
    "prompt": "A responsive reading card needs visible keyboard focus, readable type and a photo that fills its box. Describe how you would test it.",
    "answer": "Use :focus-visible and adequate contrast, clamp for bounded type, max-width in ch for reading measure, object-fit: cover with crop review. Test narrow/wide widths and keyboard focus."
  },
  "js-m1": {
    "from": [
      "html-17",
      "js-01",
      "js-03",
      "js-04"
    ],
    "prompt": "A list holds two strings and an HTML paragraph has id total. Predict the array length, compare it to numeric 2, then describe the scaffold that updates the paragraph.",
    "answer": "Length is 2 and length === 2 is true. document.querySelector('#total') locates the existing paragraph; setting textContent writes a value as text. It does not change the array."
  },
  "js-m2": {
    "from": [
      "js-01",
      "js-04",
      "js-05",
      "js-07",
      "js-08"
    ],
    "prompt": "A tracker uses an array and Add/Reset buttons. Trace Add, Add, Reset, Add and explain why the event handler is passed rather than called.",
    "answer": "Final array contains one item and the display should show one. Register the function value, mutate the single state in the handler, then render both count and list."
  },
  "js-m3": {
    "from": [
      "js-04",
      "js-06",
      "js-09",
      "js-11"
    ],
    "prompt": "A list of note objects contains an HTML-looking title and one missing title. Describe how to render safely and handle bad input.",
    "answer": "Check the shape and title before use, create elements and set textContent instead of inserting markup. A try/catch handles thrown errors; it does not replace shape validation."
  },
  "js-m4": {
    "from": [
      "js-03",
      "js-05",
      "js-11",
      "js-13",
      "js-15"
    ],
    "prompt": "Two independent counters receive a promised JSON update. Explain separate state, what await pauses and what happens when parsing throws.",
    "answer": "Each factory call has its own closed-over state. Await suspends the async function continuation, not all page activity. Parse inside try and handle rejection or parse errors before updating success state."
  },
  "js-m5": {
    "from": [
      "html-11",
      "js-09",
      "js-12",
      "js-17",
      "js-18",
      "js-19"
    ],
    "prompt": "A form has repeated topic values and a numeric count. Save it locally, then explain how to recover from missing or malformed data without losing the distinction.",
    "answer": "Read repeated values with getAll, convert and validate count explicitly, serialize a known shape. Check getItem for null, catch parse/storage errors and validate parsed values before use; test normal, empty and invalid inputs."
  }
};

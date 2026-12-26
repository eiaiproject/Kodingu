import lessonReviews from './lesson-reviews.json' with { type: 'json' };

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
  'html-17': ['Consider how many destinations a single fragment navigation chooses.', 'Does the browser rewrite invalid duplicate ID attributes, or must the author fix them?'],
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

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
export const lessonReviews = {
  "html-01": {
    "prompt": "A library page shows its title in the browser tab but has a blank page. Which element should contain the visible heading, and where should the tab title stay?",
    "answer": "Put the heading inside body and the title inside head. Head describes the document; body contains its displayed content."
  },
  "html-02": {
    "prompt": "A travel guide has an h1 for the guide, h2 for Transport, and a subsection called Bus routes. What rank should Bus routes have, and why?",
    "answer": "Use h3 because it belongs inside Transport. Choose ranks by the hierarchy, not by the desired font size."
  },
  "html-03": {
    "prompt": "In the sentence “Do not enter until the light turns green,” which elements could mark the warning and the stressed word until?",
    "answer": "Use strong for the important warning and em for the stressed word until. The meaning should still make sense if CSS changes their appearance."
  },
  "html-04": {
    "prompt": "A page at /events/today.html must link to /archive/may.html and jump to its own schedule section. Write the two href values and name the target attribute.",
    "answer": "Use ../archive/may.html and #schedule. The destination on the current page needs id=\"schedule\". The first link moves up one directory; the second selects a fragment."
  },
  "html-05": {
    "prompt": "For a camping page, choose list types for equipment to pack and instructions for pitching the tent. Explain the difference.",
    "answer": "Use ul for equipment and ol for instructions whose order matters. Both use li children; the type expresses whether sequence changes meaning."
  },
  "html-06": {
    "prompt": "A photo is the only place that shows the color of a trail marker. Another image is just a decorative border. What should their alt values communicate?",
    "answer": "Describe the useful marker information in the first alt (for example, 'Blue trail marker on a post'). Use alt=\"\" on the decorative image so it does not interrupt the reading."
  },
  "html-07": {
    "prompt": "You quote two sentences from a book and want to display its title below them. Where do the quotation and attribution go?",
    "answer": "Place the quoted sentences in blockquote, then put the attribution outside it. Use cite for the title of the cited work, not as a wrapper for a person's name."
  },
  "html-08": {
    "prompt": "You want a tutorial to display the source <p>Tea & toast</p> literally, preserving indentation. How would you mark it up?",
    "answer": "Use pre with code, and write &lt;p&gt;Tea &amp; toast&lt;/p&gt; inside. Pre preserves whitespace; escaping prevents the markup from becoming an element."
  },
  "html-09": {
    "prompt": "A map has alt text describing its route and a visible caption naming the hike. Which elements connect the image and caption, and why not make the alt identical?",
    "answer": "Wrap them in figure and use figcaption for the visible context. Alt communicates the image's useful information when it cannot be seen; the caption adds context."
  },
  "html-10": {
    "prompt": "A news page has an introductory banner, three independently readable stories, and site contact information. Which elements express those roles?",
    "answer": "Use header for the introduction, main for the central content, article for each independent story, and footer for contact information. Choose elements by meaning."
  },
  "html-11": {
    "prompt": "A label says Phone number but clicking it does not focus the input. The label has for=\"phone\" and the input has id=\"tel\". What would you change?",
    "answer": "Make the label's for and the input's unique id match, for example both phone. The name attribute has a different job: it identifies the submitted field."
  },
  "html-12": {
    "prompt": "A signup form must ask for a nonempty email and help the browser offer a saved email. Name the three input attributes and what each does.",
    "answer": "Use type=\"email\" for the expected format, required for a nonempty value, and autocomplete=\"email\" as a filling hint. They do not prove the address exists."
  },
  "html-13": {
    "prompt": "A form has a Save button that should submit and a Preview button that should only run its click handler. What types should they have?",
    "answer": "Use type=\"submit\" for Save and type=\"button\" for Preview. Explicit types prevent a secondary button from submitting by default."
  },
  "html-14": {
    "prompt": "A table compares fruit names and prices. How would you name the table and associate the Price column with its cells?",
    "answer": "Use caption for the table name and th scope=\"col\" for the Price heading. Put each price in a td under that heading."
  },
  "html-15": {
    "prompt": "A timetable lists Monday and Tuesday as rows and morning and evening as columns. Which cells should use scope=\"row\"?",
    "answer": "Use th scope=\"row\" for each day at the beginning of its row; use th scope=\"col\" for Morning and Evening. The headers identify the context of each data cell."
  },
  "html-16": {
    "prompt": "A page has a meaningful h1 but the browser tab says Untitled. What belongs in head to change the tab label and suggest a search summary?",
    "answer": "Add a descriptive title and meta name=\"description\" with a concise content value. A description is a suggestion, not a guaranteed search snippet."
  },
  "html-17": {
    "prompt": "Three notes need shared styling, but a link must jump to only the final note. Which attribute should be shared and which must be unique?",
    "answer": "Share a class such as note on all three. Give the final note a unique id and use that id in the fragment link. Duplicate IDs are invalid; fragment navigation selects the first matching ID in tree order."
  },
  "html-18": {
    "prompt": "You want to style a single word in a paragraph and group two paragraphs for layout. Which neutral elements fit?",
    "answer": "Use span around the word and div around the paragraphs. Do not put a div inside a p; use semantic elements instead if the content has a specific role."
  },
  "html-19": {
    "prompt": "A nested list looks fine in the browser even though the source closes its parent before the child list. Why is appearance not enough to judge the markup?",
    "answer": "HTML parsing repairs many errors. Inspect the source and the resulting tree: the nested list should be inside its parent li, and closing tags should match the intended hierarchy."
  },
  "html-20": {
    "prompt": "Plan a small museum page with a main exhibition, an image caption, a list of dates and a jump link. Which elements and attributes would you use before styling?",
    "answer": "Use main for the central content, a heading, figure and figcaption for the image, a list suited to the dates, and an href fragment pointing to a unique id. Add a header and footer where their roles fit."
  },
  "html-21": {
    "prompt": "Two URLs show the same public article. A separate draft must be private. What does canonical solve, and what does noindex not solve?",
    "answer": "Canonical signals the preferred public URL. Noindex asks cooperating crawlers not to index a page, but does not prevent access. A private draft needs access control."
  },
  "html-22": {
    "prompt": "A shared link shows the wrong picture and heading in chat. Which Open Graph properties would you inspect?",
    "answer": "Check og:image and og:title, plus og:url for the intended page address and og:description for context. A service may cache or choose its own preview."
  },
  "html-23": {
    "prompt": "Repair this JSON fragment: { \"name\": \"Tea course\", }. What makes the original invalid, and what does valid JSON-LD still need?",
    "answer": "Remove the trailing comma: { \"name\": \"Tea course\" }. JSON requires double-quoted keys and no trailing comma. Meaningful JSON-LD also needs an appropriate context and type; valid syntax alone does not guarantee rich results."
  },
  "html-24": {
    "prompt": "An image has candidates that are really 480px and 960px wide. It occupies the full viewport on small screens and half on wide screens. What roles do srcset and sizes play?",
    "answer": "List the candidate URLs with 480w and 960w in srcset; use sizes to describe the expected slot (for example, (max-width: 600px) 100vw, 50vw). Width and height reserve space; the browser chooses a candidate."
  },
  "html-25": {
    "prompt": "A tutorial video has dialogue and a doorbell that matters to the story. What should a captions track include, and what else helps if video playback fails?",
    "answer": "Captions should communicate both the dialogue and meaningful sounds such as the doorbell. Provide controls and a fallback link; a separate description can communicate important visual information."
  },
  "html-26": {
    "prompt": "A keyboard user must tab through 20 navigation links to reach an article. How can the page let them bypass those links?",
    "answer": "Put a skip link early in body, before navigation, targeting a unique id on main. It must be visible on keyboard focus and take the user to the main content."
  },
  "html-27": {
    "prompt": "A form asks for exactly one pickup time. How would you group three choices and give the group a readable name?",
    "answer": "Use radio inputs with the same name, unique ids, associated labels, and a fieldset with a legend. The shared name makes the choices mutually exclusive."
  },
  "html-28": {
    "prompt": "An email and name pass all HTML constraints. Why should a server still validate them, and what did the browser actually check?",
    "answer": "The browser checked its configured constraints, such as required and email syntax. Requests can bypass those checks, and syntax does not prove identity or safety. Validate on the server too."
  },
  "html-29": {
    "prompt": "You embed a read-only example using srcdoc. What gives the frame a meaningful name, and which sandbox value grants no extra capabilities?",
    "answer": "Give the iframe a descriptive title. An empty sandbox attribute applies the restrictions without opt-in tokens; omitting sandbox removes those restrictions."
  },
  "html-30": {
    "prompt": "A canvas has width=\"400\" height=\"200\" and is displayed at 200 by 100 CSS pixels. Which size determines its drawing coordinates, and how can a nonvisual reader understand it?",
    "answer": "The drawing buffer is 400 by 200; CSS controls the displayed size. Provide an accessible name and equivalent text or data for the meaningful drawing."
  },
  "html-31": {
    "prompt": "An SVG uses viewBox=\"0 0 100 50\". If a bar begins at x=10 and has width=30, what does that width measure? How would you name the image?",
    "answer": "It measures 30 units in the internal SVG coordinate system, not necessarily 30 CSS pixels. Give the SVG an accessible name using a linked title; a linked desc can provide separate detail."
  },
  "html-32": {
    "prompt": "Write the literal text “Tea & toast” in markup and a relative link from /notes/today.html to /notes/menu.html. What changes if the link opens email?",
    "answer": "Use Tea &amp; toast and href=\"menu.html\". An email link uses a mailto: URL; relative paths are resolved from the current document's address."
  },
  "css-01": {
    "prompt": "A page already links a stylesheet. How would you make every paragraph navy, and identify the selector, property and value?",
    "answer": "Write p { color: navy; }. The selector is p, the property is color, and the value is navy. The declaration applies to matching elements."
  },
  "css-02": {
    "prompt": "What is the difference between .card a and a.card when styling a link? Give an example of when each matches.",
    "answer": ".card a matches a link descended from an element with class card. a.card matches a link that itself has class card. A space changes the relationship."
  },
  "css-03": {
    "prompt": "Within the same author layer and importance, .tag sets color blue and p.tag sets color red earlier in the file. Which wins on <p class=\"tag\">, and why?",
    "answer": "p.tag wins because it has greater specificity. Source order breaks a tie only after higher-priority cascade criteria and specificity are equal."
  },
  "css-04": {
    "prompt": "An ordinary paragraph has a contrast ratio of 3.5:1. A large heading has the same ratio. Which meets the AA contrast minimum?",
    "answer": "The large heading can meet its 3:1 minimum if it qualifies as large text. The ordinary paragraph needs 4.5:1. Choose a stronger contrast for the paragraph."
  },
  "css-05": {
    "prompt": "If the root font is 18px and a paragraph is 1.5rem, what size is the paragraph? What is 1em padding on it?",
    "answer": "1.5rem is 27px because it uses the root. The paragraph's 1em padding is 27px because padding uses that element's computed font size."
  },
  "css-06": {
    "prompt": "A content-box is 180px wide with 12px padding and a 3px border on each side. What is the outside width excluding margin? What would border-box change?",
    "answer": "180 + 24 + 6 = 210px. With border-box and width 180px, the padding and borders are included in that 180px rather than added outside it."
  },
  "css-07": {
    "prompt": "In a row of two cards, the first should consume available free space while the second stays at its natural width. Which item property helps?",
    "answer": "Give the first flex item flex-grow: 1 and leave the second at flex-grow: 0. Set gap on the flex container to separate them; gap does not make items grow."
  },
  "css-08": {
    "prompt": "A flex container uses flex-direction: column. Which properties center items vertically and horizontally in the usual horizontal writing mode?",
    "answer": "justify-content: center centers along the vertical main axis. align-items: center centers along the horizontal cross axis."
  },
  "css-09": {
    "prompt": "Two 1fr tracks should stay equal even when one cell contains a long word. What track sizing change can help, and what else should you check?",
    "answer": "Use repeat(2, minmax(0, 1fr)) to remove the automatic track minimum. Also handle the long content with wrapping or intentional overflow; shrinking the track does not itself wrap text."
  },
  "css-10": {
    "prompt": "A three-column explicit grid needs a footer spanning all columns. Which grid-column value works, and what do its numbers refer to?",
    "answer": "Use grid-column: 1 / -1. It spans from the first to the last explicit grid line; the numbers name lines, not the number of columns."
  },
  "css-11": {
    "prompt": "A cards page should start with one column and switch to two when the viewport is wide enough. Where would you put each rule?",
    "answer": "Set the one-column layout in the base rule, then use a min-width media query to override the track layout for wider viewports. Test on both sides of the breakpoint."
  },
  "css-12": {
    "prompt": "A notes layout fills a phone but must stop growing on a wide monitor. How can you cap its width while leaving room for narrow screens?",
    "answer": "Use max-width (for example 60rem) on a fluid container, with suitable padding and auto inline margins to center it. Test narrow and wide widths rather than fixing width at 60rem."
  },
  "css-13": {
    "prompt": "Body defines --ink: navy; a card defines --ink: green. What color does var(--ink) produce for a child inside the card?",
    "answer": "Green, unless a more applicable declaration overrides it. Custom properties inherit; a local value on the card replaces the inherited value for its descendants."
  },
  "css-14": {
    "prompt": "A badge should sit at the top right of a card but appears at the page corner. What pair of positioning declarations could fix it?",
    "answer": "Set position: relative on the card and position: absolute on the badge, then set top and right offsets. The positioned card establishes the badge's containing block."
  },
  "css-15": {
    "prompt": "A hover animation lifts a link by 2px. With reduced motion enabled it still jumps instantly. What needs to change besides transition?",
    "answer": "Override the transform as well as the transition, for example transform: none in the matching hover rule inside the reduced-motion media query. Match the selector's specificity."
  },
  "css-16": {
    "prompt": "A card shadow overlaps its neighbor. Why did adding the shadow not increase the card's layout width, and how can you add breathing room?",
    "answer": "Box-shadow is painted without taking layout space. Increase layout spacing with gap or margin, or reduce the shadow, rather than relying on its painted extent."
  },
  "css-17": {
    "prompt": "A link needs a visible keyboard focus indicator and an optional decorative mark before its text. Which selectors fit each job?",
    "answer": "Use :focus-visible for the focus state and ::before for generated decorative content. Keep meaningful information in real text instead of relying on the pseudo-element."
  },
  "css-18": {
    "prompt": "A photo must fill a fixed rectangular frame without stretching. What object-fit value fits the goal, and what tradeoff should you inspect?",
    "answer": "Use object-fit: cover with an appropriately sized image box. It preserves proportions but crops content, so check that the important part remains visible."
  },
  "css-19": {
    "prompt": "A heading should grow with the viewport but never fall below 1.5rem or exceed 3rem. How would you express that, and how could you cap paragraph measure?",
    "answer": "Use font-size: clamp(1.5rem, a fluid preferred value, 3rem) with a valid preferred value such as calc(1rem + 2vw). Use max-width: 60ch for an approximate reading measure; ch is based on the zero glyph."
  },
  "js-01": {
    "prompt": "Start with const name = 'Garden' and let count = 2. After count = count + 3, what are the values? What happens if you reassign name?",
    "answer": "name stays Garden and count becomes 5. Reassigning the const binding throws a TypeError; use let for a binding that must change."
  },
  "js-02": {
    "prompt": "With item = 'Seeds' and total = 4, predict the text from `${item}: ${total + 2}`. Why would '4' as a string change the result?",
    "answer": "The numeric total gives Seeds: 6. If total is the string '4', plus concatenates it with 2 to give Seeds: 42. The expressions are evaluated before interpolation."
  },
  "js-03": {
    "prompt": "A quantity is 0. Predict whether quantity === 0 is true, then explain why writing quantity = 0 in a condition is not the same test.",
    "answer": "Strict equality returns true for numeric zero. The assignment changes the binding and evaluates to the assigned value; it does not compare."
  },
  "js-04": {
    "prompt": "For ['tea', 'rice', 'salt'], what is the last valid index, and how can a loop visit each item without reading beyond the array?",
    "answer": "The last index is 2, or length - 1. Start at index 0 and continue while index < length, or use for...of to visit each value."
  },
  "js-05": {
    "prompt": "A function returns price * 2. Calling it seems to do nothing on the page. What does return do, and how would you use its result?",
    "answer": "return sends the computed value back to the caller and ends the function call. Assign the returned value or pass it to another function; a separate DOM update displays it."
  },
  "js-06": {
    "prompt": "document.querySelector('#total') returns null after a markup change. What does that mean, and how would you avoid a crash before setting textContent?",
    "answer": "There is no matching element. Check the selector and page structure, then guard the result before setting textContent. The guard prevents an error but does not repair the missing element."
  },
  "js-07": {
    "prompt": "A click handler runs immediately when the page loads because addEventListener receives update(). What should it receive instead, and why?",
    "answer": "Pass update (the function itself), or an arrow function that calls update with the required arguments. Calling update() immediately passes its return value rather than a callback."
  },
  "js-08": {
    "prompt": "A note tracker starts at zero. After Add, Reset, Add, Add, what should the count and list contain? What keeps them synchronized?",
    "answer": "The count is 2 with two items. Change one source of state and render the counter, list and reset availability from that state after each event."
  },
  "js-09": {
    "prompt": "An object has title: 'Garden' and minutes: 15. A variable field holds 'title'. Which expression reads Garden, and why not item.field?",
    "answer": "Use item[field]. Brackets evaluate the variable and look up title. Dot notation item.field looks for the property literally named field."
  },
  "js-10": {
    "prompt": "A list is built from strings, including '<em>Tea</em>'. How can you create one list item per string without interpreting the strings as markup?",
    "answer": "Map the array to li elements created with document.createElement, set each item's textContent to its string, and append the nodes. textContent keeps angle brackets as text."
  },
  "js-11": {
    "prompt": "JSON.parse receives '{bad'. Which control flow reports the problem without skipping the rest of your page's work?",
    "answer": "Put the parse in try and handle the thrown SyntaxError in catch. Show a useful failure message instead of treating invalid JSON as a successful result."
  },
  "js-12": {
    "prompt": "Predict Boolean('0'), '0' === 0, and Number('tea'). How would you detect the last conversion failed?",
    "answer": "Boolean('0') is true; strict equality is false because the types differ; Number('tea') is NaN. Use Number.isNaN on the converted number."
  },
  "js-13": {
    "prompt": "Create two counters from a factory whose local count starts at 0 and whose returned function increments it. Call the first twice and the second once. What values come back?",
    "answer": "Assuming each call increments before returning, the first returns 1 then 2 and the second returns 1. Each function retains the local count of its own factory call."
  },
  "js-14": {
    "prompt": "Two Note instances have different titles. If a label method uses this.title, why does calling it on each instance give a different result?",
    "answer": "new constructs a separate object for each call. When invoked as an instance method, this refers to that receiver, so the method reads that object's title."
  },
  "js-15": {
    "prompt": "An awaited promise fulfills with invalid JSON. Why is fulfillment not enough to show a success message, and where should parsing happen?",
    "answer": "Fulfillment only means the promise returned a value. Parse the payload inside the try block after await and handle parsing errors or rejection in catch before reporting success."
  },
  "js-16": {
    "prompt": "Given const original = { info: { count: 1 } }; const copy = {...original}; what happens to original.info.count if copy.info.count becomes 2?",
    "answer": "It also becomes 2. Spread makes a shallow top-level copy, so both objects reference the same nested info object. Copy nested levels separately if independence is needed."
  },
  "js-17": {
    "prompt": "A form sends two checked boxes named topic, and an unchecked box named alerts. What would FormData.getAll('topic') contain, and is alerts present?",
    "answer": "getAll returns both selected topic values. An unchecked checkbox is omitted. Object.fromEntries keeps only the last value for repeated keys, so read repeated values separately."
  },
  "js-18": {
    "prompt": "A storage key is missing today but may contain malformed JSON tomorrow. What two cases should your read code handle before using object properties?",
    "answer": "Check getItem for null before parsing. Catch JSON parsing errors and validate the parsed shape before accessing properties; use a safe fallback rather than discarding data silently."
  },
  "js-19": {
    "prompt": "A calculation produces '52' instead of 7 when adding 5 and 2. What would you inspect, and how would you verify the fix?",
    "answer": "Log both operands and their types; a string may be causing concatenation. Convert the expected numeric input, handle NaN, and test normal and invalid values. Warn or report errors when the input cannot be used."
  }
};

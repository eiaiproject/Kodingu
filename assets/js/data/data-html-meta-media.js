import {
  attr,
  challenge,
  check,
  code,
  exists,
  lesson,
  lessonModule,
  note,
  p,
  quiz,
  raw,
  text
} from './lesson-builder.js';
import { uniqueMetadata } from './data-helpers.js';
import { parseJsonLd } from './data-helpers.js';

const documentSkeleton = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <title>Untitled</title>
  </head>
  <body>
    <h1>Field notes</h1>
  </body>
</html>`;

export const htmlModulesMetaMedia = [
  lessonModule(
    'html-m5',
    'Metadata and sharing',
    'Three lessons on the head of a document: search metadata, link previews, and structured data.',
    [

      lesson(
        'html-21',
        'Metadata search engines read',
        9,
        'Give a page a language, a title, a description, a canonical address, and a robots rule.',
        [
          p('The head of a document describes the page to machines. Search engines read the title, the description, the canonical address, and the robots rule before they read a single paragraph.'),
          p('Each tag answers a different question. The title names the page. The description suggests a summary. The canonical link asks a search engine to treat one URL as the preferred address when the same content is reachable at several URLs. The robots rule says whether the page may be indexed at all.'),
          code(
            'html',
            `<html lang="en">
  <head>
    <title>Kodingu field notes</title>
    <meta name="description" content="Short notes about the web.">
    <link rel="canonical" href="https://example.com/notes">
    <meta name="robots" content="index, follow">
  </head>
</html>`
          ),
          p('The lang attribute names the language of the text. The title is the label in a search result and in a browser tab. The description is a suggestion, not a promise: a search engine may replace it with a sentence from the page.'),
          note('A canonical link is a signal, not a redirect. It tells a search engine which address is preferred when the same page is reachable at more than one URL. Other signals can still win, so the canonical tag does not guarantee the address that appears in results.'),
          p('The robots rule controls indexing, and only when the crawler can fetch the page and chooses to follow the rule. It is not access control. A page that must stay private needs a real permission check on the server; a noindex tag is at most an extra hint.'),
          p('Duplicate pages are a different problem. A noindex rule can keep a duplicate out of results, but it can also hide a page you wanted to appear. A canonical link states a preference without removing the page.')
        ],
        quiz(
          'A page holds a private draft. Which control actually keeps it out of search results and away from readers?',
          [
            'Access control on the server, with noindex as an extra hint.',
            'A robots noindex meta tag on its own.',
            'A canonical link to the public homepage.'
          ],
          0,
          'Noindex only asks a crawler not to index a page it can still fetch. Privacy needs a permission check. Canonical chooses a preferred address; it does not hide anything.'
        ),
        challenge(
          'Complete the document. Give the html element the language "en", set the title to "Kodingu field notes", add the description "Short notes about the web.", point the canonical link at https://example.com/notes, and allow indexing. The page is public, so indexing is allowed.',
          [
            'Start with <!DOCTYPE html>.',
            'Set lang="en" on the html element.',
            'Set the title to "Kodingu field notes".',
            'Add one description meta tag with the text "Short notes about the web.".',
            'Add one canonical link to https://example.com/notes.',
            'In head, use a robots meta tag with index, optionally followed by follow. Use the same allowed directives if you add another robots tag.'
          ],
          documentSkeleton,
          `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <title>Kodingu field notes</title>
    <meta name="description" content="Short notes about the web.">
    <link rel="canonical" href="https://example.com/notes">
    <meta name="robots" content="index, follow">
  </head>
  <body>
    <h1>Field notes</h1>
  </body>
</html>`,
          'Every tag in this lesson belongs in the head, except the h1 that is already in the body.',
          [
            raw('The document starts with <!DOCTYPE html>.', /^\s*<!doctype html>/i),
            attr('The html element declares lang="en".', 'html', 'lang', 'en'),
            text('The title is "Kodingu field notes".', 'head > title', 'Kodingu field notes'),
            check('The head has one description with the expected sentence.', ({ doc }) =>
              uniqueMetadata(doc, 'meta[name="description" i]')?.content === 'Short notes about the web.'
            ),
            check('The head has one canonical link to https://example.com/notes.', ({ doc }) =>
              uniqueMetadata(doc, 'link[rel~="canonical" i]')?.getAttribute('href') === 'https://example.com/notes'
            ),
            check('Head robots metadata explicitly allows indexing and contains no conflicting directive.', ({ doc }) => {
              const tags = [...doc.querySelectorAll('meta[name="robots" i]')];
              const directives = tags.flatMap((tag) =>
                (tag.getAttribute('content') || '').toLowerCase().split(',').map((token) => token.trim())
              );
              return tags.length > 0 && tags.every((tag) => tag.parentElement === doc.head) &&
                directives.includes('index') && directives.every((token) => token === 'index' || token === 'follow');
            })
          ]
        )
      ),
      lesson(
        'html-22',
        'Link previews with Open Graph',
        8,
        'Describe a page for chat apps and social feeds with Open Graph and Twitter tags.',
        [
          p('When someone pastes a link into a chat, the app may build a preview card. It looks for Open Graph tags in the page head. Without them the card is often a bare URL.'),
          code(
            'html',
            `<meta property="og:title" content="Field notes from Kodingu">
<meta property="og:description" content="Short notes about the web.">
<meta property="og:type" content="article">
<meta property="og:url" content="https://example.com/notes">
<meta property="og:image" content="https://example.com/field-notes.png">
<meta name="twitter:card" content="summary_large_image">`
          ),
          p('Open Graph uses property, not name. og:url is the canonical address of the page, and the image must be an absolute URL, because the app reading it has no idea which folder the page lives in.'),
          p('Apps choose what to show. Some fall back to the page title or to the first image, some ignore the tags, and some cache an old card for days. Open Graph improves the chance of a useful preview; it does not guarantee one.'),
          note('The tags here mirror the page: a title, a description, a type, an address, and an image. Twitter reads its own card tag, and many apps fall back to Open Graph when the Twitter tags are missing.')
        ],
        quiz(
          'Which tag gives a chat app the canonical address of the page it is previewing?',
          ['<link rel="canonical">', '<meta name="twitter:card">', '<meta property="og:url" content="https://example.com/notes">'],
          2,
          'og:url is the Open Graph address of the page. The canonical link is for search engines, and twitter:card chooses a card style.'
        ),
        challenge(
          'Add a preview card to the page head. Use one tag for each property: an Open Graph title "Field notes from Kodingu", the description "Short notes about the web.", the type "article", the page address https://example.com/notes, an absolute image URL, and a large Twitter card.',
          [
            'Add og:title with the value "Field notes from Kodingu".',
            'Add og:description with the value "Short notes about the web.".',
            'Add og:type with the value "article".',
            'Add og:url with the value https://example.com/notes.',
            'Add og:image with an absolute https URL.',
            'Add twitter:card with the value "summary_large_image".'
          ],
          `<head>
    <meta charset="UTF-8">
    <title>Field notes</title>
    <meta name="description" content="Short notes about the web.">
  </head>`,
          `<head>
    <meta charset="UTF-8">
    <title>Field notes</title>
    <meta name="description" content="Short notes about the web.">
    <meta property="og:title" content="Field notes from Kodingu">
    <meta property="og:description" content="Short notes about the web.">
    <meta property="og:type" content="article">
    <meta property="og:url" content="https://example.com/notes">
    <meta property="og:image" content="https://example.com/field-notes.png">
    <meta name="twitter:card" content="summary_large_image">
  </head>`,
          'Write og:title and the other Open Graph tags with property, then add one Twitter tag with name. The og:url value is the page address, not the image address.',
          [
            check('The Open Graph title is "Field notes from Kodingu".', ({ doc }) => uniqueMetadata(doc, 'meta[property="og:title"]')?.content === 'Field notes from Kodingu'),
            check('The Open Graph description matches the page description.', ({ doc }) => uniqueMetadata(doc, 'meta[property="og:description"]')?.content === 'Short notes about the web.'),
            check('The Open Graph type is "article".', ({ doc }) => uniqueMetadata(doc, 'meta[property="og:type"]')?.content === 'article'),
            check('The Open Graph URL is the page address.', ({ doc }) => uniqueMetadata(doc, 'meta[property="og:url"]')?.content === 'https://example.com/notes'),
            check('The Open Graph image is an absolute HTTPS URL.', ({ doc }) => {
              const node = uniqueMetadata(doc, 'meta[property="og:image"]');
              try {
                const url = new URL(node?.content ?? '');
                return url.protocol === 'https:' && Boolean(url.hostname);
              } catch {
                return false;
              }
            }),
            check('The Twitter card is a large image card.', ({ doc }) => uniqueMetadata(doc, 'meta[name="twitter:card"]')?.content === 'summary_large_image')
          ]
        )
      ),
      lesson(
        'html-23',
        'Structured data with JSON-LD',
        9,
        'Describe a course to search engines with a JSON-LD block using schema.org types.',
        [
          p('Open Graph describes a link. JSON-LD describes the thing on the page. A search engine can read a course, an event, or a recipe and use that data to understand the page.'),
          p('JSON is a text format for data, not JavaScript code. An object is wrapped in braces, keys and string values use double quotes, pairs are separated by commas, and a nested object is another pair of braces. A missing quote or a trailing comma breaks the whole block.'),
          code(
            'html',
            `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Course",
  "name": "Kodingu HTML",
  "description": "Learn the structure of a web page.",
  "provider": { "@type": "Organization", "name": "Kodingu" }
}
</script>`
          ),
          p('The script element carries data, not code. Its type is application/ld+json, so the browser does not execute it as a script. The @context names the vocabulary, and @type names the kind of thing being described.'),
          p('Structured data helps a search engine understand the page. It does not guarantee a rich result: the engine decides whether to show one, and the page still has to match the data.'),
          note('JSON has no comments and no trailing commas. A single stray comma makes the whole block unreadable, so paste it into a validator before shipping.')
        ],
        quiz(
          'Why is this JSON-LD block invalid? { "name": "Kodingu", }',
          [
            'JSON keys must use single quotes.',
            'The trailing comma after the last value is not valid JSON.',
            'A JSON object cannot hold a string value.'
          ],
          1,
          'JSON forbids a trailing comma. Keys and string values use double quotes, and a string value is allowed.'
        ),
        challenge(
          'Add a JSON-LD block that describes a Course named "Kodingu HTML", with the description "Learn the structure of a web page." and a provider named "Kodingu".',
          [
            'Use a script element with type="application/ld+json".',
            'The block parses as valid JSON.',
            'Set @context to https://schema.org and @type to Course.',
            'Set name to "Kodingu HTML" and description to "Learn the structure of a web page.".',
            'Give the provider the name "Kodingu".'
          ],
          `<head>
    <meta charset="UTF-8">
    <title>Kodingu HTML</title>
  </head>`,
          `<head>
    <meta charset="UTF-8">
    <title>Kodingu HTML</title>
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "Course",
      "name": "Kodingu HTML",
      "description": "Learn the structure of a web page.",
      "provider": { "@type": "Organization", "name": "Kodingu" }
    }
    </script>
  </head>`,
          'The script needs type="application/ld+json". Inside it, write one JSON object with @context, @type, name, description, and provider.',
          [
            exists(
              'A JSON-LD script element exists.',
              'script[type="application/ld+json"]'
            ),
            check('The block is valid JSON.', ({ doc }) => parseJsonLd(doc) !== null),
            check('The type is Course and the context is schema.org.', ({ doc }) => {
              const data = parseJsonLd(doc) || {};
              return data['@type'] === 'Course' && ['https://schema.org', 'https://schema.org/'].includes(data['@context']);
            }),
            check('The name and description match the course.', ({ doc }) => {
              const data = parseJsonLd(doc) || {};
              return (
                data.name === 'Kodingu HTML' &&
                data.description === 'Learn the structure of a web page.'
              );
            }),
            check(
              'The provider is named Kodingu.',
              ({ doc }) => {
                const provider = parseJsonLd(doc)?.provider;
                return Boolean(provider && typeof provider === 'object' && !Array.isArray(provider) &&
                  provider.name === 'Kodingu');
              }
            )
          ]
        )
      )
    ],
    {
      review: {
        prompt: 'Without scrolling back: what does a canonical link do, why is noindex not privacy, and which Open Graph property holds the page address?',
        answer: 'Canonical states a preferred URL. Noindex only asks a crawler not to index a page it can still fetch, so private content needs access control. og:url holds the page address.'
      }
    }
  ),
  lessonModule(
    'html-m6',
    'Media and accessible content',
    'Three lessons on responsive images, video with captions, and the landmarks every page needs.',
    [
      lesson(
        'html-24',
        'Responsive images',
        9,
        'Serve a wide and a narrow image with srcset, sizes, and reserved space.',
        [
          p('One image file cannot suit both a phone and a wide screen. A large file wastes data on a phone. A small file looks soft on a large screen. The srcset attribute offers the browser a set to choose from.'),
          code(
            'html',
            `<img
  src="field-notes.jpg"
  srcset="field-notes-480.jpg 480w, field-notes-960.jpg 960w"
  sizes="(max-width: 600px) 100vw, 50vw"
  alt="Open field notes on a desk"
  width="960"
  height="640">`
          ),
          p('Each candidate carries its real width: 480w or 960w. The sizes attribute estimates how wide the image slot will be, so the browser can weigh that estimate against the screen density. A 2x phone may still choose the 960w file at a narrow width, because it needs more pixels for the same slot.'),
          p('Sizes does not size the image. The rendered width comes from CSS or from the width and height attributes. If the layout gives the image a 40rem slot, the sizes rule should describe that slot, not a wish for a smaller box.'),
          p('The supplied image paths refer to files on the same site. The browser can request them or reuse a cached response. In offline preview, Kodingu can embed the supplied files as data URLs from its cache. This is a markup-only example. The slot estimate shows what you would use with a matching layout, which would give the image the full viewport width on small screens and half on larger ones.'),
          note('Width and height on the image reserve space before the file loads. Without them the text below jumps when the image arrives. The browser chooses a candidate; you cannot force one file from the markup alone.')
        ],
        quiz(
          'What does the w descriptor in srcset describe?',
          [
            'The file size in kilobytes.',
            'The width of the browser window.',
            'The intrinsic width of that candidate file in pixels.'
          ],
          2,
          'The w descriptor is the real width of that file, so 960w means the image is 960 pixels wide. It says nothing about the file size or the viewport.'
        ),
        challenge(
          'Add a responsive image with two candidates (480w and 960w), a sizes rule for narrow and wide screens, the alt text "Open field notes on a desk", and reserved width and height.',
          [
            'Use an img element with src="field-notes.jpg".',
            'Offer both field-notes-480.jpg 480w and field-notes-960.jpg 960w in srcset.',
            'Set sizes to 100vw through 600px, then 50vw.',
            'Set alt to "Open field notes on a desk".',
            'Set width="960" and height="640".',
            'Use the supplied slot estimate as markup practice. The exercise does not implement that CSS layout.'
          ],
          `<body>
    <h1>Field notes</h1>
    <img src="field-notes.jpg" alt="">
  </body>`,
          `<body>
    <h1>Field notes</h1>
    <img
      src="field-notes.jpg"
      srcset="field-notes-480.jpg 480w, field-notes-960.jpg 960w"
      sizes="(max-width: 600px) 100vw, 50vw"
      alt="Open field notes on a desk"
      width="960"
      height="640">
  </body>`,
          'Both candidates go in one srcset attribute, separated by a comma. The sizes value starts with the narrow-screen rule.',
          [
            exists('The image uses the field notes file.', 'img[src="field-notes.jpg"]'),
            attr('The image has descriptive alt text.', 'img[src="field-notes.jpg"]', 'alt', 'Open field notes on a desk'),
            check('srcset offers both the 480w and 960w candidates.', ({ doc }) => {
              const srcset = doc.querySelector('img[src="field-notes.jpg"]')?.getAttribute('srcset') || '';
              const candidates = new Set(srcset.split(',').map((item) => item.trim().replace(/\s+/g, ' ')));
              return candidates.size === 2 && srcset.split(',').length === 2 && candidates.has('field-notes-480.jpg 480w') && candidates.has('field-notes-960.jpg 960w');
            }),
            check('sizes estimates 100vw through 600px and 50vw otherwise.', ({ doc }) =>
              /^\s*\(\s*max-width\s*:\s*600px\s*\)\s+100vw\s*,\s*50vw\s*$/i.test(
                doc.querySelector('img[src="field-notes.jpg"]')?.getAttribute('sizes') || ''
              )
            ),
            check('The image reserves its space with width and height.', ({ doc }) => {
              const image = doc.querySelector('img[src="field-notes.jpg"]');
              return (
                image?.getAttribute('width') === '960' &&
                image?.getAttribute('height') === '640'
              );
            })
          ]
        ),
        { previewAssets: ['field-notes.jpg', 'field-notes-480.jpg', 'field-notes-960.jpg'] }
      ),
      lesson(
        'html-25',
        'Video and captions',
        8,
        'Embed a video with controls, a poster, a captions track, and a fallback link.',
        [
          p('The video element plays a file inside the page. Controls give the viewer play, volume, and captions without any script. A poster image fills the frame before playback starts.'),
          p('This lesson covers video only. Audio has its own element, and a page that offers audio should also provide a transcript. The supplied files here are a short MP4, a poster image, and a WebVTT caption file.'),
          code(
            'html',
            `<video controls crossorigin="anonymous" width="640" poster="cover.jpg">
  <source src="tour.mp4" type="video/mp4">
  <track kind="captions" src="tour-en.vtt" srclang="en" label="English">
</video>
<p><a href="tour.mp4" download>Download the video</a>.</p>`
          ),
          p('The source element names the file and its type. A track with kind="captions" carries the words and the relevant sounds, such as a door closing, for people who cannot hear the audio. The srclang names the language, and the label is what the viewer sees in the captions menu.'),
          p('Captions are not the same as subtitles. Subtitles transcribe or translate dialogue. Captions also describe meaningful sounds. The crossorigin attribute is only needed here because the preview loads the track from the same site but the frame has an opaque origin.'),
          note('A browser that cannot play the video shows a fallback only if it can use one. Put a download link below the player so readers can reach the file when playback fails.')
        ],
        quiz(
          'Which track kind carries spoken words and relevant sounds for a viewer who cannot hear the audio?',
          ['kind="subtitles"', 'kind="descriptions"', 'kind="captions"'],
          2,
          'Captions include dialogue and meaningful sounds. Subtitles transcribe or translate dialogue. Description tracks provide timed text about visual content for nonvisual presentation.'
        ),
        challenge(
          'Embed a video with controls and a poster, an MP4 source, an English captions track, and a download link below the player.',
          [
            'Use controls and crossorigin="anonymous" so the preview can load the captions.',
            'Add a source with src="tour.mp4" and type="video/mp4".',
            'Add a track with kind="captions", src="tour-en.vtt", srclang="en", and label="English".',
            'Set a poster image.',
            'Add a fallback link to tour.mp4. Place it after the player so readers can always reach it.'
          ],
          `<body>
    <h1>Field notes</h1>
    <video width="640"></video>
  </body>`,
          `<body>
    <h1>Field notes</h1>
    <video controls crossorigin="anonymous" width="640" poster="cover.jpg">
      <source src="tour.mp4" type="video/mp4">
      <track kind="captions" src="tour-en.vtt" srclang="en" label="English">
    </video>
    <p><a href="tour.mp4" download>Download the video</a>.</p>
  </body>`,
          'Put the source and track inside the player. Put the download link after the closing video tag.',
          [
            exists('The video has player controls.', 'video[controls]'),
            check('The MP4 source is declared with its type.', ({ doc }) => {
              const source = doc.querySelector('video source');
              return (
                source?.getAttribute('src') === 'tour.mp4' &&
                source?.getAttribute('type') === 'video/mp4'
              );
            }),
            check('The captions track is English and labelled.', ({ doc }) => {
              const track = doc.querySelector('video track');
              return (
                track?.getAttribute('kind') === 'captions' &&
                track?.getAttribute('src') === 'tour-en.vtt' &&
                track?.getAttribute('srclang') === 'en' &&
                track?.getAttribute('label') === 'English'
              );
            }),
            check(
              'The video has a poster image.',
              ({ doc }) => Boolean(doc.querySelector('video')?.getAttribute('poster'))
            ),
            check('The fallback links to the video file.', ({ doc }) => {
              const video = doc.querySelector('video');
              const legacyFallback = video?.textContent.includes('Download') &&
                video.querySelector('a')?.getAttribute('href') === 'tour.mp4';
              const visibleFallback = Array.from(doc.querySelectorAll('a[href="tour.mp4"]')).some((link) =>
                !link.closest('video') && link.textContent.trim()
              );
              return Boolean(legacyFallback || visibleFallback);
            })
          ]
        ),
        { previewDownloads: true, previewAssets: ['cover.jpg', 'tour.mp4', 'tour-en.vtt'] }
      ),
      lesson(
        'html-26',
        'Landmarks and skip links',
        9,
        'Give a page a header, a labelled navigation, a main region, and a skip link.',
        [
          p('A landmark is a region a screen reader can jump to. The elements header, nav, main, and footer create landmarks without any attributes. A header or footer inside an article describes that article, not the whole page; a top-level one describes the page.'),
          code(
            'html',
            `<a class="skip-link" href="#main">Skip to content</a>
<header>
  <p>Kodingu field notes</p>
  <nav aria-label="Main">
    <a href="index.html">Home</a>
  </nav>
</header>
<main id="main">
  <h1>Field notes</h1>
</main>
<footer><p>Written in the browser.</p></footer>`
          ),
          p('The skip link is the first focusable element in the body, so a keyboard user reaches it before the navigation. It jumps past the menu to the main region. The main element needs an id so the link has somewhere to land.'),
          p('A nav needs a label only when there is more than one navigation region. aria-label="Main" names this one, so a screen reader can tell it apart from a footer navigation.'),
          note('Only one main region belongs on a page. A second main makes the shortcut ambiguous. Header and footer can repeat if they belong to separate articles.')
        ],
        quiz(
          'What is the first thing a keyboard user should reach on a page that has a skip link?',
          ['The footer', 'The skip link', 'The last navigation link'],
          1,
          'The skip link comes first in the body, so it is reached before the navigation. That is what lets the reader bypass the menu.'
        ),
        challenge(
          'Build the page skeleton: a skip link to #main, a header with a navigation labelled "Main", a main region with id="main" and an h1, and a footer.',
          [
            'Make the skip link to #main the first keyboard-reachable link or control. Its text is "Skip to content".',
            'Include a header element.',
            'Include a nav element with aria-label="Main" and at least one link.',
            'Include a main element with id="main" and an h1 inside it.',
            'Include a footer element.'
          ],
          `<body>
  <h1>Field notes</h1>
  <p>A page without landmarks is hard to navigate with a screen reader.</p>
</body>`,
          `<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header>
    <p>Kodingu field notes</p>
    <nav aria-label="Main">
      <a href="index.html">Home</a>
    </nav>
  </header>
  <main id="main">
    <h1>Field notes</h1>
    <p>Short notes about the web.</p>
  </main>
  <footer>
    <p>Written in the browser.</p>
  </footer>
</body>`,
          'The skip link goes first in the body. The main element keeps its id and holds the h1.',
          [
            check('The skip link is available before the other links and controls.', ({ doc }) => {
              const first = doc.querySelector('a[href]');
              if (first?.getAttribute('href') !== '#main' || first.textContent.trim() !== 'Skip to content') return false;
              const candidates = [...doc.body.querySelectorAll('a[href], button, input, select, textarea, summary, iframe, [tabindex], [contenteditable="true"]')];
              const reachable = candidates.filter((element) => {
                const style = doc.defaultView.getComputedStyle(element);
                return element.tabIndex >= 0 && !element.matches(':disabled, input[type="hidden"]') &&
                  !element.closest('[inert]') && style.visibility === 'visible' && element.getClientRects().length > 0;
              });
              return reachable[0] === first && !reachable.slice(1).some((element) =>
                element.tabIndex > 0 && (first.tabIndex === 0 || element.tabIndex < first.tabIndex)
              );
            }),
            exists('The page has a header.', 'header'),
            check(
              'The navigation is labelled and contains a link.',
              ({ doc }) => Boolean(doc.querySelector('nav[aria-label="Main"] a'))
            ),
            check('The main region has the unique id "main".', ({ doc }) =>
              doc.querySelectorAll('#main').length === 1 && Boolean(doc.querySelector('main#main'))
            ),
            exists('The h1 lives inside the main region.', 'main#main h1'),
            exists('The page has a footer.', 'footer')
          ]
        )
      )
    ],
    {
      review: {
        prompt: 'Without scrolling back: what makes an image responsive in markup, and which region does a skip link jump to?',
        answer: 'srcset offers candidates with their real widths and sizes estimates the slot, while CSS or width and height control the rendered box. A skip link jumps to the main region by its id.'
      }
    }
  )
];

# Security & Privacy 2.1 — Trust Boundary Closure

Baseline: `07b0dbd2f29a656bdadfa380bff6c70ef9ff2f1c` (PR #33).
This is a targeted follow-up to the 2.0 security ledger, not a security certification.
Preserve the static local-first design, zero runtime dependencies, all 70 lessons,
6 challenges, 4 projects, 426 checks, 413 corpus fixtures, existing progress,
drafts, historical XP and local certificates.

## SP-FIX-01–06 implementation reconciliation

| Package | Changes | Remaining evidence or decision |
|---|---|---|
| SP-FIX-01 | Detached full-document parsing in preview construction, runner result parsing, project profiles and lesson media embedding. No learner nodes adopted into the trusted UI. | Detached parser request canary, full document fidelity and three-engine compatibility must pass. A detached document is not a general sanitizer. |
| SP-FIX-02 | Connected script-disabled preview/assessment frames receive an additional restrictive CSP with explicit authored image/media/notes paths. Refresh directives removed from generated frames only; host and sandbox grants unchanged. Added preview canary and IndexedDB tests. | CSP URL path sources do not constrain every query or redirect; ordinary link navigation, nested srcdoc, all browser APIs, top navigation and full registration/permission matrix require more tests. |
| SP-FIX-03 | Strict known-field schemas for runner/preflight envelopes, nested errors/logs/results. Certificate rendering test confirms literal text at the actual UI sink. | Structured cloning occurs before validation; no hard transport/heap quota or tamper-proof grading. Complete contextual sink audit remains open. |
| SP-FIX-04 | Cache v67: approved response MIME and decoded-body limits (2 MiB generally, 16 MiB video), private/non-200 and unknown URL exclusions preserved. During version migration, stale HTML/JS/CSS are not revived when refresh fails; eligible bounded public media may be retained. Added real-policy unit tests. | Full browser migration matrix, quota and slow/aborted response handling, actual CDN MIME compatibility, and security-sensitive rollout evidence remain open. |
| SP-FIX-05 | Owner-run read-only HTTPS response header parity script; explicit governance checklist below. | Production response checks not executed; branch protection, alert and hosting settings require authorized owner inspection. |
| SP-FIX-06 | This ledger, new test integration and explicit unaccepted risk statement. | CI/Sonar not awaited at owner's request; independent review, risk decision and actual final-head evidence remain required. |

## Parsing and static frame contract

Document.parseHTMLUnsafe parses learner HTML as a complete document, preserving the head,
body, document-level attributes and doctype. The parser checks that the result
has no browsing context and uses the about:blank URL. Static previews remove script elements except JSON and JSON-LD data blocks. The application serializes the result for the
restricted frame and keeps learner nodes out of the application document.
The browser canary checks resource
requests during parsing and subsequent restricted display; a passing test
applies only to the tested paths. Do not treat document parsing as sanitization.

The connected preview/assessment profile adds script/worker/connect/object/base/
form/font restrictions and inline styles, permits data media and explicitly
listed authored media/notes URLs. It preserves existing sandbox attributes.
The injected CSP element is removed from the loaded assessment DOM so it
cannot satisfy a learner markup criterion; the browser's applied policy remains.
Refresh directives are omitted only from generated frame markup, not saved or
downloaded source. Ordinary links are not converted into a new navigation system.
CSP path matching is not a guarantee of zero network traffic. Preserve existing
offline media, download, responsive checks and project snapshots.

## Cache behavior and migration

Eligibility still requires an approved URL, a public successful response and
an eligible final URL. The MIME policy matches the requested and final resource
type. Check declared size and count streamed decoded body bytes on a clone before
persisting. These are cache-entry limits, not a hard network, memory or total
cache quota. The original online response is still served when a cache write
is rejected. When a visited resource cannot be refreshed during upgrade, only
eligible public media is eligible for old-cache fallback. Older executable and
HTML documents are omitted rather than carried across a security upgrade.
Existing online refresh and unrelated-cache preservation must continue to pass.
Test wrong MIME, private responses, declared/decoded size, old-code rejection,
and media fallback using actual trusted service-worker policy code.

## Owner governance and production evidence

After deploying the reviewed revision, run:

```sh
npm run verify:headers -- https://kodingu.pages.dev
```

This optional command is not automatically run against production by PR CI.
It checks selected route status, frame/CSP policy, nosniff, referrer and opener
headers, camera/microphone/geolocation restrictions, media CORS and SW cache
control, and reports HSTS and MIME as observations. CDN error/redirect paths,
production resource MIME and actual hosting settings still need review.

Record owner evidence for required main checks/reviews, force-push/deletion
restrictions, CodeQL/Dependabot/secret-scanning alert visibility, private
vulnerability reporting, Cloudflare production branch and preview access,
hosting analytics/retention and release rollback procedures. Do not change
these settings automatically or infer them from green workflows.

## Residual availability decision — NOT ACCEPTED

The six supervised DOM-dependent/event-handler probes on PR #33 required
external process termination on Chromium, Firefox and WebKit. Static browser
sandboxing is origin isolation, not hard CPU isolation. Worker preflight is
heuristic; parent timers do not guarantee arbitrary DOM termination. Retain
existing explicit Run/Check, draft recovery, worker containment, bounded
resources and documented browser-close guidance. A separate architecture
decision is required to guarantee stronger containment, or an explicit owner
decision to accept the residual local availability risk. PR creation, CI
success or merge must not be interpreted as owner risk acceptance.

## Acceptance gates (source and intended verification; final-head results pending)

| Gate | Status |
|---|---|
| S01 | Baseline threat model retained. |
| S02 | Open: confirmed hard DOM containment limitation; owner decision required. |
| S03 | Additional origin/IndexedDB canaries, pending CI. |
| S04 | Sandbox grants unchanged; additional static profile, pending compatibility. |
| S05 | Partial: narrowed resource profiles and additional canaries; full navigation/redirect matrix open. |
| S06 | Detached parser implementation; browser request evidence required. |
| S07 | Partial: actual certificate sink regression; full sink inventory open. |
| S08 | Known-field validation, existing strict protocol tests required. |
| S09 | Preserve 2.0 backup validation. |
| S10 | Preserve canonical XP and legacy data; storage audit separate. |
| S11 | Privacy notice retained; hosting facts owner-verified only. |
| S12 | Preserve existing deletion tests. |
| S13 | Local certificates remain explicitly unverified. |
| S14 | MIME/size/migration policy and tests; broader PWA rollout pending. |
| S15 | Owner-run header script available; actual production evidence open. |
| S16 | Preserve full dependency audit, scanner digest and vendor provenance tests. |
| S17 | Open: owner governance verification required. |
| S18 | Existing private triage policy retained. |
| S19 | Expanded existing three-engine suite and cache policy tests; final-head CI pending. |
| S20 | Open: final verification, governance/production evidence and explicit risk decision required. |

## Verification

Run npm run verify:cache-security, npm run lint, npm run audit:deps, npm run verify,
npm run verify:assessment, npm run audit:ui, npm run smoke:browsers and
node scripts/verify-security.mjs chromium (also firefox/webkit). Preserve all
1,357 baseline functional assertions and 413 fixtures. No tests should be
weakened to get green checks. Security fixtures use only local synthetic canaries.
A limited local Chromium parser snippet confirmed full-document structure and
non-execution of an inline script; local repository checkout and HTTP browser
verification were blocked by the environment. This is not a full verification.
At owner request, stop after PR creation; do not wait for CI/SonarCloud.
No merge, production deployment, or repository security setting change authorized.

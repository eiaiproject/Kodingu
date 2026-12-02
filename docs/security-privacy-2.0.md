# Security & Privacy 2.0 — trust-boundary and acceptance ledger

Baseline: ad76d505d66fb244c2193db782c899f84e6f184b (Engine 2.1). Static local-first learning application, public source, no account, runtime dependency or learning-data backend. Preserve all 70 lessons, 6 challenges, 4 projects, 426 checks, 413 baseline corpus fixtures, original drafts and historical completion records. This ledger describes source changes and required evidence, not a security certification.

## Threat model and decisions

Protected assets: learner drafts, certificate name, progress and history, parent origin DOM and storage, public static asset integrity, availability of the browser workspace and trusted deployments. Untrusted inputs include learner code/markup, runner messages, backup JSON, query strings and build-time downloaded assets. The browser profile owner controls local data. Certificates are unsigned local records, not verifiable credentials. Shared execution realms cannot provide tamper-proof assessment.

The six previously supervised actual-DOM nontermination probes required external process termination in Chromium, Firefox and WebKit. Worker preflight is a heuristic, not a proof of termination; iframe timers/abort signals cannot guarantee interruptibility. Retain static architecture pending explicit owner risk decision; no remote execution, no automatic execution of restored scripts, no security relaxation. Privacy notice explains safe recovery and downloaded-file boundary. No claim that owner has accepted this risk.

Executable frames now have explicit additional CSP profiles: connection/form/object/base/frame denied; images/media limited to data; fonts denied; preflight worker blob only; DOM runner cannot create workers. Script sources are the exact trusted bootstrap path and blob URLs; stylesheet sources are inline only. Host CSP remains unchanged. Focus permission applies only when checks exist, not ordinary Run. The existing visible and HTML/CSS assessment contexts deliberately retain authored media support. Parent-side parsing and navigation/resource effects outside executable contexts remain open, including actual resource requests during DOMParser construction. Never insert learner markup into the trusted application DOM.

Temporary storage always uses the bounded in-memory shim (512 Ki code units and 1,024 entries), not persistent storage. Result validation bounds error names/messages and numeric locations; existing source/channel/origin/count/boolean/log/snapshot guards remain. Not a transport or heap quota.

Current v2 stored XP and imports derive totals from known completions. Pre-versioned legacy totals remain compatible with existing migration tests; strict import filters project IDs, while ordinary reads retain safe legacy check keys with bounded entries to support legacy mapping. Broader migration/atomicity review remains separate.

Cache eligibility is restricted to public shell, known-format lesson/modules/notes/media and canonical curriculum IDs and constrained query keys. Reject private/no-store, non-200, opaque and cross-origin final responses; malformed cache messages ignored. Valid same-origin redirects remain supported where needed for canonical routing. Unknown navigation can use the offline fallback without persisting a response. Limits are not a global byte quota or authenticated asset verification. Migration fallback may retain older eligible assets when offline; a complete security-sensitive cache upgrade audit remains open.

## Work packages

| ID | Source work / remaining evidence |
|---|---|
| SP-01 | Pinned baseline and threat model above. |
| SP-02 | Confirmed residual actual-DOM availability risk; owner architectural decision required. |
| SP-03 | Existing supervised probes/recovery retained; privacy recovery guidance. More resource-exhaustion fixtures open. |
| SP-04 | Explicit executable profiles; full all-context capability registry open. |
| SP-05 | Narrowed preflight and runner CSP, preserve host policy; static/assessment profile work open. |
| SP-06 | Synthetic parent DOM/cookie canary browser regression. |
| SP-07 | Synthetic parent storage/cache/SW access tests; full IndexedDB/registration matrix open. |
| SP-08 | Denied same-origin fetch and image tests with local server request counter; full resource/redirect matrix open. |
| SP-09 | Parent-side inert parsing resource effects not resolved; isolated characterization required. |
| SP-10 | Executable frame-src denied; navigation and static preview audit open. |
| SP-11 | Focus permission restricted to check runs; per-test capability and media download audit open. |
| SP-12 | Existing escaped rendering and safe text sinks preserved; full sink inventory open. |
| SP-13 | Synthetic backup name and sensitive keys tests; comprehensive DOM XSS regression open. |
| SP-14 | Bounded error fields and location validation; oversized/unknown message fields residual. |
| SP-15 | Canonical completion maps, safe keys, bounded project check entries; strict import filters IDs. |
| SP-16 | Canonical v2 XP, legacy migration retained; dedicated storage audit needed. |
| SP-17 | Honest local certificate disclosure preserved in UI and privacy notice. |
| SP-18 | Published privacy notice and data inventory; hosting dashboard/retention unknown. |
| SP-19 | Private backup, recovery text and shared-device guidance. |
| SP-20 | Exact deletion scope clarified, baseline deletion tests retained; cache deletion separate. |
| SP-21 | Restricted service-worker eligibility, response checks, malformed messages. |
| SP-22 | Existing migration regressions preserved; broader offline downgrade/header/size tests open. |
| SP-23 | Production response-header verification pending independent HTTPS access. |
| SP-24 | Full npm audit including dev dependencies; high/critical fail threshold, runtime command separately available. The first expanded audit found critical GHSA-ghv9-86vm-4v8m in cross-spawn 7.0.6; updated lockfile to 7.1.0 using registry integrity from CI. Subsequent Node 22/24 audits reported zero vulnerabilities. |
| SP-25 | Checkout credentials disabled, read-only scanner mount; Gitleaks image pinned to the exact official image digest reported by successful CI pull. |
| SP-26 | Bounded downloads, redirect rejection, expected font metadata, strict geometric SVG validator, committed SHA-256 manifest and verification suite. Upstream signature/refresh execution remains unverified. |
| SP-27 | Owner must inspect branch protection, alert visibility, preview access and deployment configuration. |
| SP-28 | Private reporting and triage contract updated. |
| SP-29 | Dedicated security suite in three-engine CI; no claim of full adversarial penetration test. |
| SP-30 | This ledger and actual final-head CI logs; downloadable evidence and owner decisions pending. |

## Acceptance gates

| Gate | Evidence / status before CI |
|---|---|
| S01 | Baseline/threat model documented. |
| S02 | Open: hard CPU isolation unavailable; explicit owner decision needed. |
| S03 | Parent canary suite added, pending execution. |
| S04 | Sandbox flags preserved; executable resource profiles narrowed. |
| S05 | Partial: specific denied resource tests; comprehensive matrix open. |
| S06 | Open: parsing side effects not yet controlled. |
| S07 | Partial: existing safe text sinks and backup canaries; full XSS suite open. |
| S08 | Error bounds added, existing strict protocol regression required. |
| S09 | Schema/ID hardening and fixtures, pending CI. |
| S10 | Canonical current totals with legacy compatibility, pending CI. |
| S11 | Privacy notice published in branch; owner hosting details pending. |
| S12 | Existing deletion tests and clarified scope. |
| S13 | Local certificate non-verification retained. |
| S14 | Cache eligibility and existing migration tests, pending CI. |
| S15 | Open: production header parity not measured. |
| S16 | Full dev audit and patched cross-spawn, reduced CI credential exposure, Gitleaks digest and vendor manifest. Full upstream attestation remains open. |
| S17 | Open: settings inaccessible through current integration. |
| S18 | Private triage guidance documented. |
| S19 | Three-engine suite added; full baseline/CI must pass. |
| S20 | Open until evidence reviewed and residual risks accepted by owner. |

## Verification

Run node scripts/verify-vendor-policy.mjs, npm run lint, npm run audit:deps, npm run audit:runtime, npm run verify, npm run verify:assessment, npm run audit:ui, npm run smoke:browsers, and node scripts/verify-security.mjs chromium (also firefox/webkit after installing browser). Verify existing 1,357 assertions and 413 fixtures per engine. Security test uses a disposable local origin, synthetic canaries, and an actual local request counter, not real learner data or production attack traffic. CI success only establishes tested behavior. CodeQL and SonarCloud check results are separate evidence, not a proof of security. No merge or deployment authorized. Do not weaken tests to obtain a green check.

## Observed iteration evidence (not final-head sign-off)

- First expanded npm audit failed on critical cross-spawn advisory; registry metadata was obtained through a disposable read-only CI job. The 7.1.0 lockfile fix was verified by zero-vulnerability audit on Node 22 and 24 in run 46829148670.
- Run 46829241730 demonstrated nine new Chromium security assertions, then caught an offline fallback regression. The correction preserves fallback for unknown navigation without caching it.
- Run 46829878089 on head 4dad496 confirmed Chromium security tests, 1,357/1,357 functional checks and 413/413 corpus classification on Node 22; Firefox/WebKit corpus, security suite and smoke completed successfully. Node 24 functional and corpus steps also passed. Later head includes vendor provenance tests and a Sonar S3735 correction; require fresh CI on the final head.
- Sonar metadata retrieved via the public API in CI identified S3735 (remove void operator in parent isolation fixture); corrected without changing the canary contract. Temporary diagnostic steps removed. No claim of final Sonar zero issues until the final check is read.
- Existing Cloudflare GitHub integration automatically creates branch previews on PR commits. No production deployment or merge was requested or triggered manually; preview settings remain an owner-controlled configuration.

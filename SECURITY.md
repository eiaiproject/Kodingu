# Security policy

## Supported version

The live site at <https://kodingu.pages.dev/> is the supported version. The
site is static: it has no account system, backend, or runtime dependency.
Progress, drafts, and preferences stay in the learner's browser.

## Reporting a vulnerability

Report suspected vulnerabilities privately through GitHub:

<https://github.com/eiaiproject/Kodingu/security/advisories/new>

Do not open a public issue for a vulnerability that could affect other
learners. Include the page or file, the steps to reproduce, and what you
expected to happen.

Reports are reviewed as time allows. There is no bug bounty.

## Handling and limitations

Use disposable browser profiles and synthetic data to reproduce issues. Never include real learner data, credentials, or private backups. Maintainers should record affected versions, confidentiality/integrity/availability impact, verification evidence, a fix or mitigation, and release/cache-update status before coordinating disclosure. No response-time SLA is promised.

Sandboxed DOM code is not guaranteed to be interruptible. The external watchdog tests characterize this availability risk; they do not provide production process isolation. If a tab becomes unresponsive, close it using browser controls. Do not run untrusted downloaded projects. See the [privacy and safety notice](https://kodingu.pages.dev/privacy).

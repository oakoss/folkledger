# Dependency audit for Folkledger

19 December 2026 · Source review and disposable resolution trials.
Recommendations are open. Accepted ADRs retain their existing scope.
No application manifest, lockfile, task or dependency was added.

**For Reed, keep the four-package architecture.** Test the smallest
working path from a permitted scan through a reviewed correction to a
printable report. Two package choices need early attention. Prove the
Node hosting and SQLite pairing alongside Workers/D1. Keep the proposed
PWA build plugin on hold pending the [resolution findings](#resolution-trials).
Neither issue requires changing the research model.

## Reading the register

The [dependency register](dependencies.csv) contains 160 package-version
records for 159 distinct npm names. It includes every entry in the
[original 76](evidence-review.md#versions-checked), every direct name in
[Freshbos](freshbos.md) and additional comparison candidates. Two
Better Auth MCP versions distinguish its reference and our trial.
Origin indicates the first inventory used. A package can appear in both
projects. Each row identifies one primary [specification](specs/README.md),
a review point, evidence link and purpose. A–E indicate when to revisit
a choice, not a commitment to ship the package at that stage.

- **Pin** preserves the exact accepted Drizzle pair. **Keep** preserves
  a direction or existing tool. Other version numbers are trial inputs.
- **Trial** calls for a discriminating test. **Alternative** compares
  approaches. **Hold** identifies a blocker. **Defer** needs a concrete
  use case first. **Indirect** avoids a direct dependency unless imported.
  **Tool only** excludes the package from the shipped application.
- The fixture column identifies the 17 runtime and 10 development
  entries in the first disposable manifest. It neither sets package
  ownership nor includes every tool needed to scaffold.
- Each row links to its npm version metadata. License is the declared
  value. Size is the unpacked package in bytes, excluding dependencies.
  Blank means unavailable. Neither size nor dependency count predicts
  shipped JavaScript, platform binaries, cold start or memory usage.
- Compare each recorded release with its registry default tag at review.
  Twenty-one differ, including 11 of the original records. Sixteen
  records had a default release older than a year. Age prompts review
  of issue handling, ownership and support. It cannot establish neglect.
  Refresh registry data before pinning. Never upgrade by tag alone.

## Ten areas

### 1. TanStack and AI

Keep Start, Router and Query in the web layer. Use Form for editable
values, DB for synchronized views and [Hotkeys](https://tanstack.com/hotkeys/latest/docs/overview)
for commands. Verify that typing in the census transcription never invokes
a global shortcut. Keep mutable UI transitions with XState Store. Avoid
another direct store unless ownership changes.

Compare [Pacer](https://tanstack.com/pacer/latest/docs/overview) with timers,
request cancellation and deduplication on a rapid name search. Check the
last result after a tree switch. Server authorization, limits and receipts
still apply to direct callers. Use a native table and pagination first.
Trial Table for sorting and column controls and
[Virtual](https://tanstack.com/virtual/latest/docs/introduction) for measured
rendering pressure. Require preserved focus and a usable full printout.
Devtools belongs only in synthetic development builds.

Keep [TanStack AI and Harness](adrs/0042-ai-execution.md) outside the
manual path. Compare one approved adapter at a time against the same
bounded reading, cancellation, abstention and cost checks. Exercise BYOK
both ways in D. Never send a real record to compare providers.

### 2. React and UI

Use the [Oakoss component checks](oakoss-ui.md#implementation-checks)
before adding class utilities, wrappers or a second component library.
Inspect generated imports, Lucide labels, CSS, fonts and licenses.
Retain the React Aria fallback. Prefer built-in hooks for component state
and Intl for presentation. Use Paraglide with typed arguments and test
separate locale requests for server-rendered forms.

Compare [React Compiler](https://react.dev/learn/react-compiler/incremental-adoption)
on and off for cousin comparison and tree expansion. Measure latency,
render counts, startup and build cost. Check keyboard focus and draft
submission. Keep React Doctor advisory pending network and license review.
The 0.9.23 tarball labels its license “Modified MIT License”. Review the
actual package terms before adoption. Do not classify it as ordinary MIT.

### 3. Genealogy and interchange

Keep identity, kinship and uncertainty in portable core operations.
Hand-check pedigree collapse, two parent roles, a loop and a hidden path.
A rendering library cannot establish relationships. Preserve dual dates
and original scripts. Use Temporal or a polyfill only for supported civil
operations. Compare exact names and safe full-text lookup with Fuse and
uFuzzy on short names, aliases and diacritics. Require unchanged visible
ranking when a hidden record is added.

Compare read-gedcom and gedcom with a small version-specific reader against
[GEDCOM 7](https://gedcom.io/specifications/FamilySearchGEDCOMv7.html)
and [S10](specs/collaboration.md#s10). Require 7 import and export,
5.5.1 import, unknown tags, forward references, malformed input, source
locations and an honest loss report. A successful parse cannot certify a
writer. Keep GEDCOM X separate. Compare fflate and zip.js for bounded
GEDZIP handling, cancellation and exact paths. Reject genetic data before
general processing. No parser, writer or archive library is selected.

### 4. Visualization

Start Reed with the accessible list and side-by-side comparison.
Use SVG for a small pedigree and test a repeated ancestor without
duplicating the stored person. Compare [D3 hierarchy](https://d3js.org/d3-hierarchy/tree)
on a tree projection with Dagre on a directed graph. Consider
[React Flow](https://reactflow.dev/learn/layouting/layouting) only if
interactive graph editing earns its cost. Hold ELK pending license and
layout review. Require equivalent keyboard traversal, no hidden paths
and deterministic print positions.

For S22 compare Leaflet with [MapLibre](https://maplibre.org/maplibre-gl-js/docs/)
on a dated boundary and imprecise location. Test without a tile service,
check rights and prohibit private coordinate disclosure. Retain a text
history. Use a table for coverage before considering Recharts.

### 5. Documents and citations

Start with [print CSS](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Printing)
and stable citation identifiers. Check the Reed edition with long notes,
RTL text, an unavailable register, page breaks and shortened references.
Compare pdf-lib and React PDF only if browser print fails the required
output. Verify text selection, font embedding and independent reopening.

Keep original source data independent of rendering. Compare Citation.js
for interchange and citeproc for formatting. Review the processor,
templates, locales and styles separately under
[the citation safeguards](research/0033-citation-template-licensing.md).
Start with structured plain text. Trial Tiptap and ProseMirror only for
a demonstrated authoring gap. Sanitize any rich import and preserve the
literal reading. Gate [Tesseract](https://tesseract.projectnaptha.com/)
and other processing on rights, isolation, language assets, resource
limits and locator accuracy on both hosts. Manual transcription survives.

### 6. Media and storage

Use a private versioned original and verify bytes before citation.
Compare native previews and exifr with [Sharp](https://sharp.pixelplumbing.com/install/)
on Node. Measure memory on a rotated image and withhold location metadata
from a restricted copy. Never substitute a protected original for a
failed derivative. Check large images, interrupted transfers and duplicate
parts before adding a decoder or browser compression library.

Compare application-managed verified parts with
[tus](https://tus.io/protocols/resumable-upload). A client needs a
compatible server. Resume after a lock with the same logical object and
check the final digest. Start with local storage and
[R2 bindings](https://developers.cloudflare.com/r2/api/workers/workers-api-reference/).
Load an S3 client only on its server path after per-provider migration,
cost, authorization and rollback checks.

### 7. Infrastructure and services

Keep cf and the Cloudflare Vite plugin, with Wrangler for verified
fallbacks. Compare Nitro against the simplest supported Start Node
entry on Compose. Test cookies, streamed responses, cold starts and
shutdown. Compare built-in Node SQLite and better-sqlite3 with the
accepted Drizzle pair. The standalone Node probe below covers neither
Drizzle nor D1. [Varlock PR 1351](https://github.com/dmno-dev/varlock/pull/1351)
was open at review. Retain validated server configuration until a released
integration passes secret isolation and cold-start checks.

Start with allowlisted structured events. Compare evlog on Workers and
Pino on Node only for missing operational context. Inject private text
in nested errors. Keep audit events separate. Retain the database receipt
and job lifecycle under [S13](specs/operations.md#s13). Compare polling
and [Cloudflare Queues](https://developers.cloudflare.com/queues/) with a
lost notification and a duplicate delivery. No mandatory Redis or external
queue. Keep in-app notices and recovery independent of email. Compare
[React Email](https://react.email/docs/introduction) templates and plain
messages independently of Cloudflare or Resend delivery. The registry marks
[@react-email/components 1.0.12](https://registry.npmjs.org/@react-email%2Fcomponents/1.0.12)
deprecated. Exclude that package from new work.

### 8. Security and privacy

Keep Better Auth, the Relations v2 adapter and local enrollment.
Verify passkeys, MFA, session revocation and independent recovery before
protected alpha. Avoid duplicating credential handling through a second
direct WebAuthn integration. Scope every evidence read at the application
service, including exports, attachments and offline replays.

Compare established [Web Crypto implementations](https://developers.cloudflare.com/workers/runtime-apis/web-crypto/)
on both hosts against the [recovery requirements](adrs/0009-recovery-and-succession.md).
Check authorized operations, interoperable recovery, key separation,
rotation, erasure and restore after device loss. Hold additional cipher
libraries until a reviewed requirement justifies one. Keep BYOK disabled
pending independent key custody and verification. Provider storage
encryption alone cannot establish operator blindness. Use the
[OWASP storage guidance](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html)
when reviewing that design.

### 9. Offline and PWA

Keep the responsive PWA and manual online path. Trial a small native
service worker with explicit public asset caching. Check that private
HTML, API responses, media and approval data never enter a general
cache. Verify an interrupted upgrade, stale tabs and sign-out before
enabling offline access. Delaying a plugin leaves this requirement intact.

Compare [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)
alone, idb, Dexie and TanStack browser SQLite persistence using the
[S37 workload](specs/platform.md#s37). Measure quota failure, encrypted
draft recovery, handoff between two writers, grant expiry, interrupted
reload and replay after restore. Evaluate [Web Locks](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API)
for coordination, retaining server revision checks. The SQLite candidate
also resolved wa-sqlite 1.7.2. Its registry license field was absent.
The [package archive](https://registry.npmjs.org/@journeyapps/wa-sqlite/-/wa-sqlite-1.7.2.tgz)
contains an MIT license. Verify the actual shipped WASM and notices separately.

### 10. Dependency governance

Follow [A39](adrs/0039-developer-workflow.md) and the
[workspace policy](research/0056-developer-workflow.md). Keep Node and pnpm
pins aligned, one root lockfile, a one-day delay for new resolutions and
reviewed exceptions. Treat build scripts and packaged agent skills as
separate trust decisions. Reject cycles, duplicate ownership, unwanted
server imports and production devtools. Retain Oxlint, Oxfmt, limited
ESLint, markdownlint-cli2 and Lefthook. Compare new tooling by unique
defects caught. Verify failed and cancelled checks reach CI Summary.

For each update review the registry owner and repository, recent releases,
deprecations, provenance where available, license text, advisories and
the lockfile diff. Group related updates and test rollback on copies.
Follow [OWASP supply-chain guidance](https://cheatsheetseries.owasp.org/cheatsheets/Software_Supply_Chain_Security_Cheat_Sheet.html).
Generate separate inventories for the browser, Worker, Node image and
build tools from the actual artifacts. Include fonts, WASM, native
binaries and base images. Measure compressed output, cold starts and
memory on representative hosts. Keep distribution terms open under the
[licensing deadline](research/0012-licensing-and-costs.md#before-accepting-contributions-or-distributing-builds).

## Seven Freshbos candidates

These are follow-ups to the [pinned source comparison](freshbos.md).
The suggestions below do not authorize a service, expenditure or install.

| Candidate | Recommendation and discriminating check |
| --- | --- |
| [axe with Playwright](https://playwright.dev/docs/accessibility-testing) | First trial. The fixture resolved axe 4.14.1 against playwright-core 1.66.1 via the matching test runner. Scan an open dialog, error state and confirmation. Remove a control name and require the check to catch it. Retain human testing. |
| [Cloudflare Oxlint config](https://github.com/cloudflare/oxlint-config) | Trial its root export independently. Metadata for 0.3.0 marks the Vite Plus peer optional. Verify a Worker-only error missed by the current rules and keep Node files outside that scope. |
| [Virtual file routes](https://tanstack.com/router/latest/docs/framework/react/routing/virtual-file-routes) | Defer. Compare only for a concrete file layout problem, preserving public ownership of the root and private preload protection. |
| [Better Auth MCP](https://better-auth.com/docs/plugins/mcp) | Trial the 1.7.31 suite before D. Use its JWT integration and one OAuth provider registration. Keep token roles separate. Prove read-only consent, audience checks and revocation through actual calls. Choose the MCP transport SDK independently. |
| [TanStack AI TypeSafe](https://tanstack.com/ai/latest/docs/evaluate/evaluate) | Defer. This is an HTTP provider for Jev decisions. ArkType validation and typed application contracts remain necessary. Require a permitted destination, consent, cost controls and a reason to use another provider. |
| [Vite Plus](https://viteplus.dev/guide/) | Keep standard Vite. Freshbos substitutes its Vite package. Reconsider only after comparing both host builds, checks, plugin behavior and maintenance cost. |
| [Sentry filtering](https://docs.sentry.io/platforms/javascript/guides/cloudflare/configuration/filtering/) | Test the pattern with a local sink across messages, errors, breadcrumbs and spans. Keep external telemetry off by default and session replay prohibited. No SDK required for that trial. |

## Resolution trials

Disposable, private package manifests outside Git, macOS arm64, Node
26.15.1 and pnpm 12.30.1. No application code or dependency lifecycle
scripts ran. The counts below exclude 17 package-manager entries from
the application package totals. Advisory counts are the result of
[pnpm audit](https://pnpm.io/cli/audit) at review time, not a certification.

| Fixture | Direct | Resolved package records | Reported advisories |
| --- | ---: | ---: | --- |
| Reed compatibility sample | 27 | 406 | 0 |
| Expanded comparison | 43 | 746 | 4 moderate |
| Expanded without vite-plugin-pwa | 42 | 449 | 0 |

The expanded manifest adds the following register entries to the Reed
sample as dependencies for comparison. This grouping does not indicate
production placement. Use the suite-matched MCP version.

- `@tanstack/db@1.0.0-rc.1.10`
- `@tanstack/offline-transactions@1.2.1`
- `@better-auth/cimd@1.7.31`
- `@modelcontextprotocol/client@2.6.0`
- `@modelcontextprotocol/server@2.6.0`
- `@tanstack/ai-mcp@1.5.0`
- `@tanstack/ai-openai@1.5.0`
- `@tanstack/ai@1.15.0`
- `@tanstack/ai-harness@0.9.0`
- `@tanstack/query-db-collection@1.5.5`
- `@tanstack/react-db@1.0.0-rc.1.10`
- `vite-plugin-pwa@2.0.0`
- `workbox-window@7.4.1`
- `@better-auth/mcp@1.7.31`
- `@tanstack/ai-typesafe@1.1.0`
- `@tanstack/browser-db-sqlite-persistence@1.0.0-rc.1.10`

To repeat, use each exact version from the register in a new private
manifest. Set packageManager to pnpm@12.30.1. In pnpm-workspace.yaml set
minimumReleaseAge to 1440, strictPeerDependencies to true and pmOnFail
to error. Use separate clean directories. Re-resolving transitives may
produce different results. Retain actual lockfiles when implementation
begins.

1. Run `pnpm install --lockfile-only --ignore-scripts` followed by
   `pnpm install --lockfile-only --ignore-scripts --frozen-lockfile`
   and `pnpm audit --json`. The Reed frozen run reported
   `Lockfile passes supply-chain policies`. The expanded frozen check
   also passed despite its advisories. Run both checks.
2. Change only Vitest from 4.1.12 to 3.2.4 in the Reed manifest. The
   frozen run failed with `ERR_PNPM_OUTDATED_LOCKFILE`. A fresh strict
   resolution failed with `ERR_PNPM_PEER_DEP_ISSUES` for the Workers
   Vitest plugin. Restoring 4.1.12 restored the frozen check.
3. In the expanded fixture, `pnpm why glob --lockfile-only` traced
   vite-plugin-pwa 2.0.0 through workbox-build 7.4.1 to deprecated
   glob 11.1.0 and its minimatch 10.2.6 dependency. The audit reported
   [glob cancellation](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4)
   and [glob ignore handling](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g)
   along with [minimatch resource use](https://github.com/advisories/GHSA-g3hv-75wg-m249)
   and [minimatch escaping](https://github.com/advisories/GHSA-c859-jr93-m5j4).
   Remove only the plugin and resolve again, retaining workbox-window.
   The four findings disappeared. This is a build dependency path.
   Exposure in a deployed application was not assessed. Prefer an
   upstream fix and repeat the audit before adoption.
4. In a separate built-in Node SQLite probe, an in-memory FTS5 table
   returned García for a search for garcia. Node also exposed Temporal,
   Intl.Segmenter and crypto.subtle. Repeat functional tests in Workers
   and supported browsers. This observation does not settle search,
   historical calendar handling or key custody.

### What still needs the actual build

The metadata screen covered all 746 distinct application package records
across the three fixtures. Zod 4.6.6 and 4.6.7 appeared transitively
even with ArkType primary. Miniflare brought Sharp into the tooling
graph. Review platform-specific libvips, Lightning CSS, axe and data
notices by shipped artifact. A development lockfile alone cannot identify
what reaches a browser or release image.

The critical unresolved checks are the actual registry-generated Oakoss
component imports, localized forms and server-only marker on both builds,
the Node driver and deploy-time migration failure cases, independent
backup recovery, and permission-safe storage and offline behavior.
Compare the [first-build checks](verification.md#scaffold) and
[open decisions](specs/README.md#decision-audit) before assigning related
work. Resolve later options only when their prerequisites apply.

# Verification audit

See the [Reed rehearsal and owner walkthrough](reed.md) for local demonstration A results.

**19 December 2026 · Research and architecture**

The project has enough evidence to compare design approaches and specify a
fictional investigation. No end-to-end release milestone has been demonstrated.
[Doop is the adopted editor](../adrs/0028-design-system.md#design-editor).
No implementation, public access or provider use is
authorized by this audit.

[Design](#design) · [Scaffold](#scaffold) · [Alpha](#alpha) · [Beta](#beta) ·
[Stable](#stable) · [Conditional](#conditional) · [Public access](#public-access) ·
[Checks repeated](#checks-repeated)

## How to read the findings

Reviewed all 84 research notes, the [wireframes](../research/0079-wireframes.html)
and all 48 accepted architecture decision records (ADRs). Each register row
classifies one material finding from a note and links the decisions it informs.
The last column is open in every row. The stage is the recommended time to
address that gap. A prerequisite for handling protected data applies earlier
if the feature is exposed earlier.

The R76 matrix places the main demonstration. This register schedules
the earliest check of a specific risk. A synthetic alpha check can precede
family review in beta and a clean installation rehearsal at stable.
“Added to Git” dates the first commit for a note. It does not date an
undated experiment or establish when a provider changed its terms.

Keep fixture names separate. [R75](../research/0075-first-release.md) uses Reed,
Reid, García and Brooks for four branches. Index entry 17 is a locator.
The Lane archive search, obituary examples and [Bell wireframes](../research/0079-user-journeys.md)
exercise different tasks. Only compare timings or results for equivalent
inputs, access and tasks.

| Evidence | Notes | Meaning for the named finding |
| --- | ---: | --- |
| Experiment | 8 | An observed result supports the narrow claim under the stated conditions. |
| Documented | 16 | The cited material supports a description or pattern. Local behavior remains untested. |
| Partial | 26 | A relevant part ran. The target integration, role, device or outcome remains unverified. |
| Deferred | 15 | The note gives an example, plan or unresolved choice without the required result. |
| Failed | 17 | A recorded result contradicts a specific assumption. Preserve the failure even where a control worked. |
| Blocked | 2 | An external eligibility or permission answer is missing for the named use. No rejection is implied. |

These counts describe the selected findings, not tests passed, open defects
or a percentage complete. For mixed evidence, the label follows the finding
most relevant to the next decision. A failed alternative does not invalidate
the accepted mitigation. The two external dependencies do not prevent
manual research or independent installations.

The baseline repeated the [checks below](#checks-repeated). The follow-up
[documentation review](evidence-review.md) checks external references,
dependency drift and conflicting guidance. [Replay instructions](replays/README.md)
identify missing trial material. The [retirement map](replays/README.md#replacement-map)
tracks which checks still need application evidence. The
[acceptance map](../specs/acceptance.md) assigns planned tests to requirements.
The register reflects the reviewed evidence, including failed controls. Recheck
time-sensitive terms and actual account permissions before relying on them.

## Priority and release boundaries

Use the [capability inventory](../research/0076-release-review.md#3-bound-the-first-release-by-capability)
to decide what ships. Use the [representative tests for ADRs 0001–0048](../research/0076-release-review.md#7-verify-decisions-by-milestone).
[ADR 0046](../adrs/0046-first-release.md) defines who may use the result.
[ADR 0047](../adrs/0047-product-experience.md#verification) adds a user outcome
at each milestone. The [five demonstrations](../research/0075-first-release.md#12-sequence-delivery-by-demonstrated-outcomes)
are tests, not five additional releases. [A48](../adrs/0048-product-defaults.md) defines defaults and failure behavior.

| Priority | When | Evidence needed to proceed |
| --- | --- | --- |
| Now | Outstanding from editor selection | Obtain independent review of a nested Bell component, overrides and rendered tokens after refresh before relying on shared updates. Use synthetic data only. [Frame access now requires authorization](../research/0083-doop-trial.md#frame-image-access). |
| Next | At scaffold review | Agree on the smallest synthetic case, allowed data, package ownership and negative tests. Resolve design assumptions that would change the boundaries. Run build and CI checks on the first implementation. |
| Required | Before personal data | Demonstration A with fiction first. Verify passkeys, MFA, applicable personal controls, account recovery and encrypted restore before moving protected data into alpha. |
| Required | Before family invitations | Repeat passkey and MFA checks. Verify isolation, delegation, denial, revocation, recovery and resource limits with independent test accounts. During beta finish B and C, including contribution, conflict and handoff. |
| Required | Before stable self-hosted distribution | Demonstrate A–E as applicable on both hosts. Exercise included options on and off. Confirm naming, upgrade, exit and owner instructions. Apply the [license deadline](../research/0012-licensing-and-costs.md#before-accepting-contributions-or-distributing-builds) independently. |
| Per feature | Before enabling a conditional path | Record approval and operating limits where applicable. Prove unavailable features stay off, with no silent alternative, charge or transfer. |
| Separate decision | Before public signup or publication | Apply [the public exposure requirements](../adrs/0011-phased-security.md) independently to each. No public access is implied by a stable build. |

### What to verify first

1. **Design with fictional data.** Compare a controlled Storybook import
   against a native Button inside PersonCard. Change its label, icon,
   theme and focus state. Check two files and a clean reviewer session.
   Require an explicit token update procedure if changes stay local.
   Test fresh Codex access to the intended file. Tool listing alone cannot
   demonstrate an authorized edit or a safe refusal.
2. **Define the first investigation.** In the [Nashville case](../research/0076-release-review.md#2-rehearse-a-correction-and-a-revocation),
   keep the scan and its index as two locators for one origin. Cite
   “M. Reed” as a clerk. Do not infer Mary, ownership or a shared identity.
   Reverse a mistaken link and resume alone in alpha. In beta, hand the
   unresolved question to a relative without an AI account.
3. **Use the same case to expose mistakes.** Reverse L after new edits.
   Quarantine X, preserve Y and independent support U, and reopen the
   affected stories. Revoke F and deny N, A and W while retaining Q.
   Repeat through search order, counts, citations, reports, exports,
   offline replay and recovery. A blank screen that also hides Q fails.
4. **Keep the work tracker scoped.** GEN-2 and GEN-3 record the identity
   and privacy design reviews. Repeat their cases before invitations.
   GEN-1 tests signed-in Codex CLI execution. GEN-4 is an isolated spike.
   GEN-5 records the documentation review. GEN-6 tracks the fictional
   [Reed walkthrough](../specs/reed.md), including separate implementation
   evidence (GEN-31) and owner review (GEN-32).

## Checks repeated

[GEN-47](../research/comparisons/ids-logging.md) supplements R15 and R49
with local controls. Hosted log disclosure and retention remain unverified.

- **Search privacy.** In Python SQLite 3.55.0, create two in-memory FTS5
  indexes with an unindexed visibility flag. Insert “Veldin Veldin”, “Landry”
  and ten “Other” rows in each. Query `Veldin OR Landry`, filter visible
  rows and sort by BM25 then row ID. Both started with Veldin. Adding ten
  invisible “Veldin” rows to just the shared index put Landry first there
  (−2.711 versus 0.000 rounded). The permitted index was unchanged.
  Removing the rows restored the order. This reproduces the
  [ranking failure](../research/0017-search-and-retrieval.md#why-isolating-ranking-matters).
  [GEN-29](../development/performance.md#gen-29-scoped-reads) repeated
  the reversal and recovery on both local hosts alongside the R51 query
  and session controls. Production search remains unverified.
- **Wireframes.** Playwright drove Chrome 159.0.8154.108 against the
  tracked local HTML. Selecting each Actions entry yielded twelve distinct
  headings at both 320 and 1280 CSS pixels. All 24 views fit horizontally.
  In every view a temporary 5000 × 1 px element triggered document overflow
  and removal cleared it. A zero-height control had not triggered overflow.
  “Try invitation” hid Actions at both widths. Forcing the button visible
  was detectable. These checks cannot establish real permission enforcement,
  user comprehension or screen reader support.

## Verification register

R links to the numbered research note. A links to the relevant ADR. A link
indicates relevance and does not imply adoption of a proposed tool.

### Supplementary trials

These studies supplement the numbered research notes. The counts above
cover only the numbered notes.

| Evidence | What the trial established | What remains to verify |
| --- | --- | --- |
| [Native service worker](replays/service-worker.md#built-worker-verification) | Chromium, Firefox and WebKit tested both local builds with a separate socket outage fixture. | Firefox's offline switch still allowed sign-in. Test physical devices separately. The earlier WebKit failure on Playwright Core 1.64.1 remains unexplained. |
| [Icon study](../design/icon-study.md#tabler-and-nodo-linear) | The six-screen comparison informed the choice of Tabler as the sole library. | Check generated Oakoss controls in GEN-14 against [S28.3](../specs/experience.md#s28). |
| [Pierre trials](../design/pierre-trials.md) | Isolated trials compared icons, transcript differences and large lists. Diffs and Trees remain proposals. | Before adopting either component, verify keyboard use, privacy and rendering in the application. |
| [Dependency version review](../dependencies/version-review.md) | The review compared 25 version differences and exercised selected combinations in disposable projects. | GEN-7 verified the first-use subset of the [approved pins](../dependencies/README.md#reed-versions-and-ownership). |

### Design

These supporting audits belong to R83 and sit outside the 84 numbered
research notes. Their remaining checks are tracked separately here.

| Supporting audit | Evidence and limits | Next verification |
| --- | --- | --- |
| [Oakoss UI](../design/oakoss-ui.md#consumer-trial) · [A43](../adrs/0043-validation-and-hydration.md#form-readiness) | [Repository controls](replays/README.md#oakoss-consumer-replay) cover native and guarded entry. The [Reed smoke test](../../apps/web/tests/smoke/open.spec.ts) exercises tab recovery and explicit retries. | Repeat on the real correction, across browsers and on deployed hosts. |
| [Skill screening](../design/skill-screening.md#paired-trial) · [A28](../adrs/0028-design-system.md) | The paired review identified layout failures in synthetic examples. It cannot measure what another reviewer would miss. | Test first-use comprehension and access to Research navigation with participants. |

The [Oakoss UI audit](../design/oakoss-ui.md#1-implementation-and-release-evidence)
verified the pinned library in isolation. The [consumer trial](../design/oakoss-ui.md#consumer-trial)
passed installation and production rendering. Unguarded `TextField` lost
early edits in three engines. Native and standalone Oakoss `Input` passed
[immediate submission](../design/oakoss-ui.md#immediate-entry-and-submission).
The [five remaining Oakoss checks](../design/oakoss-ui.md#implementation-checks)
are deferred to implementation. The R36 connector contrast finding remains open.

The [workspace direction](../adrs/0028-design-system.md#everyday-workspace)
is accepted. The [six-screen checks](../research/0083-doop-trial.md#accessibility-and-responsive-design-follow-up)
cover selected layouts and interactions. The [citation preview checks](../research/0083-doop-trial.md#citation-preview-verification)
cleared the overlap reports. Verify focus and direct-entry dismissal in
the application. Keep screen reader use, physical
devices, system contrast themes and [first-time comprehension](../research/0083-doop-trial.md#first-visit-session-pending)
open. Use Doop for composition and Storybook for implemented behavior.
Treat the other tools as alternatives, with their limitations recorded.
The [twelve-view study](../research/0079-user-journeys.md) and the three
higher-fidelity workflows cover different amounts of work. Compare the
same task and input before scoring usability or speed. Check a real
participant's ability to cite an address without accepting parentage
before treating the navigation as validated.

| Note | ADR | Evidence | Finding and limit | Next verification |
| --- | --- | --- | --- | --- |
| [R34](../research/0034-genealogy-ux.md) | [A27](../adrs/0027-genealogy-ux.md) | Deferred | Three proposed journeys have no participant results. | Observe novice and experienced researchers finding the source, correcting a link and resuming after interruption. |
| [R35](../research/0035-ux-discoverability.md) | [A27](../adrs/0027-genealogy-ux.md) | Documented | Discoverability patterns and renderer options are comparison evidence. | Compare tree and list, command search and keyboard recovery on identical tasks. Record wrong turns and lost context. |
| [R36](../research/0036-design-system.md) | [A27](../adrs/0027-genealogy-ux.md), [A28](../adrs/0028-design-system.md) | Failed | The primary border measured 1.26:1 on the light page and 2.62:1 on dark. Neither reaches 3:1 for an essential boundary. | Check actual hit areas, text expansion, privacy previews and multi-page output before freezing patterns. |
| [R38](../research/0038-design-review.md) | [A28](../adrs/0028-design-system.md) | Documented | The review uses [R36 measurements](../research/0036-design-system.md) and flags the inherited blanket motion rule. Component behavior remains untested. | Check connectors, forced colors, zoom and non-drag controls. Exercise reduced motion, focus and progress with the inherited 0.01 ms rule. |
| [R77](../research/0077-genealogy-comparison.md) | [A47](../adrs/0047-product-experience.md) | Documented | The 35-product survey combines feature claims and individual reports. | Treat reports as hypotheses. Observe real tasks before ranking features by user benefit. |
| [R78](../research/0078-genealogy-workflows.md) | [A47](../adrs/0047-product-experience.md) | Deferred | The six-product investigation is a comparative walkthrough. | Have a researcher cite the address without accepting parentage. Test the same task without AI or a provider. |
| [R79](../research/0079-user-journeys.md) | [A46](../adrs/0046-first-release.md), [A47](../adrs/0047-product-experience.md) | Partial | The interactive study simulates twelve views. See [repeated checks](#checks-repeated) for layout and guest visibility. | Compare the accepted and alternative navigation in unaided sessions with assistive technology and physical phones. Repeat with real access controls in beta. |
| [R80](../research/0080-design-tools.md) | [A28](../adrs/0028-design-system.md) | Partial | Initial import and tool discovery checks preceded the editor trials. | Use the same editing task, library change and independent review across candidates. Preserve a readable exit format. |
| [R81](../research/0081-openpencil-trial.md) | [A28](../adrs/0028-design-system.md) | Failed | OpenPencil returned requested IDs but confirmed zero of 80 selections. Manual selection worked. | Verify target before edits. Retest desktop library updates and Arabic rendering on a different machine if selected. |
| [R82](../research/0082-penpot-trial.md) | [A28](../adrs/0028-design-system.md) | Partial | Penpot confirmed 60 selections and preserved a label through a library update. A bound fill needed refresh. | Verify repaint after shared token changes, separate reviewers and library restore on a clean host. |
| [R83](../research/0083-doop-trial.md) | [A28](../adrs/0028-design-system.md) | Partial | The user confirmed the Mac app displayed self-hosted components. Despite hosted-only documentation, both publish and update worked in a local workspace after personal publishing failed. Color-only edits stayed local. Button and Badge exposed text only. The hosted desk and library opened after a service restart fixed “Canvas not found”. Codex read a desktop rename and reversal. A Storybook push through hosted MCP reported both components unchanged on repeat. [Hosted imports](../research/0083-doop-trial.md#hosted-verification) scored seven light examples at 100%. Dark and interaction checks used saved markup. The two-badge wrapper differed. [Ten font files](../research/0083-doop-trial.md#self-hosted-font-trial) matched and rendered in both specimens. [Editor trial](../research/0083-doop-trial.md#editor-adoption-trial) recovered a stale overwrite. Four Playground controls failed on the nested button. All 38 views rendered offline with bundled fonts. Navigation required separate wiring. The [rehearsal](../research/0083-doop-trial.md#recovery-rehearsal) passed two-account version checks, a fresh isolated restore with trial keys and an offline census path at both widths. Coolify listed no scheduled database backup for this resource. Proxmox-to-NAS backups are operator-reported. A previously public frame now requires view permission through the proxy. An isolated grant and revocation test passed. The [revised desk](../research/0083-doop-trial.md#interactive-bell-prototype) has 335 bindings. | Obtain independent library review. The [raw upload guard](../research/0083-doop-trial.md#raw-upload-authorization-trial) passed a synthetic PNG trial only. Verify editor integration and deployment before real content. Repeat access tests after deployment changes. Optionally restore a retained NAS backup in isolation. |
| [R84](../research/0084-name-screen.md) | [A28](../adrs/0028-design-system.md#folkledger-identity) | Deferred | Folkledger and Heritage are adopted. The registry samples and visual trial establish neither clearance nor human recognition. | Check category guesses, spelling, recall, physical print and installed icons. Resolve the Louisiana lookup and review the word and artwork in target markets. |

### Scaffold

**GEN-9, 20 December 2026.** After the [comparison](../development/performance.md#gen-9-host-comparison),
the integrated [host builds](../development/dev-environment.md#exercise-each-host-in-gen-9)
passed in both build orders. A planted
private marker in each public directory failed both output tests. Rebuilding
removed both markers.

The nonroot production container kept marker 77 across restart and
rejected missing and incorrect stores before listening. A separate run
delayed the HTTP response end by 300 ms and sent SIGTERM during the delay.
The response finished with 200 before the instrumented SQLite close ran
once. An empty D1 store returned 503 with no-store. Synthetic cookie and
query values were absent from the inspected host logs. Rendered HTML on
both targets used private, no-store.

Trivy 0.77.0 found 35 medium and 13 low OS findings and no high or critical
findings in the Linux arm64 production image. It detected no language
package files. The separate workspace audit reported no known advisories.
Hosted deployment, authentication and full recovery remain unverified.

Follow the [approved Reed investigation and responsibilities](../specs/reed.md).
GEN-7 passed a clean frozen install, Git hook checks and `pnpm check`
on macOS. A mismatched pnpm executable, a second React version and
a missing Node mode each failed independently. Both builds rejected
a server re-export and a research fixture import from the browser graph.
After restoration, both built without credentials.

The [Vitest migration](../development/testing.md#run-the-tests) passed
local and CI-style installs on macOS. All five GEN-8 fixture sets matched
their pre-migration files byte for byte. The source tests rejected a
forbidden optional dependency and duplicate React versions introduced
directly, through an alias and transitively. Syncpack detected only the
direct conflict. The build tests rejected a browser marker and a Worker
bundle containing `.env.sample`. Restoring clean inputs passed both suites.
Vitest discovery excluded the six database replay test files.

The [consumer test](../../tests/architecture/exports.test.ts) caught a
missing contracts target, a server export exposed under the browser
condition and an unlisted core entry point in separate trials. Restoring
the manifests cleared the failures. The missing target had passed the
earlier suite because the web application did not import it yet.

With Turbo 2.11.17, a warm run reused four package typechecks after
a documentation edit, two after a core edit, three after a web edit
and none after a shared TypeScript config edit. The source stage stopped
a deliberate type error before the build. A single Turbo invocation
requesting both stages started the build before reporting the error.
Six concurrent Node and Worker trials passed the build tests, including
three with new routes. They do not establish safe concurrent writes
to the shared generated route tree.

The Nitro production response test checks HTML type, sniffing protection
and absence of cross-origin permission for an untrusted origin (ASVS 5.0.0
3.2.1 and 3.4.2). Both output trees are checked for configuration and
repository metadata (partial 13.4.1). These checks cover one public route.
In GEN-9, both [Playwright checks](../../apps/web/tests/smoke/host.spec.ts)
passed in development and fresh production previews on local Workers/D1
and Linux Compose/SQLite. Blocking the wordmark broke the page check and
restoring it passed. Missing D1 bindings and an uninitialized database
returned 503. Reinitialization refused existing stores on both hosts.
Outside Vitest, Drizzle's SQLite `drizzle({ client })` preserved identity
and read marker 77. Passing the client positionally opened another
connection and failed with a missing table on macOS and Linux.
See the [measurements](../development/performance.md#gen-9-local-baseline).
Remote execution, transport security and hosted CI (GEN-10) remain unverified.

#### GEN-10 verification

On 20 December 2026 the pinned pnpm/setup action ran locally in a clean
Linux container starting with Node 24. With installation disabled it
provided Node 26.15.1 and pnpm 12.30.1 before a single frozen workspace
install. `pnpm check` passed there and on macOS. No hosted runner, branch
protection or remote deployment was exercised.

| Local workflow command | Store | Chromium results |
| --- | --- | --- |
| Worker development | Fresh local D1 | Page passed, blocked wordmark detected, recovery passed |
| Worker preview | Separate local D1 | Page passed, blocked wordmark detected, recovery passed |
| Compose development | New SQLite volume | Page passed, blocked wordmark detected, recovery passed |
| Compose production | Separate SQLite volume | Page passed, blocked wordmark detected, recovery passed |

The [workflow](../../.github/workflows/ci.yml) summary command accepted
success and rejected simulated failure, cancellation and skip. Commitlint
accepted scoped input and rejected an invalid title and a commit made
with hooks bypassed. A second React version, a research replay in test
discovery and a tracked synthetic identifier each failed the intended
check. The identifier stayed out of the captured report. Misplaced and
unindexed pages, a broken path and a stale fragment failed separately.

The [verification fixture](../../tests/verification.test.ts) exercises
fixed-clock English plurals and dates, a grant matrix, rollback and
revoked retries in isolated SQLite databases. OR in place of AND, a
retained row and a string in the numeric argument each failed. Restoring
clean inputs passed. Verify generated Paraglide messages with GEN-14
and repeat the application controls on both hosts in GEN-31.

#### Remaining scaffold checks

1. **Reproduce the build.** Match the [Reed pins](../dependencies/README.md#reed-versions-and-ownership)
   in `.nvmrc` and the root package.json. Enforce dependency age, install without
   credentials and check the resolved graph under [S39](../specs/foundation.md#s39).
   Use validated server configuration without Varlock. Start
   with the [development security baseline](../adrs/0011-phased-security.md).
2. **Prove the boundary with one read.** Combine public and private
   routes in apps/web. Put evidence rules in packages/core, strict
   operation schemas in packages/contracts and authorization and file
   access in packages/server. Move persistence into packages/database
   before GEN-11. Return only permitted display
   fields, revision identifiers and authorized fragment references.
   Reject tree changes and extra private fields. Seed a private marker
   and check public HTML, scripts, preloads, errors and serialized data.
   Deliberately import a server module and require the build check to fail.
3. **Prove one correction on both targets.** Exercise local Workers/D1
   and Compose/SQLite. Apply migrations at deployment. Alter a recorded
   checksum and require a halt. Submit a stale correction and verify no
   dependent rows change. Retry a valid operation and verify one effect.
   Switch trees during a pending read and discard the late result.
4. **Finish the manual workflow.** Check keyboard and touch operation,
   typed localized messages, hydration, form readiness and the actual
   result of invalid submissions even on HTTP 200. Test fresh production
   builds outside the test harness. Prove CI Summary rejects a failed or
   cancelled required job when hosted CI is available. Record local-only
   evidence separately. Repeat transport-specific tests as each caller
   ships, including MCP at demonstration D.

| Note | ADR | Evidence | Finding and limit | Next verification |
| --- | --- | --- | --- | --- |
| [R49](../research/0049-database-architecture.md) | [A33](../adrs/0033-better-auth.md), [A35](../adrs/0035-drizzle.md), [A36](../adrs/0036-database-architecture.md) | Partial | Relations v2 worked after default generation failed. A stale batch still inserted an observation. Changed SQL under the same name was skipped. The failed initializer showed no cooldown. | [GEN-11](replays/README.md#reed-database-replay) verified generation and decoding on SQLite and local Workers/D1. [GEN-12](replays/README.md#migration-history-control) rejected changed SQL on both local stores. Repeat on hosted D1 and require a stale update to suppress dependent inserts. |
| [R55](../research/0055-api-contracts.md) | [A38](../adrs/0038-api-architecture.md) | Failed | A picked input retained privateNote and an update allowed a tree change. Strict checks caught extras, but MCP text and handler errors independently leaked a marker. | Test input, output, text, metadata and exception projections. Verify OAuth issuance separately from discovery. |
| [R56](../research/0056-developer-workflow.md) | [A39](../adrs/0039-developer-workflow.md) | Experiment | A mismatched packageManager selected a different pnpm. Strict mismatch handling rejected it. | Verify server configuration without Varlock. Match the Reed pins and repeat a clean, credential-free install with the dependency age policy. |
| [R57](../research/0057-workspace-boundaries.md) | [A39](../adrs/0039-developer-workflow.md) | Partial | A four-package fixture and in-memory preload guard exercised imports and navigation. | Check production client chunks, direct links and private preloads in the combined web app. Keep the public root safe. |
| [R58](../research/0058-finance-tracker.md) | [A39](../adrs/0039-developer-workflow.md) | Documented | Finance Tracker patterns were inspected. Its test suite was not run. | List reused patterns and test request protection independently on server functions, callbacks and MCP. |
| [R59](../research/0059-feature-modules.md) | [A39](../adrs/0039-developer-workflow.md) | Experiment | A server import left functional assertions green but failed the module boundary check. | Repeat the deliberate bad import against the real client build and verify the check fails. |
| [R60](../research/0060-testing-architecture.md) | [A40](../adrs/0040-testing-and-preferences.md) | Deferred | The test plan describes intended coverage and CI scheduling. | Check that every required job feeds CI Summary. Fail or cancel one and confirm the gate fails. Seed a permission error. |
| [R61](../research/0061-message-libraries.md) | [A40](../adrs/0040-testing-and-preferences.md) | Failed | Generated formatter arguments accepted invalid values in the type check. | Keep typed adapters. Prove invalid keys, wrong types and extra fields fail while reviewed localized output works. |
| [R62](../research/0062-testing-trials.md) | [A40](../adrs/0040-testing-and-preferences.md) | Experiment | Full branch coverage missed an AND-to-OR mutation. Mixed cases caught it. Removing D1 reset exposed retained state. | Retain mixed grant cases, isolated storage and catalog drift failures in CI. |
| [R67](../research/0067-validator-comparison.md) | [A43](../adrs/0043-validation-and-hydration.md) | Failed | Callable ArkType exposed empty MCP properties in R66. R67 also found failures in raw OpenAPI 3.0.3 export, French subpath import and precompiled German summaries. | Compare advertised inputs with enforced refinements, including scan B. Verify app-owned messages and schema conversion. Repeat outside the Vitest Worker harness. |
| [R69](../research/0069-validator-integrations.md) | [A43](../adrs/0043-validation-and-hydration.md) | Failed | Strict Zod compilation ran in Vitest but failed in a separate Miniflare bundle. Standalone ArkType rejected external Drizzle and an uncompiled consumer could not call encode. A Wrangler-only config failed. | Retest compiled exports and offline forms on both hosts. Regress invalid plugin order and package typing. Inspect function outcomes even when valid and invalid calls both return HTTP 200. |
| [R70](../research/0070-start-imports-and-hydration.md) | [A43](../adrs/0043-validation-and-hydration.md) | Failed | A shared re-export put a synthetic server marker in browser JS despite ClientOnly. Broader import protection rejected it. | Scan all workspace chunks and serialized data. Inject the marker again. Check hydration after preload and account changes. |

### Alpha

Demonstrate manual investigation and single-user correction first.
On fictional data establish the
development baseline in [ADR 0011](../adrs/0011-phased-security.md). Before
protected personal use, verify applicable ASVS Level 2 and selected Level 3
controls, including owner recovery without bypassing key protections.
Document which records the operator can read. Do not promise zero-knowledge
hosting from an in-memory encryption example.

| Note | ADR | Evidence | Finding and limit | Next verification |
| --- | --- | --- | --- | --- |
| [R01](../research/0001-genealogical-proof-standard.md) | [A01](../adrs/0001-research-and-review.md) | Documented | Proof standard and negative evidence. | Separate a fruitless search from a missing register. Preserve conflicting testimony in an inconclusive finding. |
| [R02](../research/0002-genealogy-models.md) | [A01](../adrs/0001-research-and-review.md) | Documented | GDM, STEMMA and GEDCOM X separate different parts of evidence and identity. | Keep two mentions distinct through local acceptance. Verify that accepting one sends no external change. |
| [R04](../research/0004-provenance-and-privacy.md) | [A02](../adrs/0002-provider-data.md) | Deferred | The rights example describes intended enforcement. | Trace a restricted fragment through derivatives. Deny AI and export even when an unrestricted source states the same fact. |
| [R07](../research/0007-historical-context.md) | [A04](../adrs/0004-historical-context.md) | Documented | Historical name, calendar and jurisdiction formats. | Round-trip original spelling, disputed calendar and uncertain year. Changing a normalized candidate must leave the source intact. |
| [R11](../research/0011-authorization-and-privacy.md) | [A08](../adrs/0008-authorization-and-privacy.md), [A11](../adrs/0011-phased-security.md) | Partial | In-memory grants denied a mixed-source summary and cross-scope export. | Use GEN-3 to inform tests of disputed or unknown living status, exceptions, counts and independent grants before invitations. |
| [R13](../research/0013-encryption-and-succession.md) | [A09](../adrs/0009-recovery-and-succession.md) | Partial | In-memory key wrapping and revocation left earlier copies readable. | Restore an encrypted backup on a clean device. Distinguish login recovery from data access. Reapply erasures, deadlines and revocations. |
| [R15](../research/0015-logging.md) | [A12](../adrs/0012-operational-diagnostics.md) | Failed | Removing name and authorization alone leaked a marker. Field selection plus code validation excluded it. | Force errors, sink failure and restore on both hosts. Inspect actual outputs, protected reports and missing audit behavior. |
| [R16](../research/0016-durable-execution.md) | [A13](../adrs/0013-durable-execution.md) | Partial | SQLite exercised lease takeover and revocation. Simulated clocks covered calendar gaps and folds only. | Test overlap, missed runs and duplicate delivery. Kill a worker after commit and retry after lease expiry. Verify one effect and no duplicate charge. |
| [R17](../research/0017-search-and-retrieval.md) | [A14](../adrs/0014-search-and-retrieval.md) | Failed | Hidden rows reversed visible BM25 order despite row filtering. See [repeated checks](#checks-repeated). | Compare isolated corpora with permitted-only scoring as grant combinations grow. Measure index size and revocation lag. Test fuzzy and cached results in alpha and hybrid in D. |
| [R20](../research/0020-archival-discovery.md) | [A17](../adrs/0017-archival-discovery.md) | Partial | Public row count and synthetic coverage exercised discovery only. | Distinguish indexed, inspected and inaccessible records. Never turn a catalog count into evidence about a person. |
| [R22](../research/0022-document-intelligence.md) | [A19](../adrs/0019-document-intelligence.md) | Failed | At 1400 × 420 Apple Vision read 16 strings but placed only four correctly in raw order. At 308 × 92, header and month checks retained only two baptism dates. | Anchor a manual reading to the exact image. Replace the scan and require re-review. Gate printed OCR, field suggestions and translation separately on host tests. Handwriting recognition comes later. |
| [R31](../research/0031-citations-and-reporting.md) | [A26](../adrs/0026-citations-and-reporting.md) | Deferred | The fictional store report is a worked example. | Navigate both ways between finding and fragment. A second reader must recover the search and unresolved ownership question. |
| [R43](../research/0043-multilingual-access.md) | [A31](../adrs/0031-multilingual-access.md) | Experiment | Node 26.15.1 with ICU 78.3 showed locale differences. Rendering midnight UTC in Chicago moved a historical day back one date. | Browser parity remains open. In B test real regional preferences, RTL text and bidirectional names across browser and server. Preserve original strings. |
| [R44](../research/0044-time-and-localization.md) | [A31](../adrs/0031-multilingual-access.md) | Experiment | Node 26.15.1 with tz data 2026e exercised gaps, folds and skipped days. Calendar days differed from 24 elapsed hours. | Node only. In B check server-issued instants, IANA schedules, offline clock skew and date-only evidence without timezone shifts. |
| [R47](../research/0047-account-access.md) | [A33](../adrs/0033-better-auth.md), [A34](../adrs/0034-account-access.md) | Documented | Account assurance requirements are documented. R51 found a unique email constraint. Shared and absent email remain conditional. | Check enrollment in alpha. Before invitations, test shared or absent email without conflating identities. Exercise enrollment, passkeys, MFA, revocation and independent owner recovery. Rehearse the full installation again in E. |
| [R51](../research/0051-database-performance-and-privacy.md) | [A36](../adrs/0036-database-architecture.md) | Failed | A rebuild cascaded two linked claims to zero despite a clean foreign-key check. A reused PostgreSQL session retained tree A after commit. Reset and transaction-local scope limited exposure in the fixture. | Compare child identities and counts through success and rollback on D1 and SQLite. Test pooled connections before PostgreSQL support. |
| [R63](../research/0063-deployment-and-recovery.md) | [A41](../adrs/0041-deployment-and-recovery.md) | Partial | Mock D1 and R2 recovery detected corrupt media and held pending jobs. | With FTS present, restore an independent encrypted export and rebuild indexes. Take local storage offline during normal Workers use. Withhold stale grants, missing files and unverified backups from cutover. |
| [R71](../research/0071-state-management.md) | [A44](../adrs/0044-state-management.md) | Failed | Undo restored a private note after reset and clear. Write filtering allowed an injected note on restore. A delayed restore replaced 9 with 4. | Reject extra fields and stale restores. In C switch users mid-edit and clear undo history, pending writes and caches. |
| [R72](../research/0072-router-and-workspace-state.md) | [A44](../adrs/0044-state-management.md) | Failed | A note reached the document request before URL cleanup. An invalid page erased a valid filter. A default subscription missed a removal. Disabling scope protection restored stale data. | Check URL creation, per-field validation and initial subscription state. Assert function result and committed effects independently of HTTP status. In C repeat A to B to newly authorized A. |
| [R73](../research/0073-application-services.md) | [A45](../adrs/0045-application-services.md) | Partial | Five caller labels shared a policy fixture. Transaction probes rejected duplicate and stale operations. | In C trace a real correction through each enabled transport with comparable rights and denied receipt access. |
| [R75](../research/0075-first-release.md) | [A46](../adrs/0046-first-release.md) | Partial | A 12-node graph detected double counting and exposed derivatives. The manual investigation and performance targets remain untested. | Run the Reed manual case first. Record both locators, unresolved ownership and whether the same researcher can reverse a mistake and resume. Test handoff to a relative in beta. |

### Beta

Use real, distinct test identities with invented records before inviting
family. Include owner, relative, helper and agent with overlapping rights.
Test both the permitted action and the denied one. During the family trial,
ask the recipient to explain who edited what, what was shared and whether
a pending offline edit will survive device loss.

Verify [transparency rules 1–6 and 8–10](../adrs/0025-genetic-genealogy.md#application-wide-transparency)
by beta. Submit synthetic raw DNA files and GEDCOM genetic tags. Confirm
isolation before OCR, indexing and AI. Verify users can see detection
limits. Reject structured match lists and manual shared-cM fields.
Defer rule 7 until genetic workflows are supported.

| Note | ADR | Evidence | Finding and limit | Next verification |
| --- | --- | --- | --- | --- |
| [R06](../research/0006-identity-resolution.md) | [A03](../adrs/0003-reversible-identity.md) | Failed | Two of five unique exact matches were wrong. Context filtering lost valid candidates. | Use the GEN-2 research cases to reverse a link after intervening edits. Preserve IDs and independent support. |
| [R08](../research/0008-temple-and-family-history.md) | [A05](../adrs/0005-temple-workflows.md) | Documented | Manual temple and relationship review patterns. | Follow a disputed path offline, preserve uncertainty and offer a human handoff without eligibility inference or submission. |
| [R09](../research/0009-relationships-and-kinship.md) | [A06](../adrs/0006-relationships-and-kinship.md) | Partial | The traversal fixture excluded a boarder with explicit roles. Treating ambiguous GEDCOM labels as genetic admitted all three, including the boarder. Explicit-only admitted none. | Exercise pedigree collapse, cycles and hidden connections in both tree and list. Check counts too. |
| [R10](../research/0010-family-collaboration.md) | [A07](../adrs/0007-family-collaboration.md) | Partial | Simulated reconciliation detected changed baselines and revoked grants. | Test author and helper attribution, invitation expiry, portable copy protection, duplicate replay and revoked acceptance across two accounts. |
| [R14](../research/0014-portability-and-preservation.md) | [A10](../adrs/0010-portability-and-preservation.md) | Partial | GEDZIP sample resolved five files including alternatives. A byte change broke the inventory. | In C, rehearse GEDCOM 7 both ways, 5.5.1 import, GEDZIP exchange and undo. In E, reopen a redacted archive independently, compare the loss report and verify expired records stay withheld. |
| [R23](../research/0023-fan-cluster-research.md) | [A20](../adrs/0020-fan-cluster-research.md) | Experiment | The SQLite association path vanished after splitting the assumed identity. | Repeat with a restricted witness and duplicate sources. Keep a shared associate as a lead without asserting kinship. |
| [R24](../research/0024-family-oral-history.md) | [A21](../adrs/0021-family-oral-history.md) | Failed | Filtering captions by start time leaked a boundary-spanning cue. Removing overlaps corrected the fixture. | Withdraw testimony and check every derivative and handoff. Defer capture tests until dedicated recording is in scope. |
| [R25](../research/0025-historical-geography.md) | [A22](../adrs/0022-historical-geography.md) | Experiment | The same point mapped to St. Martin in 1860 and Iberia in 1870. | Preserve historical and modern labels without inventing a move. Keep a usable list when map data is unavailable. |
| [R26](../research/0026-family-storytelling.md) | [A23](../adrs/0023-family-storytelling.md) | Deferred | Narrative examples illustrate context versus individual claims. | Reverse a supporting identity and block stale text. Regenerate only what surviving evidence and permissions support. |
| [R27](../research/0027-family-media.md) | [A24](../adrs/0024-family-media.md) | Deferred | Media custody, versions and disputed identification are proposed scenarios. | Preserve originals, edits, captions, disputed identities and rights through a recipient export. |
| [R28](../research/0028-media-integrations.md) | [A24](../adrs/0024-family-media.md) | Documented | Storage, upload and cloud options rely on published capabilities and estimates. | Lock a phone mid-batch, exhaust quota and reconnect. Verify bytes, progress and cancellation. Measure provider costs separately. |
| [R41](../research/0041-onboarding.md) | [A30](../adrs/0030-onboarding.md) | Deferred | Role-based onboarding is proposed. | Observe a helper complete only the assigned task, dismiss guidance and return independently. |
| [R42](../research/0042-guided-discovery.md) | [A30](../adrs/0030-onboarding.md) | Deferred | Command and contextual help examples are proposed. | Remove revoked targets from suggestions, recent items and counts. An old help link must never execute a substitute action. |
| [R45](../research/0045-family-communications.md) | [A32](../adrs/0032-family-communications.md) | Deferred | Notification audience and channel policies remain design rules. | Change the audience between scheduling and delivery. Suppress restricted previews and retain a permitted in-app path. |
| [R48](../research/0048-authentication-integration.md) | [A34](../adrs/0034-account-access.md) | Deferred | Auth integration and shared limits have proposed scenarios. | Race two recovery attempts across instances. Verify one winner, shared limits and direct-route enforcement without Redis. |
| [R52](../research/0052-offline-sync.md) | [A37](../adrs/0037-offline-sync.md) | Failed | A simulated follower displayed an offline claim with no pending entry and invoked the callback. | Allow one writer. Persist before reporting a save. Block a second writer and test leadership loss. |
| [R53](../research/0053-offline-trials.md) | [A37](../adrs/0037-offline-sync.md) | Failed | Only the leader edit reached the mock endpoint after reopening. With shared storage, A’s draft appeared under B and its ID reached B’s endpoint. Separate user databases prevented both in the fixture. | Restart a real browser, switch accounts, restore the host and reconnect. Recover permitted drafts without replaying stale authority. |
| [R74](../research/0074-service-trials.md) | [A45](../adrs/0045-application-services.md) | Experiment | Guarded writes produced two jobs on three local engines. Omitting the pending-work guard produced three. | In C race real writers, fail dispatch after commit and replay. Verify one effect, no partial audit and no stale delivery. |
| [R76](../research/0076-release-review.md) | [A46](../adrs/0046-first-release.md) | Partial | The 21-node scenario has four reported negative controls. [Host tests](../../packages/server/src/auth/access.cases.ts) cover stored Reed withdrawal and retry. The replay checks Brooks reachability. Costs are estimates. The 48-row matrix defines tests. | Verify disconnected clients and Brooks revocation. Measure usage and recovery before stable release. |

### Stable

Rehearse independent Workers/D1/R2 and Compose/SQLite/local storage
installations. Repeat private-family controls on each clean install.
Record the operator, reviewer, host and evidence for each demonstration.
The project owner reviews A. Sign-off for B–E remains unassigned.
Limit exclusions to disabled
conditional paths and later features. Verify the disabled state itself.
Repeat the [migration tests](replays/README.md#migration-history-control)
before testing interruption and recovery on each deployed host.

Have an independent operator verify first-run privacy and reject an
altered update. Measure the [operating targets](../research/0075-first-release.md#11-set-measurable-operating-targets)
on a declared workload. Verify at most 24 hours of lost confirmed work
and private core access within one day of starting recovery. Record full
media time separately. Measure cost, warm search at 10,000 people and
phone interaction directly. Editor timings cannot establish those targets.

Choose the MCP server library before demonstration D. Compare manual,
scoped MCP and bounded assistance on the same evidence. Keep BYOK off
until key storage is decided and verified. Check enabled and disabled
BYOK, semantic and hybrid retrieval before signing off on D. Require
source-level support, abstention on conflicts, cancellation and zero paid
calls without an allowance. Exercise the full release without optional
providers. A failed required capability needs remediation or an explicit
scope decision.

| Note | ADR | Evidence | Finding and limit | Next verification |
| --- | --- | --- | --- | --- |
| [R12](../research/0012-licensing-and-costs.md) | [A18](../adrs/0018-community-extensions.md), [A46](../adrs/0046-first-release.md) | Deferred | The requested resale restriction and open-source description remain unreconciled. | Resolve terms, attribution, cost recovery and professional use before distributing a build or accepting an outside contribution, whichever comes first. Check each bundled dependency and provider separately. |
| [R18](../research/0018-research-planning.md) | [A15](../adrs/0015-research-planning.md) | Partial | The toy scheduler resumed A, B, A, D, A without dispatching C. | Resume four branches without chat history. Preserve barriers and stop when grants or funding change. |
| [R19](../research/0019-agent-verification.md) | [A16](../adrs/0016-agent-verification.md) | Partial | Fixtures detected supplied dependencies, without discovering actual copying. | Use a copied index and an independent record. Compare unsupported conclusions at equal cost and stop on budget. |
| [R32](../research/0032-citation-tools.md) | [A26](../adrs/0026-citations-and-reporting.md) | Documented | Citation transfer expectations come from tools and manuals. | Edit a reused locator after exchange. Report structured fields lost even if the rendered note looks correct. |
| [R39](../research/0039-ai-interaction.md) | [A29](../adrs/0029-ai-interaction.md) | Documented | Review and trust patterns draw on published studies. | Compare exact draft, destination and authority. Editing the proposal must invalidate approval. Declining AI must preserve work. |
| [R40](../research/0040-contextual-ai.md) | [A29](../adrs/0029-ai-interaction.md) | Deferred | Selection explanation is an interaction proposal. | Change selection, tree or permission while a request waits. Block stale disclosure and support keyboard and touch invocation. |
| [R50](../research/0050-database-trials.md) | [A36](../adrs/0036-database-architecture.md) | Partial | Local migration discovery and request-time retry were separate trials. [R49](../research/0049-database-architecture.md#gen-4-migration-findings) missed changed SQL under an applied name. | Interrupt a deploy-time upgrade, retry safely, check ledger and schema, and reject same-name SQL drift before new writes. Never migrate on an ordinary request. |
| [R54](../research/0054-api-architecture.md) | [A38](../adrs/0038-api-architecture.md) | Partial | One headless Chrome build exposed no tested WebMCP entry point by default. | Compare permitted fields and failures across Start, HTTP and MCP. Keep browser tools optional. |
| [R64](../research/0064-distribution-and-recovery.md) | [A41](../adrs/0041-deployment-and-recovery.md) | Partial | Compose configuration and Oakum versioning ran separately. Configuration did not start the application. | Install and upgrade a pinned release on a clean host. Exercise rollback, separate backup authority and total host loss. |
| [R65](../research/0065-cloudflare-tooling.md) | [A41](../adrs/0041-deployment-and-recovery.md) | Partial | Local cf and Wrangler applied nested migrations. The tested cf query lacked a local equivalent. | Use one migration authority. Confirm deployed ledger, first boot, recovery and fallback without applying twice. |

### Conditional

These checks follow the feature, even if someone wants to enable it early.
Keep working on allowed local paths. For later capabilities such as genetic
imports, check their absence in the first release. For configured options
such as email, verify them before use and preserve a safe unconfigured path.

| Note | ADR | Evidence | Finding and limit | Next verification |
| --- | --- | --- | --- | --- |
| [R03](../research/0003-familysearch.md) | [A02](../adrs/0002-provider-data.md) | Blocked | FamilySearch eligibility, intended distribution, MCP and AI permissions remain unresolved. | Obtain an answer for the actual deployment and each use. Keep sync off and provider data out of AI pending authorization. |
| [R05](../research/0005-subscription-backed-research.md) | [A42](../adrs/0042-ai-execution.md) | Partial | A scripted MCP replay ran. The historical sign-in observation lacks a captured command and result. No live inference or plan cutoff was tested. | For GEN-1 test a signed-in Codex CLI with the desktop closed, revocation and enforceable plan cutoff without paid fallback. Review other clients separately. |
| [R21](../research/0021-community-extensions.md) | [A18](../adrs/0018-community-extensions.md) | Partial | The mock mapper preserved 01 and flagged unmapped fields and destination changes. | Run core without extensions. For conditional data-only catalogs and playbooks, deny changed scopes, revoke credentials and remove each extension without losing permitted evidence. Connectors come later. |
| [R29](../research/0029-genetic-genealogy.md) | [A25](../adrs/0025-genetic-genealogy.md) | Deferred | Synthetic genetic reports illustrate interpretation only. | Apply the [beta screening checks](#beta). Keep structured intake disabled through stable. Before future enablement test consent, withdrawal, incidental uploads and disclosure with synthetic data. |
| [R30](../research/0030-dna-providers.md) | [A25](../adrs/0025-genetic-genealogy.md) | Documented | Provider comparisons did not exercise signed-in export or integration. | Recheck permission, format, retention and onward disclosure for each provider before supporting it. |
| [R33](../research/0033-citation-template-licensing.md) | [A26](../adrs/0026-citations-and-reporting.md) | Documented | Template terms and processors were surveyed. | Record rights for each style before bundling. Compare original-language output with a reviewed sample. |
| [R37](../research/0037-browser-assistance.md) | [A38](../adrs/0038-api-architecture.md) | Documented | Browser tools and application MCP have different authority models. | Use feature detection. Test the no-tool path and deny an unapproved write from an open page. |
| [R46](../research/0046-communication-delivery.md) | [A32](../adrs/0032-family-communications.md) | Documented | Email transport, plan limits and translation options were researched. | Use a mail sink before enabling delivery. Test invite and reset expiry, retries, translation review, bounce handling and cost limits. |
| [R66](../research/0066-ai-execution.md) | [A42](../adrs/0042-ai-execution.md) | Blocked | Distributed ChatGPT plan eligibility remains unresolved. Scripted adapters accepted a fabricated source ID. Simulated 429 and 503 each caused three attempts by default. Production console output included a provider marker until debug was false. | Verify evidence lookup and one retry owner. Test log redaction, account eligibility, hostile document instructions and accuracy on held-out cases separately. |
| [R68](../research/0068-personal-agent-trials.md) | [A42](../adrs/0042-ai-execution.md) | Partial | A scripted Harness without a live provider denied a relative only with access configured. | Keep disabled until a VM passes pairing, cancellation, reconnect, NAS denial, updates and spending tests with the desktop off. Test concurrent jobs and loss of quota. |

## Public access

Public registration and public sharing remain separate, deferred choices.
Before either, review applicable ASVS controls through Level 3, obtain
independent security assessment and exercise abuse handling, incident
response, moderation, resource caps and privacy obligations. Test anonymous
access, revoked public links and the privacy of existing family trees.
An internet-facing invitation endpoint needs protection from its first use.
See [exposure phases](../adrs/0011-phased-security.md) and
[release limits](../adrs/0046-first-release.md#three-release-milestones).

## Threats to verify

These are planned tests under [A11](../adrs/0011-phased-security.md).
All rows lack deployment evidence. The IDs refer to the
[ASVS 5.0.0 requirements](https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0_release/5.0/docs_en/OWASP_Application_Security_Verification_Standard_5.0.0_en.csv).
They identify controls to review, not coverage of an entire level.

| Threat | Test and expected result | ASVS 5.0.0 or project control |
| --- | --- | --- |
| Stolen session or lost factor | Revoke the factor and end the session. Attempt another write with each old credential. Require a fresh valid sign-in. | 6.5.6, 7.4.1 |
| Revoked helper or wrong tree | Repeat an allowed read after revocation and across trees. Deny records, snippets, counts and offline replay while an independent grant still works. | 8.1.1, 8.2.2, 8.4.1 where tenant boundaries apply |
| Malicious upload or tool result | Embed an instruction to publish or spend. Process the allowed content without changing grants, issuing an extra request or exposing protected data. | A18, A19, A42 |
| Restored copy of erased material | Restore in isolation. Reconcile erasures and grants before serving reads, indexing or dispatching work. Verify an unrelated permitted record survives. | A09, A41 |
| Compromised update or unsafe defaults | On each clean host deny public enrollment, reject a changed artifact and retain a recoverable prior version. | A11, A41 |

For each host and applicable requirement, record build, configuration,
actor, resource, expected allow and deny results, observed result, evidence
and unresolved gap or justified exclusion. Repeat on changes to exposure.
Full applicability review and independent assessment remain due before
public access.

### Data flows to trace

Start with the [privacy checks](../research/0011-authorization-and-privacy.md#phased-verification-target).
These are planned boundaries. Complete the inventory per deployment with
actual processors, retention periods, deletion evidence and exceptions.

| Purpose and people | Minimum data and destination | Correction, revocation and retention test |
| --- | --- | --- |
| Review a relative’s contribution | Selected revision and attribution to the authorized reviewer | Withdraw the grant and check the inbox, previews and queued notifications. Retain independent evidence under its own rights. |
| Resume an offline edit | Eligible draft and base revision on the contributor’s device and in the authorized sync request | Expire access during disconnect. Block replay until reauthorized and reconcile changed revisions before applying. |
| Request assistance | Approved fragments for the named processor, excluding restricted people and sources | Withdraw permission before dispatch. Verify no call and document any provider retention limits for earlier requests. |
| Recover a family collection | Encrypted authorized records, media and manifest to the backup destination | Restore privately, apply erasure and access changes, and check expiry of older copies before resuming service. |

### Product defaults and fallbacks

Use [A48](../adrs/0048-product-defaults.md) as the test inventory. These are planned checks.
Record actual results per host. Retain failures and describe any disabled
conditional capability in the release notes.

| Stage | Exercise | Required observation |
| --- | --- | --- |
| Scaffold | Exercise server configuration without Varlock. | Reject invalid settings and keep secrets out of client output. |
| A, before protected use | Enroll a verified passkey, exercise MFA, then lose all everyday devices. Try each enabled fallback and switch users on a shared tablet. | Recover with independent material without bypassing assurance. No previous drafts or notifications appear. |
| Before invitations | Expire a seven-day invitation and a 30-day grant separately. Dispute a death during grouped approval. Review jurisdiction-specific duties and who may resolve disputes. | Block stale approval, AI and delivery. Preserve independent work. No publication from age alone. |
| B | Inspect a citation, reuse it, then submit a copied index as corroboration. | Show full and shortened references, flag shared origin and reject self-verification. |
| Before beta and again in C | Insert hidden rows, restore D1 with search rebuilt, exceed the trial offline window, retry after receipt expiry and change storage providers. | Ranking stays independent of hidden rows. Protect drafts, reconcile before retry and retain media references through rollback. |
| D | Trial the MCP SDK and owner keys. Race two funded jobs. Disable MCP, BYOK and hybrid retrieval individually. | Verify enabled paths too. Prevent overspend, preserve checkpoints and support manual research. Reject unsupported generated claims when generation is enabled. |
| E | Exercise GEDZIP and each initial profile, then disable optional features. Disconnect home storage and miss a backup. | Check loss reports, integrity, cost previews, independent alerts and continued access to permitted metadata. |
| Before each conditional feature | Remove its prerequisite from [item 40](../adrs/0048-product-defaults.md#release-placement). | Keep the feature off. With prerequisites present, test privacy, recovery and authorization before activation. |

For item 42 repeat each outage in [the fallback table](../adrs/0048-product-defaults.md#graceful-degradation).
Verify the next safe action is accessible without using the failed service.

## Updating a result

Keep the test result beside its source note and update this index when the
evidence changes. Record the date, build or source version, host, role,
synthetic inputs, expected and observed result, negative control and a
reproducible command or steps. Retain the failing case after a mitigation.
For a provider decision record the deployment and use covered, review date
and any exclusions. Keep credentials, personal records and private approval
correspondence out of the repository. Revisit affected claims when a
dependency, permission, data flow or hosting boundary changes.

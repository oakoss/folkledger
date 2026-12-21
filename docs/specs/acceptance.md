# Acceptance tests by requirement

19 December 2026 · Proposed tests for the 48 accepted decisions.
This map defines coverage. The [Reed rehearsal](../verification/reed.md)
records the cases exercised locally. A research experiment can inform an
assertion without passing it against the application.

## Assign a case

Start with the [specification inventory](README.md#inventory).
Use the matching S number and scenario alongside the clause ID below.
For example, [S03.2](genealogy.md#s03) and
[A.3](reed.md#walkthrough-and-acceptance) exercise stale split review.
Scenario IDs supplement the requirement groups. They do not replace them.

Each row defines a family of tests. Expand each named group into one case
per numbered requirement, safeguard, bullet or table row. Include binding
prose in the decision and consequences. Use the adopted sections linked
inside each ADR for R groups. Examples, rejected options and open questions
remain outside the requirements. An accepted comparison needs comparison
evidence, without committing to either candidate.

Use `ADR/source/heading/item` with the printed item number, or the one-based
data row, bullet or prose paragraph within its heading. Use the heading
anchor and retain the source revision. Split independent assertions with
a descriptive suffix. Map moved cases when a section changes.

- `A03/A03/safeguards/1` resolves an old ID before a split. After the split
  an ambiguous ID must prompt for review. Fail on a silent redirect.
- `A31/R43/time-details/1` exercises the first TimeDetails paragraph.
  Open the same timestamp by keyboard and touch. Fail if the preview
  requires a mouse or a copy button appears only on hover.
- `A46/A46/final-safeguards/20.authorization` repeats the same operation
  with the grant withdrawn. Require denial and no committed side effects.

The last column supplies a shared scenario and a failure to look for.
Use the specific clause as the expected behavior for each case. Extend
the fixture when the clause needs another role, host or state. For example,
the third A03 safeguard requires two editors and a stale reviewed revision.
A successful split alone cannot pass the concurrency check.

## Coverage

Use the [demonstration matrix](../research/0076-release-review.md#7-verify-decisions-by-milestone)
for A01–48 and the [product defaults and fallback checks](../verification/README.md#product-defaults-and-fallbacks).
Apply the earliest relevant
[exposure boundary](../verification/README.md#priority-and-release-boundaries).
A deferred feature still needs a check that it stays disabled.

| Decision | Requirement groups in addition to binding prose | Scenario and observable outcome |
| --- | --- | --- |
| [A01 research and review](../adrs/0001-research-and-review.md#decision) | Decision prose | Give a private agent a disputed claim. Require separate local and publication approvals and inspect each evidence dimension. |
| [A02 provider data](../adrs/0002-provider-data.md#decision) | Rights prose + five comparison rows | Vary base, remote and local revisions. Deny every unlicensed sink even after approval. |
| [A03 reversible identity](../adrs/0003-reversible-identity.md#decision) | 17 + five safeguards | Split namesakes after subsequent edits. Compare both histories, independent support and quarantined annotations. |
| [A04 historical context](../adrs/0004-historical-context.md#decision) | 14 | Round-trip a dual date, uncertain place and alias. Reject invented precision. |
| [A05 temple workflows](../adrs/0005-temple-workflows.md#decision) | 16 | Compare authorized and restricted temple views. Check disputed links and absence of inferred eligibility or submissions. |
| [A06 relationships and kinship](../adrs/0006-relationships-and-kinship.md#decision) | 15 | Traverse competing parent roles and a cycle. Suppress paths through a hidden person. |
| [A07 family collaboration](../adrs/0007-family-collaboration.md#decision) | 24 | Review a branch transfer between installations. Test automatic reconciliation later. Check authorship, assisted work, revocation and duplicate deliveries. |
| [A08 authorization and privacy](../adrs/0008-authorization-and-privacy.md#decision) | 27 | Vary role and purpose on the same interview. Inspect responses, caches, exports and counts for leakage. |
| [A09 recovery and succession](../adrs/0009-recovery-and-succession.md#decision) | 30 + eight safeguards | Delete, restore, rotate access and simulate succession. Check original deadlines and denied grants. |
| [A10 portability and preservation](../adrs/0010-portability-and-preservation.md#decision) | 25 | Round-trip supported fields and an unknown tag. Inspect loss report, undo and independent archive readability. |
| [A11 phased security](../adrs/0011-phased-security.md#decision) | Five phases + consequences | Attempt each exposure transition with one unmet prerequisite. Block that transition while retaining earlier protections. |
| [A12 operational diagnostics](../adrs/0012-operational-diagnostics.md#decision) | 14 + five safeguards | Seed a unique family string in a failed request. Check every diagnostic destination and recovery message. |
| [A13 durable execution](../adrs/0013-durable-execution.md#decision) | 21 + four phases | Crash on each side of commit and lease expiry. Check retries, cancellation and deduplicated effects. |
| [A14 search and retrieval](../adrs/0014-search-and-retrieval.md#decision) | 12 + nine safeguards + four scenario bullets | Compare permitted results with and without a hidden hit, embeddings or an index. Preserve manual lookup. |
| [A15 research planning](../adrs/0015-research-planning.md#decision) | 14 + nine safeguards | Resume four investigations with a changed budget and no chat. Preserve gaps and stop at limits. |
| [A16 agent verification](../adrs/0016-agent-verification.md#decision) | 12 + nine safeguards | Simulate two reviewers using copies of one source without requiring a deployed agent fleet. Detect shared origin and reject unsupported consensus. |
| [A17 archival discovery](../adrs/0017-archival-discovery.md#decision) | 15 + eight safeguards + clarifications | Compare an index, unopened image and blocked collection. Distinguish coverage, inspection and permitted acquisition. |
| [A18 community extensions](../adrs/0018-community-extensions.md#decision) | 10 + ten safeguards + five clarifications | Install, restrict and remove a connector. Check excess permissions, data retention and operation without plugins. |
| [A19 document intelligence](../adrs/0019-document-intelligence.md#decision) | 14 + ten safeguards | Replace a scan after transcription. Verify locator invalidation, original wording and translation provenance. |
| [A20 fan cluster research](../adrs/0020-fan-cluster-research.md#decision) | 14 + ten safeguards | Remove one witness link. Reassess dependent inferences without inventing kinship. |
| [A21 family oral history](../adrs/0021-family-oral-history.md#decision) | 15 + ten safeguards | Test restricted testimony in beta. Verify dedicated recording stays unavailable until its later release. Withdraw interview consent. Review excerpt, translation, transcript and regenerated handoff as each recipient. |
| [A22 historical geography](../adrs/0022-historical-geography.md#decision) | 15 + ten safeguards | Compare historical boundaries with a modern map. Preserve uncertainty and separate presence from arrival. |
| [A23 family storytelling](../adrs/0023-family-storytelling.md#decision) | 15 + ten safeguards | Withdraw support for one sentence. Rebuild the story and verify remaining citations and audience. |
| [A24 family media](../adrs/0024-family-media.md#decision) | [R27](../research/0027-family-media.md) 15 + [R28](../research/0028-media-integrations.md) ten + five integrations, cost, five mobile rules, six transfer rules, activity center and deployment | Interrupt a large batch, lock the device and change quota. Resume without duplication and compare original bytes and derivatives. |
| [A25 genetic genealogy](../adrs/0025-genetic-genealogy.md#decision) | [R29](../research/0029-genetic-genealogy.md) 15 + ten safeguards + [R30](../research/0030-dna-providers.md) five + eight boundaries + ten transparency rules | By beta check transparency rules 1–6 and 8–10, isolate raw files and tagged GEDCOM, and reject typed shared cM. Test rule 7 with genetics later. Before enablement use synthetic relatives, revoke one consent and inspect both views and deletion receipts. |
| [A26 citations and reporting](../adrs/0026-citations-and-reporting.md#decision) | [R31](../research/0031-citations-and-reporting.md) 15 + [R32](../research/0032-citation-tools.md) six + [R33](../research/0033-citation-template-licensing.md) five + eight clarifications | Reuse one source with two locators. Compare notes, bibliography, rights and export losses after correcting one. |
| [A27 genealogy ux](../adrs/0027-genealogy-ux.md#decision) | [R34](../research/0034-genealogy-ux.md) 15 + [R35](../research/0035-ux-discoverability.md) ten and five criteria + seven and eight + ten vocabulary terms, foundation and provisional targets | Run the same disputed-link task by keyboard, list and tree. Check the ten terms, Hotkeys conflicts, reduced motion, focus and detours. Measure each provisional target. |
| [A28 design system](../adrs/0028-design-system.md#decision) | [R36](../research/0036-design-system.md) 15 + [R38](../research/0038-design-review.md) eight + eight clarifications + [four reference scenes](../research/0036-design-system.md#reference-scenes-for-review) + [workspace direction](../adrs/0028-design-system.md#everyday-workspace) + [Folkledger identity](../adrs/0028-design-system.md#folkledger-identity) | Compare narrow, dark, magnified and printed views. Check reduced motion and equivalent meaning without color. Verify the simplified oak in a browser tab and the full mark on a printed report. |
| [A29 ai interaction](../adrs/0029-ai-interaction.md#decision) | [R39](../research/0039-ai-interaction.md) 15 + [R40](../research/0040-contextual-ai.md) ten and six | Select private text, preview disclosure, then change the destination. Confirm no early send or stale approval. |
| [A30 onboarding](../adrs/0030-onboarding.md#decision) | [R41](../research/0041-onboarding.md) 15 + [R42](../research/0042-guided-discovery.md) eight and six | Start at a deep link, try a fictional example and repeat unaided. Verify revoked commands disappear. |
| [A31 multilingual access](../adrs/0031-multilingual-access.md#decision) | [R43](../research/0043-multilingual-access.md) 15 and TimeDetails + [R44](../research/0044-time-and-localization.md) ten and six | Change language, zone and direction across a clock transition. Verify the instant and recorded date remain distinct. |
| [A32 family communications](../adrs/0032-family-communications.md#decision) | [R45](../research/0045-family-communications.md) 15 and translation + [R46](../research/0046-communication-delivery.md) twelve and six | Translate a draft, withdraw access before dispatch and retry. Check inbox, email, preferences and untranslated original. |
| [A33 better auth](../adrs/0033-better-auth.md#decision) | Decision prose | Enroll and recover an account. Confirm authentication alone conveys no research grant. |
| [A34 account access](../adrs/0034-account-access.md#decision) | [R47](../research/0047-account-access.md) 15 + [R48](../research/0048-authentication-integration.md) eight and six + storage policy | Revoke a session on another instance. Compare limits with Redis absent and unavailable. |
| [A35 drizzle](../adrs/0035-drizzle.md#decision) | Decision prose and pins | Recreate both pins, inspect generated SQL and reject mismatched relations before migration. |
| [A36 database architecture](../adrs/0036-database-architecture.md#decision) | [R49](../research/0049-database-architecture.md) 15 + [R50](../research/0050-database-trials.md) eight + [R51](../research/0051-database-performance-and-privacy.md) ten and three | Race two writes, interrupt a deploy-time migration, retry, reject same-name drift and restore. Compare constraints and protected query results per supported database. |
| [A37 offline sync](../adrs/0037-offline-sync.md#decision) | [R52](../research/0052-offline-sync.md) 15 + ten refinements + [R53](../research/0053-offline-trials.md) five + telemetry | Replay a stale write across two tabs after a user switch. Check draft isolation, retry owner and diagnostic opt-out. |
| [A38 api architecture](../adrs/0038-api-architecture.md#decision) | [R54](../research/0054-api-architecture.md) 15 + twelve refinements + [R55](../research/0055-api-contracts.md) four | Send malformed and permitted requests through each enabled entry point. Compare projections, denials and side effects. |
| [A39 developer workflow](../adrs/0039-developer-workflow.md#decision) | [R56](../research/0056-developer-workflow.md) twelve + [R57](../research/0057-workspace-boundaries.md) seven and four + [R58](../research/0058-finance-tracker.md) eight + five and four | Build from a clean checkout. Introduce a forbidden import and inspect public preload output for private data. |
| [A40 testing and preferences](../adrs/0040-testing-and-preferences.md#decision) | [R60](../research/0060-testing-architecture.md) 15 + [R62](../research/0062-testing-trials.md) six + eight + [typed Paraglide and preferences](../adrs/0040-testing-and-preferences.md#translation-and-account-settings) | Break a typed message, then change each regional setting independently and compare SSR and browser output. |
| [A41 deployment and recovery](../adrs/0041-deployment-and-recovery.md#decision) | [R63](../research/0063-deployment-and-recovery.md) 15 + [R64](../research/0064-distribution-and-recovery.md) seven + [R65](../research/0065-cloudflare-tooling.md) four + recovery targets | Restore to clean hosts after a failed upgrade. Time database and media recovery separately and verify access. |
| [A42 ai execution](../adrs/0042-ai-execution.md#decision) | [R66](../research/0066-ai-execution.md) twelve + [R68](../research/0068-personal-agent-trials.md) twelve + eight and six | Verify BYOK stays off pending key storage and the agent stays off pending host validation. Run without AI, then cancel an authorized job during disconnect. Check hostile inputs, duplicate retries, budget, partial work, held-out accuracy and credential boundaries. |
| [A43 validation and hydration](../adrs/0043-validation-and-hydration.md#decision) | [R69](../research/0069-validator-integrations.md) ten + eight import rules + six safeguards and [six form decisions](../adrs/0043-validation-and-hydration.md#form-readiness) | Try malformed input and a server import through a workspace package. Inspect client output. Delay scripts and draft recovery. Verify blocked edits or exact preservation through submission. |
| [A44 state management](../adrs/0044-state-management.md#decision) | [R71](../research/0071-state-management.md) 15 and four + 20–27 + 28 + 29–34 | Switch accounts during navigation. Reject stale replies, unsafe URL values and undo across permission changes. |
| [A45 application services](../adrs/0045-application-services.md#decision) | [R73](../research/0073-application-services.md) 15 + [R74](../research/0074-service-trials.md) seven + 23–30 + classification | Invoke each service class from two transports. Fail a write and a later dispatch. Check rollback and single retry. |
| [A46 first release](../adrs/0046-first-release.md#decision) | [R75](../research/0075-first-release.md) twelve + [R76](../research/0076-release-review.md) seven + 20–25 + three milestones | Rehearse the investigation and remove one prerequisite per milestone. Keep the next audience blocked. |
| [A47 product experience](../adrs/0047-product-experience.md#decision) | Eight principles + [eight refinements](../adrs/0047-product-experience.md#eight-refinements) + [six safeguards](../adrs/0047-product-experience.md#six-safeguards) + milestone checks | Cite the cousins’ address, dispute parentage and revoke a photo share. Verify wording, handoff and independent export. |
| [A48 product defaults](../adrs/0048-product-defaults.md#decision) | 1–20 defaults, 21–28 technical trials, 29–38 safeguards, 39–41 release placement and 42 graceful degradation | Test [each release path](../verification/README.md#product-defaults-and-fallbacks) on both hosts. Disable each dependency in turn and verify the permitted fallback, access and cost. |

## Record a result

Attach the case ID and source revision to the eventual automated test or
manual procedure. Record the build, fixture, actor, host, expected and
observed behavior, negative control, evidence location and outcome.
Distinguish passed, failed, blocked, unrun and justified exclusions.
Confirm a broken guard fails the test. Require independent evidence for
external permission and human usability where applicable.

Before claiming coverage, expand the relevant groups for that milestone,
compare them with the recorded IDs in both directions and account for
each gap. The table maps scope to scenarios. It cannot certify that every
clause has an executable assertion or that a milestone passed.

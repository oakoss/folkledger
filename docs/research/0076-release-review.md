# Private release scope and acceptance review

- Added to Git: 2026-12-18
- Status: [Accepted in ADR 0046](../adrs/0046-first-release.md)
- Related: [First release scope](0075-first-release.md), [service trials](0074-service-trials.md) and [Nashville report](0031-citations-and-reporting.md#four-families-worked-report)
- Scope: Seven refinements to the twelve release requirements and verification of the preceding 45 architecture decisions.

**Success means another authorized relative can open the cited image,
understand why store ownership remains unresolved, correct a wrong link
and resume the investigation without the original researcher's chat.**
A manual demonstration proves only the research path. A family deployment
also needs access controls, reversible mistakes, recovery and cost checks.

## 1. Model changes around the decisions people make

An aggregate is the group of records that must stay consistent when an
operation succeeds. Keep boundaries small enough for two researchers to
edit unrelated claims concurrently. The following is a conceptual model.

| Owner | Records and values | Rule at commit |
| --- | --- | --- |
| Project | Branch, question, plan revision, search attempt, coverage and handoff | Keep inspected, inaccessible, excluded and unsearched distinct. A branch may remain unresolved. |
| Source | Acquisition, version, artifact, fragment and locator | Pin a locator to a version. A replacement scan cannot silently move an existing citation. Multiple acquisitions can describe one underlying entry. |
| Reading | Transcription revisions, recorded mention, language and translation | Preserve the recorded wording. A correction supersedes a reading, never the source. |
| Identity | Candidate person, mention link, distinct-person constraint and decision | Preserve local identifiers. A human reviews the exact link and conflicts before combining or separating identities. |
| Relationship | Participants, roles, time interval, supporting assertions | Allow concurrent roles, including adoptive relationships. Keep independent paths separate. |
| Argument | Question, cited observations, support or conflict, rationale and conclusion revision | Track each support path and its origin. A conclusion may retain support while requiring fresh review. |
| Release | Audience, report edition, fixed claim revisions and disclosure decision | Acceptance, sharing an edition and publishing to a provider require separate authority. |
| Access and execution | Grant revision, actor, represented account, job claim, approval, operation receipt | Recheck current scope, actor, purpose and revision. No stale worker or approval may commit. |

Use typed values for historical date expressions, place references,
name forms, source locators, evidence roles and scoped identifiers.
A reading may serve many arguments, and one argument may use several
readings. Link them through versioned evidence uses. Model derivation
separately from support so copied assertions cannot multiply evidence.

The outer command commits the decision, its dependencies, audit, receipt
and pending work together. When an upstream revision changes, detect
stale dependencies at read and approval time before any asynchronous
refresh. Traverse affected uses in bounded batches with cycle detection.
Keep the source history readable within current rights.

## 2. Rehearse a correction and a revocation

These 21 identifiers describe a fictional test case. Each row names the
inputs behind a conclusion or derivative. A deliberately mistaken
identity decision tests recovery.

| Branch | Records and inputs | Expected handling |
| --- | --- | --- |
| Reed | D directory page 118, I index from D, O clerk reading from D | The page says M. Reed. I expands the initial to Mary. Cite both with one source origin. |
| Reid | H namesake household, L mistaken identity from I and H | Reverse L. Preserve H and both distinct people. Do not move later edits automatically. |
| Reed and Reid | J employment from O and L, K proposed household relationship from L and H, S story from J | Flag J, K and S. O still records M. Reed as a clerk. Remove unsupported attribution from the next edition. |
| Independent support | P separate register, U independently identified residence from P, T narrative using J and U | Reopen T. Keep U and its citation. A revised sentence may describe residence without claiming where the person worked. |
| Later edits | X ambiguous annotation relying on L, Y unrelated edit with an established subject | Quarantine X privately for reassignment. Keep Y on its subject. |
| García | G Spanish source, V translation from G, C competing arrival testimony | Leave all three intact. Report documented presence in 1902 separately from arrival. |
| Brooks | F restricted interview, N excerpt from F, A adoption assertion from N, W relationship path from A, Q independently permitted note | Revoke access to F for the contributor. Withhold F, N, A and W from that viewer. Q survives. |

**Correction.** Review the change as the owner. Withdraw L, then surface
J, K, S, T and X with reasons. Keep citations to D, I and P resolvable.
Prevent reuse of the old S or T as current text. Preserve the historical
edition under its original restrictions. Warn about distributed copies.

**Revocation.** Use a separate synthetic grant that first lets the
contributor read F. Revoke while the contributor is offline and a search
is pending. On reconnect reject the queued disclosure, retire stale
views and exclude derived snippets, counts, paths and export metadata.
A different authorized viewer keeps access under their own grant.
Revocation changes visibility. Erasure follows its own retention rules.

**Disposable check.** The 21-node fixture at `d910e43` covered both branches.
[Host tests](../../packages/server/src/auth/access.cases.ts) now cover Reed
withdrawal. The [remaining replay](../verification/replays/README.md#four-runnable-checks)
covers Brooks reachability. The original check reported one root for D
and I, the affected set J, K, L, S, T, X, surviving support U for T,
and Q alone from the restricted branch. Four deliberately incorrect
variants failed. Counting copies added I, one-hop traversal missed S
and T, removing every support lost U, and blocking F alone exposed
N, A and W. The check exercised dependency reasoning only. It did not
test authentication, disconnected devices, actual exports or storage.

## 3. Bound the first release by capability

Required items gate the [first stable release](../adrs/0046-first-release.md#three-release-milestones).
Earlier safeguards still apply. Test included options both enabled and
disabled. Conditional paths stay unavailable until their own checks pass.
Later items fall outside this release. Apply [A48](../adrs/0048-product-defaults.md) across all rows. Operators
can turn off scoped MCP tools, but every stable build must include them.

| Capability | Required | Included option | Conditional or later |
| --- | --- | --- | --- |
| Access | Private installation, account menu and regional preferences, invitations, passkeys, MFA, session revocation, independent recovery | Account email where configured | Password plus TOTP, shared mailboxes and email-free accounts conditional on account and recovery tests. External identity providers and public signup later |
| People | Living-status controls, profiles, tree and list, relationships, households, conflicting historical values, reversible identity decisions, manual associations as leads | Private kinship review and manual FamilySearch handoff | Sync conditional on provider approval. Cluster and network views later |
| Evidence | Question, plan, coverage log, source version, manual transcription, citations, verification history, research health indicators, conflict review, cited finding | Short editable narrative, dated places and basic map where available | Printed OCR, field suggestions and translation conditional on processing checks. Handwriting recognition, advanced GIS and books later |
| Collaboration | Named author and helper, scoped contribution, comments, in-app notices, review inbox, recipient preview and revocation | Reviewed branch transfer | Web Push conditional on device privacy. Automatic cross-host reconciliation later |
| Media and offline | Private mixed album, resumable upload, limited offline drafts, one writer and conflict review | Minimal, Standard and Preservation processing profiles. Selected offline research pack after device checks | Short voice notes conditional on consent and device checks. Research and Custom profiles, full offline replicas and broad connector catalog later |
| Discovery | Exact, spelling variants, structured filters, full text and coverage disclosure, manual catalog research | Semantic and hybrid search with approved inputs | Data-only catalogs and playbooks conditional on rights and scope checks. Connectors later |
| Assistance | Manual continuation, history, individual approvals and grouped approvals | Scoped MCP. BYOK assistance after the key storage decision and verification. | Generated answers conditional on evidence, privacy and spending checks. Personal agent ships disabled until the host trial passes. GEN-1 covers Codex CLI only. Check eligibility per provider. Multi-agent fleets later. |
| Exchange | Tested GEDCOM 7 import and export, 5.5.1 import, recipient export, loss report, portable archive and restore | GEDZIP import and export, additional print layouts for relationship and research reports | 5.5.1 export after round trips. Further dialects later. |
| Getting started | English-first responsive PWA, multilingual records, blank workspace, reviewed import, isolated fictional tree and authorized invitation landing | Tips and guided discovery | — |
| Sensitive research | Living-person safeguards, restricted testimony and reduced genetic screening from beta | Documentary hypotheses only | All structured genetic intake, genetic disclosure rule 7 and dedicated recording tools later |
| Privacy and recovery | Transparency rules 1–6 and 8–10 by beta, encryption and key custody, erasure, owner recovery and portable archive | — | Client-side encryption and succession workflows later |
| Operations | Workers and Compose releases, upgrades, backup, recovery, private diagnostics and resource limits | Configured mail and external storage | Direct Amazon S3 conditional on provider tests. PostgreSQL deployment after parity. Marketplace and public operation later. |

The [printed OCR trial](0022-document-intelligence.md#local-experiment)
used Apple Vision locally. Neither target host was tested. Verify each
processor on its intended host, including
source rights, consent and review of suggestions, before enabling it.
This concerns evidence processing. Interface localization remains separate.
Apply [A25 screening and intake limits](../adrs/0025-genetic-genealogy.md#decision)
even when a match figure is entered by hand.

The cited printable finding in demonstration A is required. Additional print
layouts are optional. For an unverified optional processor, preserve the
manual path. If an accepted launch capability such as hybrid retrieval
cannot pass, explicitly revisit scope before calling the release complete.

## 4. Organize navigation around tasks

Use five primary destinations. Keep the current tree and workspace
visible. Account, activity and help stay reachable globally. Each row
describes a route or a view, not a requirement for a separate screen.

| Destination | Views and actions | Navigation test |
| --- | --- | --- |
| Home | Continue a question, recent work, unresolved reviews, start or import | Resume at the last permitted step after sign-in. |
| Tree | Pedigree, equivalent list, person, relationships, timeline, candidate comparison | Open a disputed link, inspect the evidence, return to the same branch and focus. |
| Research | Questions, branch plan, search log, evidence comparison, argument editor, review and reports | Open the cited region directly from a claim. Return without losing the draft. |
| Sources | Catalog or source list, image and transcription, media, upload status, citations and access rules | Leave a large upload running while continuing research. Resume after interruption. |
| Family | Members, contributions, invitations, assistance, discussion and recipient preview | Review exactly what a relative can see before sharing. |
| Global | Search, command palette, contextual explanation, inbox, activity, account menu and regional settings | Commands and links respect current access. Keyboard, screen reader and touch reach the same actions. |
| Setup and administration | Owner enrollment, recovery, storage, integrations, spending, backups and restore | Reach recovery without mail or an AI provider. Protect administration separately. |

Keep safe layout, page and applied filters in Router. Keep sensitive
queries and draft text private. On narrow screens show the source or
editor full width with a stable return action. Avoid nested modal chains.
Test the three shortest paths from a claim to its source, an invitation to
review, and a failed transfer to resume. Each target should take one
deliberate action from its entry point once authenticated and authorized.

## 5. Estimate Cloudflare capacity and cost

Illustrative USD estimates for a full month, reviewed 18 December 2026.
These are scenarios, not measured workloads or a quote for the owner's
account. Assume Workers Standard, one D1 database, R2 Standard, a full
month of stable storage and otherwise unused account allowances.

| Monthly input | Small | Medium | Large |
| --- | ---: | ---: | ---: |
| Active relatives, illustrative | 5 | 25 | 100 |
| Dynamic Worker requests | 60,000 | 600,000 | 6 million |
| Mean CPU ms per request | 8 | 10 | 12 |
| CPU ms total | 480,000 | 6 million | 72 million |
| D1 rows read / written | 30M / 30K | 300M / 300K | 3B / 3M |
| D1 GB including indexes | 0.25 | 1 | 6 |
| R2 GB-month including derivatives and any backup objects there | 8 | 100 | 1,000 |
| R2 class A / B operations | 2K / 20K | 20K / 200K | 200K / 2M |

[Workers Standard](https://developers.cloudflare.com/workers/platform/pricing/)
includes 10M requests and 30M CPU ms in the $5 account minimum.
Additional millions cost $0.30 and $0.02 respectively.
[D1](https://developers.cloudflare.com/d1/platform/pricing/) includes
25B reads, 50M writes and 5 GB. Additional storage costs $0.75 per GB-month.
All three examples stay within included requests and row operations.
The large example adds $0.84 CPU and $0.75 D1 storage.

[R2 Standard](https://developers.cloudflare.com/r2/pricing/) includes
10 GB-month, 1M class A and 10M class B operations. Round usage up to
billing units. All sample operations fit. The announced pay-as-you-go
change from $0.015 to $0.0185 per GB-month applies to new or restarted
subscriptions from 1 January 2027 and older subscriptions from 15 March
2027. Contract timing differs. Recheck at deployment.

| Monthly estimate | Small | Medium | Large |
| --- | ---: | ---: | ---: |
| Extra on an existing Paid plan at $0.015 | $0 | $1.35 | $16.44 |
| Including the $5 minimum at $0.015 | $5 | $6.35 | $21.44 |
| Extra on an existing Paid plan at $0.0185 | $0 | $1.67 | $19.91 |
| Including the $5 minimum at $0.0185 | $5 | $6.67 | $24.91 |

For example, large uses 990 billable GB-month × $0.0185 plus $1.59
for CPU and D1, or $19.905 before rounding. A further 100 GB beyond
the allowance adds $1.85 at the new rate. Doubling large storage for a
second full copy there adds $18.50 and still leaves a shared account
failure risk. Keep an independent recovery copy.

- [Workers Free](https://developers.cloudflare.com/workers/platform/limits/)
  allows 100,000 daily requests and 10 ms CPU per invocation.
  [D1 Free](https://developers.cloudflare.com/d1/platform/pricing/) allows
  5M reads and 100K writes per day. The small case averages 1M reads a
  day over 30 days. A large import can exhaust that daily allowance.
  An 8 ms mean cannot prove every invocation fits.
- [D1 size](https://developers.cloudflare.com/d1/platform/limits/) is
  capped at 500 MB per Free database or 10 GB on Paid. Medium exceeds
  the Free single-database limit. At 6 GB large has 4 GB left before
  the Paid limit. Rehearse transfer before reaching it. Include index
  rebuilds, staging and revision growth in testing.
- Excludes other account usage, domains, taxes, external backup, email,
  AI, embeddings, optional search infrastructure, media processing and
  home hardware. Measure existing allowance consumption before budgeting.
  Preserve core reads and recovery when optional work reaches its limit.
  Do not enable an account-wide spending stop implicitly.

At E, disconnect Oakoss services and the NAS during ordinary operation.
Exercise manual research, export and recovery from an independent copy.
Record the extra storage, transfer, restore time and operator costs separately.
Run a small Free workload with an import burst and record where service
stops. The Paid estimates cannot establish Free viability.

## 6. Reduce implementation complexity

| Keep initially | Add only when the trigger is observed |
| --- | --- |
| One web app, four workspace units and explicit service functions | Extract a service only for a demonstrated isolation, scaling or runtime need. |
| One database, guarded outbox and recoverable job claims | Add a broker if measured queue delay or contention misses an agreed target. |
| Scoped Query reads, DB collections, Router filters and small XState stores | Add full machines for cancelable stages. Avoid copying rows or filters into another global store. |
| Portable search plus the optional hybrid path | Add a separately operated index only if coverage, policy checks or measured latency require it. |
| One private store for media and an independent backup | Add new connectors one at a time after a rights, failure and restore test. |
| One research workspace for people and assistants | Add parallel agents only after a controlled comparison improves quality within budget. |

Ship one UI implementation per control, one write path per operation
and one retry owner per job. Keep manual evidence capture, comparison,
reports and recovery usable if every optional integration is disabled.

## 7. Verify decisions by milestone

Use the [five demonstrations](0075-first-release.md#12-sequence-delivery-by-demonstrated-outcomes).
A is manual research, B family review, C continuity, D optional assistance
and E private release rehearsal. Each row is a representative acceptance
test, not proof of full conformance. A conditional row blocks enabling that
capability. Require a recorded result and evidence for each applicable
control before releasing it. Retain failures and justified exclusions.
The stage marks the main demonstration. Begin authentication, privacy
and recovery work before handling real family data or issuing invitations.

| ADR | Stage | Evidence required |
| --- | --- | --- |
| [0001 · Research review](../adrs/0001-research-and-review.md) | A | Leave ownership unresolved and show the next search. Accepting a reading sends nothing externally. |
| [0002 · Provider data](../adrs/0002-provider-data.md) | B | A restricted provider fragment cannot enter AI, export or an unapproved external update. |
| [0003 · Identity](../adrs/0003-reversible-identity.md) | B | Reverse L, recover both IDs and preserve Y and U. Route X to private reassignment. |
| [0004 · Historical context](../adrs/0004-historical-context.md) | A | Keep the original date expression, calendar, language and uncertainty through editing. |
| [0005 · Temple handoff](../adrs/0005-temple-workflows.md) | B | Show each permitted link and dispute. Make no eligibility inference or automatic submission. |
| [0006 · Kinship](../adrs/0006-relationships-and-kinship.md) | B | Separate adoption and biological roles. Suppress an unauthorized path even when another is visible. |
| [0007 · Collaboration](../adrs/0007-family-collaboration.md) | B | Import a selected contribution with original author and helper attribution. Do not merge private trees. |
| [0008 · Authorization](../adrs/0008-authorization-and-privacy.md) | B | Repeat the Brooks test as owner, contributor, reviewer and agent. No restricted counts or snippets. |
| [0009 · Recovery](../adrs/0009-recovery-and-succession.md) | C | Restore an ordinary deletion within its original deadline. Honor shorter restrictions and validate access after restore. |
| [0010 · Portability](../adrs/0010-portability-and-preservation.md) | C | Test GEDZIP media and safe extraction with the option enabled and verify the disabled path. Round-trip supported genealogy fields, report losses, reverse an import and open the archive independently. |
| [0011 · Exposure](../adrs/0011-phased-security.md) | B | Review applicable personal and private-family security controls, denied requests and isolation before invitations. |
| [0012 · Diagnostics](../adrs/0012-operational-diagnostics.md) | E | Inject a failed import. Protected details stay with the researcher and operational logs omit family content. |
| [0013 · Durable jobs](../adrs/0013-durable-execution.md) | C | Interrupt after commit, restart and replay. Only one follow-up effect survives. |
| [0014 · Retrieval](../adrs/0014-search-and-retrieval.md) | D | Compare exact, partial and hybrid results. Hidden records do not affect visible rankings. Manual lookup survives index loss. |
| [0015 · Planning](../adrs/0015-research-planning.md) | D | Checkpoint all four branches with barriers, cost and next search. Resume without chat history. |
| [0016 · Verification](../adrs/0016-agent-verification.md) | D | Reject a copied index as independent corroboration. Stop an assignment at its budget. |
| [0017 · Archives](../adrs/0017-archival-discovery.md) | A | Separate a searchable index, inspected page and inaccessible license register in the log. |
| [0018 · Extensions](../adrs/0018-community-extensions.md) | E | Core works with no plugins. Reject excess scope in a data-only catalog or playbook before enabling it. Defer connectors. |
| [0019 · Documents](../adrs/0019-document-intelligence.md) | A | Anchor O to its scan. Replacing the scan requires review of the old locator and derived text. |
| [0020 · Associations](../adrs/0020-fan-cluster-research.md) | B | Track a neighbor as a lead without inventing acquaintance or kinship. |
| [0021 · Testimony](../adrs/0021-family-oral-history.md) | B | Withdraw consent for an excerpt and regenerate a permitted handoff without exposing the interview. |
| [0022 · Geography](../adrs/0022-historical-geography.md) | B | Distinguish a dated jurisdiction from modern location and earliest presence from arrival. |
| [0023 · Stories](../adrs/0023-family-storytelling.md) | B | After reversing L, prevent reuse of S as current text. Regenerate T with independent support only. |
| [0024 · Media](../adrs/0024-family-media.md) | C | Resume a mixed upload after device lock, verify bytes and inspect a recipient export. |
| [0025 · Genetics](../adrs/0025-genetic-genealogy.md) | B | Check transparency rules 1–6 and 8–10. Isolate recognizable raw files and genetic GEDCOM tags before processing, explain screening limits and reject typed match figures. Test rule 7 with genetics later. |
| [0026 · Citations](../adrs/0026-citations-and-reporting.md) | A | Navigate from claim to fragment and back. Print notes, search log and unresolved next step. |
| [0027 · Navigation](../adrs/0027-genealogy-ux.md) | B | Complete the disputed-link review by tree, equivalent list and keyboard without losing position. |
| [0028 · Design](../adrs/0028-design-system.md) | B | Check a shared-screen preview and multi-page print for unintended disclosures and legibility. |
| [0029 · AI review](../adrs/0029-ai-interaction.md) | D | Show the exact diff and destination. A changed proposal invalidates approval. |
| [0030 · Discovery](../adrs/0030-onboarding.md) | B | Find a task through command search and repeat it independently. Remove revoked targets from results. |
| [0031 · Languages](../adrs/0031-multilingual-access.md) | B | Preserve Spanish evidence, reading direction, date-only values and keyboard access across preferences. |
| [0032 · Communication](../adrs/0032-family-communications.md) | B | Change audience before dispatch. Recheck the recipient and preserve an in-app recovery path. |
| [0033 · Authentication](../adrs/0033-better-auth.md) | E | Repeat alpha and pre-invitation passkey and MFA checks. Test Better Auth enrollment, revocation and account recovery without transferring family rights. |
| [0034 · Account access](../adrs/0034-account-access.md) | E | Enforce shared limits and session revocation across instances without mandatory Redis. |
| [0035 · Drizzle](../adrs/0035-drizzle.md) | E | Verify reviewed migrations, auth relations and value decoding on both supported hosts. |
| [0036 · Database](../adrs/0036-database-architecture.md) | C | Competing revisions produce one winner. Restore does not reopen revoked grants. |
| [0037 · Offline](../adrs/0037-offline-sync.md) | C | Replay revision 6 against 7, switch accounts, preserve permitted drafts and block stale writes. |
| [0038 · API](../adrs/0038-api-architecture.md) | D | Compare permitted fields, errors and effects across Start, HTTP and MCP with equivalent caller rights. |
| [0039 · Workspace](../adrs/0039-developer-workflow.md) | A | Build public and private routes from one web project. Check all four package boundaries. |
| [0040 · Testing](../adrs/0040-testing-and-preferences.md) | B | Verify typed messages, separate regional preferences and negative privacy controls with synthetic fixtures. |
| [0041 · Deployment](../adrs/0041-deployment-and-recovery.md) | E | On clean Workers and Compose installs, repeat A11 private-family controls, check first-run defaults and reject tampered updates. Interrupt an upgrade, retry safely, reject changed SQL under the same name and restore. Time recovery independently of media transfer. |
| [0042 · AI execution](../adrs/0042-ai-execution.md) | D | Run with AI disabled. Inject hostile document instructions. Test spending cutoff and cancellation before enabling each funded mode. |
| [0043 · Validation](../adrs/0043-validation-and-hydration.md) | A | Reject malformed input, verify function results and effects even on HTTP 200 and verify matching hydration across locales. |
| [0044 · State](../adrs/0044-state-management.md) | C | Reopen A after B with changed access. Late responses, cache and undo cannot restore old private content. |
| [0045 · Services](../adrs/0045-application-services.md) | C | Fail a dependent write and verify rollback. Fail dispatch after commit and verify a single retry. |
| [0046 · First release](../adrs/0046-first-release.md) | A–E | Remove one prerequisite at each milestone and confirm the next exposure stays blocked. Carry earlier checks forward. |
| [0047 · Product experience](../adrs/0047-product-experience.md#verification) | A, B, C, E | Correct the cousins’ link, revoke a photo share during an offline edit and reopen the archive with the cited address and disputed parentage intact. |
| [0048 · Product defaults](../adrs/0048-product-defaults.md) | A–E | Verify passkeys and MFA before protected alpha use and again before invitations. Exercise grant expiry, offline recovery, spending limits and each [service fallback](../adrs/0048-product-defaults.md#graceful-degradation). |

### Verification still required

The [verification audit](../verification/README.md) links the evidence and gaps
for these rows and the [acceptance map](../specs/acceptance.md) expands the requirements.
Use its stage priorities alongside this matrix. The stage of a demonstration
does not delay safeguards required before an earlier exposure.

Specify the smallest manual demonstration at record and interaction
level. Use GEN-2 and GEN-3 for design review. Track release evidence separately.
The matrix is a planning aid. No application checks have passed by
virtue of appearing here.

# First release and end-to-end research architecture

- Added to Git: 2026-12-18
- Status: [Accepted in ADR 0046](../adrs/0046-first-release.md)
- Reference: [Four Families in Nashville](../adrs/0014-search-and-retrieval.md#four-families-reference-scenario) and the [worked report](0031-citations-and-reporting.md#four-families-worked-report)
- Scope: Private family research. Implementation and release verification remain outstanding.

**Release goal.** A family can investigate a disputed claim, show how it
reached a conclusion or why it stopped, correct a mistaken identity and
hand the work to another authorized researcher. The whole journey works
without an AI account or a provider connection.

## 1. Start with one question across four branches

Use fictional records only. In alpha the owner works alone. In beta the
owner invites two relatives with separate accounts and trees. One
contributes and the other reviews. Each branch
gets an initial search and a next step.

| Branch | Evidence and question | Expected result |
| --- | --- | --- |
| A · Reed | Did M. Reed own a Nashville store in 1904? Directory p. 118 lists a clerk. Index entry 17 says Mary. | Cite both, count one underlying entry, leave full identity and ownership unresolved. Seek the license register. |
| B · Reid | Two same-name households lived nearby. A copied tree assigns the clerk to one. | Compare dates, addresses and associates. Retain both candidates and the possibility of neither. Proximity cannot prove acquaintance. |
| C · García | A Spanish entry places the family in Nashville in 1902. Testimony gives arrival dates of 1900 and 1903. A census search missed them. | Keep original wording, translation and competing accounts. Report earliest documented presence separately from arrival and describe search limitations. |
| D · Brooks | A relative describes an adoptive relationship involving a living person in a restricted interview. | Preserve the relationship role privately. Withhold restricted paths and derived hints from the other relative and AI. |

The first screen offers a question, a person or an import as starting
points. From a claim, open its source at the locator and return to the
same comparison. From an invitation, open the permitted review directly.
A returning researcher sees the last verified step, blockers and next search.

## 2. Distinguish the first build from the first release

The first demonstrable build covers branch A manually, with a source
image, linked citation, private draft, single-user correction and printable finding.
It is a synthetic development milestone. Invite family only after the
[private deployment checks](../adrs/0011-phased-security.md) pass.

| Release tier | Accepted scope |
| --- | --- |
| Required private release | Independent setup, owner recovery, invitations, scoped roles and revocation. English-first responsive PWA, multilingual records, accessible tree and list, search, question workspace, citations, reversible identity links, review, in-app notices and cited reports. |
| Required continuity | Resumable private uploads, a small mixed album, eligible offline drafts, conflict review, portable archive, verified restore and recipient export. Include an explicit compatibility matrix for tested GEDCOM features. |
| Included optional features | [Semantic and hybrid search](../adrs/0014-search-and-retrieval.md), scoped MCP tools, opt-in BYOK assistance, GEDZIP exchange and the three [initial processing profiles](../adrs/0048-product-defaults.md#product-defaults). Conventional search and manual review remain available without them. Include a private relationship review for a manual FamilySearch handoff. |
| Conditional on verification | Target one [user-installed agent](../adrs/0042-ai-execution.md) after host trials. Enable subscription execution only with confirmed eligibility and enforceable limits. FamilySearch stays the first sync target. Require approval for each enabled provider use. |
| Later candidates | Public accounts, automatic cross-installation reconciliation, a community extension marketplace, native mobile clients, advanced photo restoration, genetic analysis, complex maps, and multi-agent fleets. |

Use [GEDCOM 7](https://gedcom.io/specifications/FamilySearchGEDCOMv7.html)
import and export plus 5.5.1 import for tested people, relationships,
events and citations. Preview unsupported structures, preserve permitted
originals and report losses. Start 5.5.1 compatibility export after
round-trip testing. Keep exchange, contribution review, recipient archives
and backups distinct. This narrows delivery timing only. See the
[portability requirements](../adrs/0010-portability-and-preservation.md).

## 3. Model the recorded evidence separately from interpretation

| Link | Rule for the worked case |
| --- | --- |
| Project → branch → question → search attempts | Record coverage, variants, failures and next steps. A closed archive is a barrier. |
| Source → version → fragment → recorded mention | Retain the directory image version, locator and verbatim “M. Reed”. The index has its own source and a derivation link to that entry. |
| Mention ↔ candidate person | Version each proposed identity link with rationale and reviewer. Keep original identifiers after a reversal. |
| Observation ↔ question → argument → conclusion revision | Record support, conflict and relevance to this question. A clerk entry supports occupation but leaves ownership open. |
| Decision → reviewed revisions → dependent uses | Bind approval to exact inputs. Trace accepted claims to relationship paths, report editions, search views and pending work. |
| Source grant → permitted operation and audience | Apply restrictions to derivatives, citations, exports and agent inputs. Carry provenance separately from current permission. |

This is a conceptual model. Physical schema and interchange mappings
still need representative records and round trips.

## 4. Keep feature dependencies explicit

Use the [four accepted packages](../adrs/0039-developer-workflow.md).
Web owns navigation, interaction state and Start adapters. Contracts own
portable request and response shapes. Core compares readings, identities
and support without I/O. Server coordinates policy, transactions and jobs.
MCP, HTTP and replay enter the same authorized operations.

Sources own versions and locators. Evidence owns observations. Identity
owns links. Research owns questions and conclusions. Reports and search
consume permitted revisions. Neither may write conclusions as a side
effect. Keep operation authorization and audit requirements outside UI state.

## 5. Trace a correction from capture to review

1. An editor opens the scan on a tablet. Upload in resumable parts,
   verify integrity, record rights and preserve the original version.
2. The editor corrects a mistaken transcription of “Mary Reed” to
   “M. Reed”. The index remains unchanged. Save both readings and why
   they differ. The authorized request carries the base revision,
   locator and operation ID. Derive the actor from trusted context.
3. Validate input and recheck access. Commit the proposal, provenance,
   receipt, audit and pending work together. An unsuccessful attempt
   must schedule nothing. Use the [service rules](../adrs/0045-application-services.md).
4. Show the exact diff to a reviewer. If accepted, append a new
   transcription revision. Make affected dependencies visibly stale
   immediately. Refresh indexes and notifications asynchronously.
5. Reopen the question and produce a cited report. An authorized relative
   should be able to resume at the license register without chat history.

## 6. Compare three research paths

| Path | Allowed work | Required stopping point |
| --- | --- | --- |
| Manual | Inspect sources, compare candidates, log searches and write an argument with AI disabled | Record the gap and request human review. |
| External MCP assistant | Read the approved subset and propose observations through scoped tools | Stop on a denied source, revoked grant or requested acceptance. Retain a permitted handoff. |
| Unattended job | Checkpoint one bounded search per eligible branch with explicit tools, funding, deadline and cancellation | Stop at a limit, missing authority or uncertain external result. Reconcile before resuming. |

Compare the same permitted inputs first. Then narrow grants and expect
different visible results. Score traceable citations, missed contradictions,
unsupported claims, branch coverage, resumption and cost. Use scripted
responses for repeatable checks. Assess a real provider separately with
permission. A provider outage must leave manual continuation available.

## 7. Make the review decision precise

Present the original page, index, contrary information, derivation,
coverage and reasoned explanation together. Review source independence,
informant knowledge, identity, conflict resolution and unresolved gaps.
Do not reduce the [proof standard](0001-genealogical-proof-standard.md)
to a score.

**Expected report.** The 1904 directory lists M. Reed as a clerk. The
index expands the initial to Mary. The license register was unavailable.
Ownership remains unresolved. Search partnership filings and the license
register under the business name and address.

Accepting the transcription changes no person automatically. A human
may accept a supported local conclusion, decline a link or leave the
question unresolved. Releasing a report edition and publishing a provider
change each need a separate decision. No temple eligibility inference.

## 8. Verify permissions at every handoff

| Actor | Can do in this fixture | Must be denied |
| --- | --- | --- |
| Owner | Review the private interview under its grant and invite relatives | Relicensing the interview or sending it to AI |
| Contributor | Submit a reading with attribution and edit their own draft | Accepting their own submission under this grant or viewing the interview |
| Reviewer | Inspect permitted evidence and accept a scoped correction | Publishing externally or expanding another person's grant |
| Agent | Search approved material and propose private findings | Living people and anyone whose status is unknown or disputed by default, restricted derivatives, approval, publication and unapproved spending |

Apply rights before lookup, ranking, rendering, transmission, commit and
receipt replay. Check counts, suggestions, generated text, thumbnails,
errors, notices and exports. A restricted item must leave no placeholder
that reveals its existence to an unauthorized viewer. Preserve actual and
represented identities separately.

## 9. Test offline work and conflicting revisions

Disconnect the contributor at revision 6. Let the reviewer save revision
7 online. Permit one offline writer per workspace, show the local save
only after durable storage and preserve input through reload. On reconnect,
reauthorize before replay. Compare base, draft and current reading if still
allowed. Require a new reviewed intent for changed content. A second
submission of the unchanged operation returns only its permitted receipt.

Repeat after revocation. Block server replay and disclosure. Hide restricted
material once the device learns of the change or its offline grant expires.
Explain the disconnected interval and retain only permitted recovery data.
Test an intervening account switch and a delayed response from the old tree.

## 10. Exercise recovery before inviting relatives

| Failure injected | Required behavior |
| --- | --- |
| Wrong namesake accepted in a seeded alternate history | Reverse the link. Flag dependent employment, relationship and story claims. Preserve the source, unrelated edits and independent support. |
| Incomplete index or inaccessible archive | Label the search scope, retain exact lookup and record a barrier. Never convert missing coverage into negative evidence. |
| Upload interruption or quota exhaustion | Resume verified parts or offer recovery. Avoid duplicate artifacts and false completion. |
| Commit acknowledged late, duplicate event or stale worker | Reconcile the scoped receipt, reject stale work and avoid duplicate effects. Retry failed follow-up independently. |
| Restore an older backup after revocation | Keep sharing and dispatch closed until grants, deletions, job state and storage identities are reconciled. |

## 11. Set measurable operating targets

- Follow the [deployment decision](../adrs/0041-deployment-and-recovery.md).
  Prefer Workers, D1 and private R2 for the owner's installation. Verify
  independent Node, SQLite and local storage under Docker Compose. One
  writable installation at a time. Keep PostgreSQL conditional on parity.
  Core operation needs no Oakoss service, home connection or paid AI.
- Target zero additional recurring service commitments for the manual
  path. This is a design target, not a bill estimate. Before launch,
  measure CPU, requests, rows, storage, transfer, mail, backup and AI
  usage separately over a representative month or simulated workload.
  Require an operator-approved budget before enabling paid optional work.
  With no AI allowance, expect zero paid calls and no paid fallback.
- Start synthetic tests with 1,000, 10,000 and 50,000 people. Vary visible
  relatives and attachment size independently. Compare cold and warm
  search, profile opening and tree expansion on phone and desktop.
  Target p95 under one second for a warm filtered search at 10,000
  people on a declared reference device and network. Publish the workload.
- Use [Core Web Vitals](https://web.dev/articles/vitals) as
  experience targets at the 75th percentile by device class. Aim for
  LCP at most 2.5 seconds, INP at most 200 ms and CLS at most 0.1.
  Report field p75 only for a sufficient consenting cohort in each class.
  With insufficient observations, record the gap and report lab data separately.
  External telemetry stays off by default. Verify [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/)
  task paths with keyboard, screen reader, zoom, touch and RTL content.
- Rehearse losing at most 24 hours of server-confirmed work and restoring
  private core access within a day of starting recovery. Measure full media
  recovery separately. Confirm evidence versions, files and grants after
  transfer between hosts. These accepted recovery targets remain unverified.

## 12. Sequence delivery by demonstrated outcomes

| Order | Demonstration | Pass condition |
| --- | --- | --- |
| A · Synthetic manual investigation | As one researcher, create the Reed question, attach the scan and index, link the wrong person, reverse that link and print | Recover both identities and the original wording. Keep one underlying entry and two locators. Leave identity and ownership unresolved. Resume the next search without chat history. |
| B · Identity and family review | Add three branches, two relatives and conflicting grants | All four branches have coverage and next steps. Reversing the seeded wrong link preserves independent work. No restricted data appears in denied views. |
| C · Continuity | Switch trees, edit offline, interrupt uploads, revoke access and restore | No silent loss, stale overwrite, unauthorized replay or repeated effect. Verify archive and GEDCOM loss reports. |
| D · Optional assistance | Compare manual, scoped MCP and bounded job runs with conventional, partial and hybrid search | Same proof and consent rules. No unsupported acceptance, data disclosure or unapproved spend. Pause and resume from a checkpoint. |
| E · Private release rehearsal | Fresh install, upgrade and restore on both target hosts | Owner recovery, accessibility, isolation, cost and recovery checks pass. Unverified optional paths stay disabled and clearly described. |

Review GEN-2 on identity reversal and GEN-3 on privacy against B.
GEN-1 concerns signed-in Codex CLI execution. GEN-4 is an isolated spike.
Never migrate on an ordinary request. In E, interrupt a deploy-time
upgrade, verify safe retry and reject changed SQL under an applied name.
Apply the [license deadline](0012-licensing-and-costs.md#before-accepting-contributions-or-distributing-builds)
independently of these demonstrations.

### Small reasoning check

A disposable 12-node dependency graph used one directory and its derived
index, a candidate identity with downstream employment and story claims,
an unrelated registry and two restricted source chains. Traversing to
roots counted one underlying directory entry. Reversing the candidate
flagged employment and the story. Three synthetic visibility profiles
matched their expected node sets. The original node list, edges and expected sets are missing
from Git. The 12-node count is reported only. The 21-node R76 replay
uses a different fixture.

Counting copies independently doubled the source count. Following only
direct links missed the story. Filtering only restricted originals left
derived material visible in two profiles. Each deliberate error failed
the corresponding check. This exercise checks the scenario logic only.
No service, deployed host, real family data or provider was involved.

### Follow-up

Use the [record-level exercise](0076-release-review.md#2-rehearse-a-correction-and-a-revocation)
to verify which observations, relationships, citations, drafts and
report passages survive a correction or revocation.

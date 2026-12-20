# Questions, sources and publication

A researcher can go from a question to a defensible report and resume from its next search without a chat transcript.
Use the Reed walkthrough for the initial case. Keep documentary work usable with all optional enrichment disabled.

Apply the [shared contract](README.md#shared-contract) to each operation.

## S01

**Review a research question** · [A01](../adrs/0001-research-and-review.md) · Demonstration A

Save the question, candidate answers, observations, supporting and contrary citations, coverage and next action. Assess source independence, informant knowledge, identity and conflicts separately.

Present uncertainty and the option to defer. A human may accept a local conclusion. Require a separate human action for each external release. Preserve who accepted what and why.

- **S01.1** — Accept the clerk reading, close the session and resume at the missing license register. Verify ownership and full identity remain unresolved.
- **S01.2** — Present the index as independent corroboration or accept an agent draft automatically. Both fail. Verify zero provider writes after local acceptance.
- **S01.3** — Reuse one reading in two arguments with different evidence roles. Change the reading while refresh is paused. Both arguments show stale support at read and approval time. Preserve independent support and reject the old approval. Refresh in bounded batches and terminate on circular references.
- **S01.4** — Show source independence, informant knowledge, identity, conflicts and coverage separately. Add a contrary reading. Require an explanation of the conflict and no single numerical genealogical confidence score.

Related requirements — [S45](foundation.md#s45), [S04](genealogy.md#s04).

## S17

**Record a repository search** · [A17](../adrs/0017-archival-discovery.md) · Demonstration A

Record repository, collection, jurisdiction, coverage, terms, date, access restrictions, result and next action. Distinguish discovered, searched, inspected and inaccessible material.

Display gaps and failed access with a reason. Manual catalog work remains available without connectors. Retry an unavailable collection without losing the old attempt.

- **S17.1** — Log the index query, page inspection and unavailable license register independently. Resume by business name and address.
- **S17.2** — Treat an inaccessible volume as a negative finding. Reject the inference and preserve the coverage gap. Do not count a partial search as exhaustive.

Related requirements — [S01](research.md#s01).

## S19

**Transcribe a versioned fragment** · [A19](../adrs/0019-document-intelligence.md) · Demonstration A

Bind the scan version and locator to a verbatim reading. Link translations, normalized text and machine suggestions as separate derivatives. Retain each revision, author and correction reason.

Open the source from the reading and return to the same fragment. Flag changed source versions and require human review. Keep OCR, translation and suggestions gated on host trials.

- **S19.1** — Change Mary Reed to M. Reed on the transcription. The index still says Mary. Replacing the image marks affected anchors for review and preserves the earlier reference.
- **S19.2** — Submit an outdated correction and inspect the history. No new observation appears. With recognition unavailable manual entry and citation still work.

Related requirements — [S01](research.md#s01), [S24](collaboration.md#s24).

## S26

**Issue a cited report** · [A26](../adrs/0026-citations-and-reporting.md) · Demonstration A

Reference reusable source metadata, version, precise locator, claim and access context. Render the first reference in full and later short forms unambiguously. Record the issued revision and audience.

Navigate in both directions. Print notes, contradictions, unresolved answers and next steps. Preview omissions. Regenerate for the current recipient before issuing a new edition.

- **S26.1** — Print Reed with page 118 and entry 17, two locators for one origin. A second reader can identify the clerk wording and the missing register.
- **S26.2** — Remove permission to a fragment after preview. Block stale release and rebuild without its text, title or revealing footnote. Short forms must resolve after renumbering.
- **S26.3** — Record evidence revisions, contribution credits, template version, formatting, audience, restrictions and release decision for each edition. Explain revisions and keep citation IDs stable across renumbering. A broken URL alone does not erase an observation.
- **S26.4** — Show contextual links to permitted conflicts, incomplete citations, broken links, uncited or unsupported conclusions, possible duplicates, stale reports and unchecked AI references. Test each issue before and after restriction. Neither a quality score nor a hidden issue count may substitute for the permitted findings.
- **S26.5** — Record who imported, located, inspected, checked the transcription and independently reviewed each source, with times. Distinguish unavailable and withdrawn access. An import cannot count as inspection or a second review.

Related requirements — [S19](research.md#s19), [S08](collaboration.md#s08).

## S23

**Revise a family story** · [A23](../adrs/0023-family-storytelling.md) · Demonstration B

Connect each factual passage to claims and versions. Separate historical context, recollection, inference and illustration from sourced assertions. Keep audience-specific editions.

Identify passages affected by corrections. Keep historical editions under their original restrictions. Warn about existing copies and require review before reissue.

- **S23.1** — Withdraw L. Reopen S and T. The revised T retains independently supported residence U and its citation, with employment removed.
- **S23.2** — Try reusing a superseded edition as current or presenting a regional event as personal experience. Both require correction before release.

Related requirements — [S26](research.md#s26), [S03](genealogy.md#s03).

## S15

**Resume a research project** · [A15](../adrs/0015-research-planning.md) · Demonstration D

Record goals, branches, attempted searches, gaps, budgets, consent, decisions and a bounded next step. Save progress independently of model history. Keep memory scoped to authorized project data.

Offer resume, pause, revise and stop. Recheck authority, evidence freshness and remaining limits at resume. Display unresolved barriers rather than inventing progress.

- **S15.1** — Resume Reed manually in A. In D reopen four Nashville branches without a conversation, reduce the budget and retain every next action.
- **S15.2** — Revoke a source and set spend to zero before resumption. No hidden context is restored or paid work scheduled. Manual planning remains available.

Related requirements — [S01](research.md#s01), [S17](research.md#s17).

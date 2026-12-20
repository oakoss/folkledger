# Identity, relationships and historical context

A researcher can compare two possible people, keep uncertainty and reverse a bad attribution without changing the historical record.
Use distinct people, recorded mentions and evidence-backed links. Keep kinship calculations and external actions subordinate to the visible evidence.

Apply the [shared contract](README.md#shared-contract) to each operation.

## S04

**Edit a historical observation** · [A04](../adrs/0004-historical-context.md) · Demonstration A

Retain verbatim name, script, language, date expression, calendar, uncertainty, place label and source reference. Record normalized forms and ranges separately with their interpretation.

Show the source form alongside any conversion. Allow unknown and disputed readings. Keep date-only values independent of user timezone. Flag ambiguous conversions for review.

- **S04.1** — Round-trip a dual date, alias and renamed parish through edit, report and supported export. Switch locale and compare original values.
- **S04.2** — Try sorting an uncertain year as an exact birth date. No invented day, timezone shift or silent spelling replacement may appear in the accepted record.

Related requirements — [S45](foundation.md#s45).

## S03

**Reverse a mistaken identity** · [A03](../adrs/0003-reversible-identity.md) · Demonstration B

Compare candidates side by side with links to the evidence. Store the reviewed identity decision, both IDs, basis and dependencies. Support neither candidate. Preserve original revisions on merge and split.

Preview the downstream effects. Withdraw L only after review, flag J, K, S and T, hold X privately, preserve Y and U and return both IDs. Explain unresolved historical references.

- **S03.1** — Reverse the seeded Reed and Reid link after independent and ambiguous edits. Resolve D, I and P from their citations. Verify both separate histories and the quarantine.
- **S03.2** — Submit a stale split after a further edit. Require new review. An ambiguous old link must never silently redirect to either candidate.
- **S03.3** — Add a second identity path through a third profile before withdrawal. Removing L alone must not report a completed split while that path remains. Show the remaining connection for human review.

Related requirements — [S04](genealogy.md#s04), [S01](research.md#s01).

## S06

**Explain a relationship path** · [A06](../adrs/0006-relationships-and-kinship.md) · Demonstration B

Store participants, roles, dates, evidence and competing claims independently of households. Traverse authorized edges under a stated relationship model. Bound traversal and identify loops.

Show the path, role labels and alternatives in a tree and equivalent list. Mark disputed links. Treat household membership separately from biological, adoptive and social roles.

- **S06.1** — Compare an adoption path and a biological path with a repeated ancestor. Confirm traversal terminates and the explanation names the selected model.
- **S06.2** — Hide one intermediate person. No edge, count, tooltip or kinship result may disclose the hidden path. A visible independent path survives.
- **S06.3** — Connect two profiles only through a sealing-only link. Genealogical traversal and kinship must find no path. Add an independently evidenced genealogical edge and verify that only this edge contributes.

Related requirements — [S03](genealogy.md#s03), [S08](collaboration.md#s08).

## S05

**Prepare a temple research handoff** · [A05](../adrs/0005-temple-workflows.md) · Demonstration B

A member reviews permitted ancestors, supporting links, gaps and disputed identities. Keep local preparation distinct from provider facts. Only use authorized FamilySearch capabilities.

Offer a research checklist and an explicit handoff when permitted. Without access continue locally. Keep restricted details out of ordinary family views and reports.

- **S05.1** — Compare the same disputed branch as a permitted member and as a relative without that permission. Confirm each sees only their allowed research.
- **S05.2** — Disconnect the provider or insert a disputed link. Verify no inferred eligibility, automatic reservation, submission or disclosure in exports.
- **S05.3** — Repeat the same permitted research checklist for an ancestor, a descendant and a collateral branch. Require equivalent research tools. Show sealing-only relationships separately from genealogical connections without inferring parentage.

Related requirements — [S06](genealogy.md#s06), [S02](collaboration.md#s02).

## S20

**Follow an associate as a lead** · [A20](../adrs/0020-fan-cluster-research.md) · Demonstration B

Link an original mention, role, event, time and place to candidate participants. Keep evidence and the question behind each association. Manual leads work without network visualization.

Show why a neighbor matters and offer the next source search. Distinguish unresolved participants from identified people. Reassess after a split.

- **S20.1** — Follow a witness across two records, retain contrary addresses and reopen the lead after withdrawing a candidate.
- **S20.2** — Co-residence or proximity alone cannot create kinship or acquaintance. Removing restricted support removes the dependent suggestion.

Related requirements — [S04](genealogy.md#s04), [S01](research.md#s01).

## S22

**Interpret a place over time** · [A22](../adrs/0022-historical-geography.md) · Demonstration B

Keep the historical jurisdiction and interval, present-day reference, coordinate precision and source separate. Record presence, migration hypothesis and land interests as distinct assertions.

Show dated boundaries and uncertainty where supported. Provide a textual place history and record-finding route without map tiles. Protect sensitive locations.

- **S22.1** — Use the García record to document presence in 1902 alongside contrary testimony. Follow the relevant historical jurisdiction to a repository.
- **S22.2** — Remove mapping services and confirm the citation survives. No arrival date, exact parcel or ownership can be inferred from presence alone.

Related requirements — [S04](genealogy.md#s04), [S17](research.md#s17).

## S25

**Keep genetic intake disabled** · [A25](../adrs/0025-genetic-genealogy.md) · Demonstration B

Allow documentary questions only in the first release. Disable structured genetic intake at every entry point. From beta isolate recognizable raw DNA files and genetic GEDCOM tags before OCR, indexing, AI or general reuse. Exclude structured matches, lists and typed shared-cM figures.

Explain isolation and detection limits without echoing genetic content. Offer a safe removal path. Apply transparency rules 1–6 and 8–10 by beta. Hold rule 7 for the genetics phase.

- **S25.1** — Import synthetic mixed material. Verify only permitted documentary content reaches review and users can see what was withheld and why.
- **S25.2** — Submit typed figures or rename a recognizable test file. Verify no match entity, search result, provider call or genetic inference. Record unsupported detection cases.
- **S25.3** — Use a synthetic tagged exchange and raw file on each supported intake path. Check that no recognition job or general derivative is created from isolated data. Offer private reporting and explain that unfamiliar formats, renamed tags, prose and images can evade detection.

Related requirements — [S08](collaboration.md#s08), [S10](collaboration.md#s10).

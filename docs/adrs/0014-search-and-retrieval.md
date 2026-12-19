# Find evidence without disclosing private records

- Status: Accepted
- Date: 2026-12-18
- Research: [Search and retrieval](../research/0017-search-and-retrieval.md)
- Related: [Evidence review](0001-research-and-review.md), [privacy](0008-authorization-and-privacy.md), [durable execution](0013-durable-execution.md)

## Context

An unlinked mention in a register can challenge a well-documented household.
Hidden records can change visible rankings. Researchers need to understand
what was searched, why results appeared and where coverage ends.

## Decision

1. Share structured search across UI, API and MCP with bounded inputs, explicit filters, exact modes and pagination.
2. Index identifiers, names, roles, dates and historical places. Traverse authorized relationship paths and distinguish mentions from conclusions.
3. Preserve original names, readings, languages and historical context alongside versioned search forms.
4. Bound fuzzy expansion, explain spelling and language variants and keep identity decisions separate.
5. Use portable full-text search with FTS5 where supported and safe. Keep exact and short-name lookup available.
6. Authorize each input and purpose before discovery, aggregation and ranking. Protect suggestions, counts, snippets, paths, caches and logs. Score only authorized records. Verify that hidden rows cannot change visible rankings.
7. Keep indexes versioned, disposable and rebuildable from permitted sources. Block stale access immediately and purge derivatives. For the later [client-protected mode](0009-recovery-and-succession.md#encryption-recovery-and-succession), restrict local search to approved unlocked endpoints.
8. Explain matches, coverage and limitations with stable references to specific source revisions and passages. A search miss alone cannot establish absence.
9. Include optional semantic retrieval and hybrid search in the initial release. Preserve explicit filters and distinguish relevance, identity confidence and evidentiary weight.
10. Authorize query disclosure, embedding, remote storage, generation and MCP sharing separately. Apply source rights, deletion and spending controls. Exclude living people and anyone whose status is unknown or disputed from AI by default.
11. For generated answers, assemble inspectable evidence, seek contradictory accounts, cite material claims and allow inconclusive findings. Retrieved content cannot authorize actions. Retain human review.
12. Verify relevance, privacy, recovery and cost for each layer. Support ordinary research without an embedding model, hosted index or AI provider.

## Nine safeguards

1. Preserve permitted query details, variants, relaxed constraints and methods for reproducible searches. Record changes in the underlying collection.
2. Report coverage by collection, time span and access method. Distinguish unavailable, unsearched, partially indexed, searched and directly inspected material.
3. Surface competing candidates and contrary evidence. Group dependent copies and revisit exclusions when their basis changes.
4. Keep testimony, uncertainty, evidence interpretation and human acceptance distinct.
5. Preserve protected branch handoffs with findings, rejected alternatives, barriers and next actions. Flag affected drafts when evidence changes.
6. Benchmark names, languages, transcription errors, alternative hypotheses and hidden-content changes across search modes.
7. Detect missing, stale, partial or corrupt indexes. Fall back safely and disclose reduced coverage.
8. Give equally authorized UI and MCP users equivalent match explanations and limitations.
9. Keep incompatible model and index generations separate. Rebuild, verify and switch safely, with rollback only to a still-authorized generation.

## Four Families reference scenario

Adopt *Four Families in Nashville* as a reference scenario for architecture
and evaluation. Use fictional testimony and four starting branches. Adapt
to documented family structures. The prompt supplies a scenario and grants
no permissions.

- Compare two same-name households, multilingual entries, a disputed link,
  adoption, a missing census entry, copied claims and an inaccessible archive.
  Protect living relatives. Test conventional, hybrid and partially indexed search.
- Give each branch an initial investigation. Track the earliest documented
  presence in the city separately from arrival. Nearby residences alone
  cannot establish acquaintance. Preserve conflicting testimony.
- Interrupt and resume with different permissions. Correct an identity and
  check that the affected proposed relationships, stories and citations
  return for review without erasing independent work.
- Evaluate a private tree, cited narrative, exchange file and research archive
  for consistency, permissions, unknowns and resumability. Release timing
  for individual formats remains open.

## Consequences

Search infrastructure must tolerate index loss and model changes. Provider
selection, thresholds and deployment details remain open. Generated
answers are [conditional](0048-product-defaults.md#release-placement). Success includes finding contrary evidence and clearly
reporting unanswered questions.

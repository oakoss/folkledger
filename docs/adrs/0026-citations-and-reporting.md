# Trace claims to evidence and preserve research reports

- Status: Accepted
- Date: 2026-12-18
- Related: [Research review](0001-research-and-review.md), [preservation](0010-portability-and-preservation.md), [verification](0016-agent-verification.md) and [transparency](0025-genetic-genealogy.md)

## Context

A reader needs to find the exact record inspected, understand the inference
and resume an investigation even when a conclusion remains open. An
accurate reference can accompany an unsupported assertion. A shared
correction can also affect multiple claims and released reports.

## Decision

Adopt the [15 reporting principles](../research/0031-citations-and-reporting.md#accepted-principles),
[six reuse and exchange refinements](../research/0032-citation-tools.md#accepted-refinements-to-the-15-principles)
and [five template safeguards](../research/0033-citation-template-licensing.md#five-accepted-safeguards)
with the following clarifications.

1. **Verification history.** Record who reported or imported a reference, located the source, inspected the record, verified the transcription or independently reviewed it, and when. Track unavailable and withdrawn access separately. Preserve permitted history without equating inspection with quality.
2. **Research health.** Surface uncited conclusions, broken links, incomplete citations, unsupported assertions, conflicts, possible duplicates, stale reports and unchecked AI references. Give authorized users a path to each issue. Avoid a single quality score.
3. **Durability.** Preserve persistent identifiers, archival codes, collection paths, dates and permitted snapshots. Flag lost access for review. A broken URL alone cannot invalidate a historical observation.
4. **International use.** Keep original wording alongside transliteration, translation and localized display. Account for right-to-left scripts, historical place names, calendars, regional citation conventions, punctuation and sorting.
5. **Identity and sync.** Assign stable citation identifiers independently of footnote numbers. Support offline creation, concurrent edits, cross-installation mappings, duplicate review and reversible reconciliation.
6. **Agent integrity.** Explain what was accessed and how it was interpreted. Never invent missing fields, imply inspection of inaccessible material, promote a search result to an inspected original, hide contradictions, count an agent's own summary as corroboration or silently substitute a source.
7. **Reproducible editions.** Record permitted evidence revisions, template versions, formatting settings, scope, human and AI contributions, review decisions, audience and restrictions. Explain differences between editions and respect withdrawal and erasure.
8. **Accessible capture and reading.** Offer guided entry, optional advanced fields, plain-language guidance on missing details, keyboard navigation, accessible footnotes with return links and printable references.

## Consequences

Start with original templates, shared and copied citations, precise locators,
research logs, review and printable reports. Expand into community templates,
optional CSL formatting, richer reporting and a research health dashboard.
Evaluate parsing, reference manager integrations and advanced auditing later.

Use the [Nashville report](../research/0031-citations-and-reporting.md#four-families-worked-report)
and [transfer scenarios](../research/0032-citation-tools.md#four-families-transfer-test)
to verify corrections, audience changes and migration losses. Require
separate decisions for accepting a conclusion, releasing an edition and
publishing to a provider. Renderer selection, template licensing, export
formats and compatibility claims remain open. [A48](0048-product-defaults.md) sets
the full and shortened citation defaults and requires a different reviewer
to inspect the source and confirm the locator and relevant content.

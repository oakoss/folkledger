# Preserve research across applications and generations

- Status: Accepted
- Date: 2026-12-18
- Research: [Portability and preservation](../research/0014-portability-and-preservation.md)
- Related: [Collaboration](0007-family-collaboration.md),
  [privacy](0008-authorization-and-privacy.md), and [recovery](0009-recovery-and-succession.md)

## Context

A cousin opening a branch in another application, a researcher moving
installations, and a successor reading a family archive need different
copies. Separate genealogy exchange, contribution review, disaster
recovery, and long-term preservation. Each must respect the rights of
the recipient and everyone represented in the material.

## Decision

### Import and exchange

1. Select the destination, audience, scope, and purpose before preparing an exchange.
2. Use version-specific adapters. Publish a compatibility matrix by format, application version, direction, and feature.
3. Isolate and validate untrusted files before they can affect research. Limit resource use and prevent unsolicited network requests.
4. Preserve permitted original files, encodings, acquisition history, parser versions, source locations, and repairs.
5. Stream records and resolve forward references. Report missing dependencies, conflicting identifiers, and invalid relationships.
6. Make imports resumable, reviewable, and reversible as a group. Keep partial work isolated and preserve later independent edits.
7. Export an authorized snapshot of reviewed revisions. Rebuild references using only permitted dependencies and recheck access before release.
8. Preserve genealogical meaning, historical context, uncertainty, and authorized ordinance details. Never infer parentage from a sealing alone.
9. Preview omissions and approximations. Verify the resulting export and explain losses and remedies to authorized researchers.
10. Test round trips with independent readers and receiving applications. Compare evidence, relationships, media, and privacy exclusions across remapped identifiers.

### Preservation

11. Document and version a research format independent of the live database schema. Preserve permitted reasoning, conflicts, revisions, rights, and attribution.
12. Produce archives readable by people and software, with an offline guide, linked reading copies, structured data, and permitted media.
13. Evaluate BagIt for inventories and checksums and PREMIS for preservation events, agents, and rights.
14. Maintain independently recoverable copies in separate locations, including an offline copy. Verify periodically and after transfer or migration. Keep recovery material separate.

### Fidelity and recovery safeguards

15. Preserve permitted unsupported extensions with their original context. Never silently discard or blindly redistribute them.
16. Offer inspection without committing changes, alongside creating a new tree and reconciling an existing tree.
17. Recognize repeated imports and reconcile changes against permitted baselines. Absence from a later file alone cannot authorize deletion.
18. Maintain destination-specific export profiles backed by verified behavior. State untested limitations explicitly.
19. Preserve permitted originals and track each derivative independently, including edits, OCR, transcriptions, translations, and AI enhancements.
20. Bound memory, storage, and processing costs for large exchanges. Check capacity before starting and recover safely from interruption.
21. Account for every input and selected export element in a protected compatibility report linked to the operation for its permitted lifetime.
22. Trace returning research through other trees. Count dependent copies as one line of evidence and flag uncertain provenance.
23. Keep local, remote installation, provider, and file identifiers separate. Preserve historical mappings through migration without exposing private IDs in routine exports.
24. Support independent archive verification, damage detection, and recovery from authorized copies. Check readability, completeness, integrity, and decryptability.
25. Enable families to access, understand, verify, and migrate permitted research without the original application, host, Oakoss account, or maintainers.

## Consequences

Classify each exchange outcome as preserved, converted, approximated,
uninterpreted, restricted, invalid, or unsupported. A private report may
identify a missing document and line number. Routine diagnostics should
contain only a safe category and support reference. Withheld material
must not be exposed through a recipient's report or archive inventory.

Check archive paths and expansion limits, embedded content, instructions
aimed at agents, and spreadsheet formulas. Preserve source readings
separately from translations and conclusions. A recovery backup may contain
private history unsuitable for a successor. Review the archive separately.

The [release inventory](../research/0076-release-review.md#3-bound-the-first-release-by-capability)
specifies GEDCOM 7 import and export and 5.5.1 import. [A48](0048-product-defaults.md)
includes GEDZIP import and export as an option. Parser choice and
application compatibility remain open.
Test preservation against [erasure and restore restrictions](0009-recovery-and-succession.md).
An archive cannot reinstate access or override required removal.

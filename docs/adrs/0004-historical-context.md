# Preserve historical context across research and exchange

- Status: Accepted
- Date: 2026-12-18
- Research: [Historical context](../research/0007-historical-context.md)
- Related: [Reversible identity](0003-reversible-identity.md) and
  [provider data](0002-provider-data.md)

## Context

A search may use an anglicized name, a converted date, or a modern place
label. Treating those search aids as original evidence can create a false
match. A record can also name someone who was never physically present.

## Decision

1. Preserve the source reading, its interpretations, and derived search
   representations separately.
2. Support multiple names, scripts, languages, and name structures. Preserve
   the complete recorded form even when its parts cannot be identified.
3. Use name variants to retrieve candidates. Require separate evidence
   before accepting an identity link.
4. Represent date precision, uncertainty, approximation, and derivation
   independently. Keep the inputs and assumptions behind a calculation.
5. Distinguish the range in which an event occurred from the period over
   which an activity continued.
6. Preserve the original calendar and year convention where known. Record
   the basis for conversions and keep unresolved alternatives visible.
7. Associate place names and jurisdiction links with their periods of
   validity. Account for boundary changes when comparing locations.
8. Distinguish physical locations, civil and ecclesiastical jurisdictions,
   and the locations of archives that hold records.
9. Use local place identifiers and map external authority IDs separately.
10. Distinguish the subject of an event, those present, and any proxy.
11. Accommodate Latter-day Saint ordinance representations where authorized.
    Preserve their meaning separately from ordinary life events.
12. Treat FamilySearch ordinance access as a separate provider capability
    requiring its own permissions.
13. Keep AI research separate from human temple workflows. Enforce source
    restrictions before preparing any input for an assistant.
14. Carry historical context through identity matching, synchronization,
    and export. Disclose any interpretation or detail an exchange format
    cannot preserve.

## Consequences

Changing a calendar interpretation or a place match can change the search
results. Reevaluate affected comparisons without rewriting the source or
silently changing an accepted identity. A proxy ordinance after death
supplies no evidence of the subject's travel or survival.

This decision does not grant provider access. The schema, conversion
libraries, geographic authorities, and specific workflows remain open.

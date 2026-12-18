# Preserve relationship evidence and explain kinship

- Status: Accepted
- Date: 2026-12-18
- Research: [Relationships and kinship](../research/0009-relationships-and-kinship.md)
- Related: [Provider data](0002-provider-data.md), [identity](0003-reversible-identity.md),
  [historical context](0004-historical-context.md), and [temple workflows](0005-temple-workflows.md)

## Context

A record may name a grandchild without identifying the intervening parent.
Two researchers may describe the same family using different private
profiles. Both need to share evidence without inventing relationships
or exposing the private paths connecting them to a shared ancestor.

## Decision

1. Keep recorded relationship statements in their original context,
   independently of reconstructed paths and accepted conclusions.
2. Give relationships their own evidence, provenance, and revision history.
3. Describe each parent's roles independently. Allow multiple roles,
   changes over time, and unresolved meanings.
4. Represent partnerships independently of parenthood.
5. Record households as dated observations with membership, roles, and
   source references.
6. Distinguish family groupings, households, and collaboration groups.
7. Select permitted relationship types and directions for each question.
   Keep sealing-only links out of genealogical traversal.
8. Apply privacy, purpose, historical context, and evidence constraints
   before traversal. Keep competing hypotheses distinguishable.
9. Preserve multiple legitimate paths and pedigree collapse. Distinguish
   a repeated ancestor on another branch from a cycle on the current path.
10. Bound search work and disclose incomplete results without revealing
    hidden paths or counts.
11. Calculate descent-based kinship from paths that meet at a common
    ancestor without sharing an intervening person.
12. Derive localized relationship labels from explainable, directional
    paths. Preserve the steps even when no concise term fits.
13. Use a consistent explanation format in the UI and MCP. Authorize
    recipients and purposes independently and recheck affected results.
14. Distinguish contributor identity, login account, local person, and
    each external profile in its tree context.
15. Let relatives discover and share authorized contributions directly
    by author and branch without merging their trees. Preserve credit
    through import and review.

## Consequences

A household can support a research question while a parent remains
unknown. A shared ancestor can support multiple paths without duplicating
the person. A profile match grants no access. Collaboration transport,
storage, default search scopes, and exact limits remain open.

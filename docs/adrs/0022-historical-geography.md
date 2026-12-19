# Use historical geography to test movement and locate records

- Status: Accepted
- Date: 2026-12-18
- Research: [Historical geography](../research/0025-historical-geography.md)
- Related: [Identity](0003-reversible-identity.md), [historical context](0004-historical-context.md), [privacy](0008-authorization-and-privacy.md), [archival discovery](0017-archival-discovery.md) and [associations](0020-fan-cluster-research.md)

## Context

A fixed location in St. Martin Parish in 1860 was in Iberia Parish in
1870. That changes where to search. Establishing whether a family moved
requires evidence about the family.

## Decision

1. Preserve original place wording and roles. Link dated names, languages, alternatives and external identifiers to stable local places. Allow unmapped places.
2. Record the source, date range, method and precision of each location estimate. Distinguish representative points from buildings, parcels, streets and regions.
3. Resolve overlapping and disputed jurisdictions by date and purpose. Track gaps, predecessors, successors and the difference between proposed and effective boundaries.
4. Distinguish event jurisdiction, recording authority and current custodian. Suggest relevant collections with coverage and access limits. Record actual searches.
5. Cite map editions, sheets, regions, survey and revision dates, publication, scale, legend, original coordinate system and rights. Identify later annotations.
6. Preserve the original map alongside versioned alignments, control points, transformations and errors at independent landmarks. Reassess dependent interpretations after realignment.
7. Preserve original land descriptions independently of geometry. Retain survey systems, units, bearings, landmarks and neighbors. Show gaps when plotted boundaries fail to close.
8. Link parcel versions through subdivision, consolidation and renumbering. Track instruments, roles, interests, reservations, execution and recording dates. Show competing claims without making legal title determinations.
9. Evaluate ownership, taxation, tenancy, occupation, employment and residence separately. Treat adjacency and witnesses as leads.
10. Build individual timelines from dated observations. Distinguish presence, reported residence, origin, destination and proxy acts. Accommodate seasonal, repeated, return, involuntary and forced movement.
11. Require separate evidence for relocation, companions, route, transport and motive. Use historical infrastructure to test feasibility. Avoid assigning one person's journey to the household.
12. Support dated maps, side-by-side comparisons, adjustable overlays, parcel history and evidence links. Distinguish uncertainty and conjecture visually and in text. Default to unconnected observations.
13. Offer an equivalent keyboard-accessible chronology and place list, printable and usable on small screens without animation, color cues or map services.
14. Apply the same permissions in the interface, agents and MCP. Explain dated candidates, methods, sources, gaps and counterexamples. Agents propose searches and interpretations. Humans accept conclusions.
15. Apply privacy and redistribution rules before lookup, aggregation, rendering, caching and export. Protect living households, sensitive sites and restricted testimony.

## Ten safeguards

1. Propagate spatial and temporal uncertainty through distance, containment, comparisons and conclusions. Report candidates at boundaries. Never calculate precise travel from region labels.
2. Make place matches, merges and splits reversible. Preserve independent interpretations and flag dependent conclusions for review after corrections.
3. Track physical change separately from renaming and political change. Allow shifting rivers, coastlines, roads, submerged settlements and altered property boundaries.
4. Evaluate conflicting civil, church, tribal, judicial, census and land boundaries independently. Allow authorized historical ward, branch, stake, mission and temple districts. Location alone cannot establish affiliation.
5. Preserve historical, Indigenous, multilingual and disputed perspectives with attribution. Respect community protocols governing names, knowledge and restricted sites.
6. Trace derived maps, indexes and databases to their sources. Multiple representations of a deed do not independently corroborate it.
7. Raise explainable questions about inconsistent dates, travel, addresses and transactions. Retain alternatives and avoid automatic rejection.
8. Limit precision by audience. Test combined disclosures through relatives, parcels, routes, metadata, small counts, search, map bounds, external requests and generated summaries. Suppress unsafe details even for deceased subjects.
9. Preserve dataset versions, authorities, dates, coordinates, transformations, queries, distance methods, alternatives and coverage. Reassess affected results after updates without silently rewriting history.
10. Support varied jurisdiction structures, scripts, units, survey systems, sovereignty changes, international date line crossings and places without street addresses.

## Consequences

For the [optional map experience](../research/0076-release-review.md#3-bound-the-first-release-by-capability),
start with dated places, historical jurisdiction lookup, source-linked
coordinates, manual placement, timelines and basic interactive maps. Keep
core research usable offline without global downloads, paid services or
Oakoss infrastructure. Phase in overlays, parcels, migration comparisons,
regional downloads and advanced spatial analysis. Benchmark before choosing
GIS infrastructure. Providers and formats remain open.

Genetic geography, trip planning and homeland exploration remain possible
future uses outside this decision.

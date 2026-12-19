# Historical maps, land records and ancestral migration

- Added to Git: 2026-12-18
- Outcome: [Accepted with ten safeguards](../adrs/0022-historical-geography.md)
- Related: [Historical context](../adrs/0004-historical-context.md), [archival discovery](../adrs/0017-archival-discovery.md), [document intelligence](../adrs/0019-document-intelligence.md), [associations](../adrs/0020-fan-cluster-research.md) and [oral history](../adrs/0021-family-oral-history.md)

Start with two questions a family can answer from the same dated evidence.
Did the family move? Where should we look for the next record?
The answers may differ even when the house stayed put.

## A fixed point in Louisiana

I checked the [Newberry Louisiana KMZ download](https://publications.newberry.org/ahcb/downloads/states.html)
using an illustrative point at 91.82° W, 30.00° N. To repeat, open
LA_Historical_Parishes.kmz inside the Louisiana archive, test longitude
−91.82 and latitude 30.00 against each polygon exterior excluding holes,
then compare the matching versions with the event date.
The original download date and dataset revision were not recorded.
Retain the archive digest and release metadata on repetition.

On 19 December 2026 the [Atlas download page](https://publications.newberry.org/ahcb/downloads/states.html)
permitted lawful commercial and noncommercial reuse without library fees
and identified older notices bundled with some files as obsolete. Keep
the current terms and attribution with any dataset selected for distribution.
This check does not identify the revision used in the original exercise.

| Observation date | Containing parish | Matching version in the download |
| --- | --- | --- |
| 1 June 1860 | St. Martin | 15 April 1847 through 29 October 1868 |
| 1 June 1870 | Iberia | 30 October 1868 through 31 December 2000 |

Without dates the point matched six historical versions, including extinct
Attakapas. The [Louisiana chronology](https://publications.newberry.org/ahcb/documents/LA_Individual_County_Chronologies.htm)
dates Iberia's creation from parts of St. Martin and St. Mary to 30 October
1868. The layer's last date limits this check. It says nothing about
dissolution, present boundaries or the accuracy of a property line.

For a deed dated only “1868”, show both candidate jurisdictions and why.
Check the instrument and recording dates, predecessor indexes and current
custodian. A boundary change alone establishes neither movement nor
continuous residence. This exercise tested the published polygons only,
without family data or an application prototype.

## Four Families in Nashville

Suppose a grandchild recalls a grandfather's store on Market Street.
A cousin says he owned it. A directory lists him as a clerk on Second
Avenue. Preserve each account and ask which building, business and interest
each person meant.

1. Check the [street history](https://library.nashville.gov/blog/2021/02/market-2nd-ave-look-back-one-nashvilles-oldest-streets-part-2). Nashville passed the renaming bill in December 1904. Verify the block, cross streets and numbering before equating two addresses.
2. Follow the [Metro Archives directory guide](https://library.nashville.gov/metro-archives/explore-our-collections/research-your-old-house). Search by name for 1853–1909. Add street lookup from 1910. Separate employer, work address and home. An unavailable street index cannot support a negative finding.
3. Compare a fire insurance sheet with the block. Check the [Library of Congress guide](https://guides.loc.gov/fire-insurance-maps/sanborn-interpreting) for symbols and pasted corrections. A later correction may date only part of a sheet.
4. Seek a deed for the land, a lease for tenancy and business records for a proprietor. Check the parties, legal description, dates and interest conveyed. A clerk could also have owned the property. Leave both questions open until supported.

## Accepted principles

1. Preserve the original place wording and event role. Link candidate places to stable local identifiers with dated names, languages, external references, evidence and alternatives. Allow unmapped places.
2. Give each location estimate its own source, method, time range and precision. Distinguish a building, parcel, street segment, district and representative point. A parish label pin cannot become a home address.
3. Resolve civil, ecclesiastical, tribal, judicial, land and census areas independently by date and purpose. Permit overlap, dispute, gaps, predecessor and successor relationships. Distinguish a proposed boundary from one in force.
4. Separate event jurisdiction, recording authority and present custodian. Suggest specific record series with dates, coverage, known losses and access conditions. Record what was actually searched.
5. Cite maps as source editions. Keep survey, revision and publication dates, sheet, scale, legend, image region, rights and original coordinate system. Distinguish features drawn on a map from later annotations.
6. Preserve alignment as a reproducible interpretation. Store control points, transformation, errors at independent landmarks and uncertain areas. Offer the original sheet alongside the overlay. Reassess dependent matches after realignment.
7. Model land descriptions independently of mapped parcels. Retain original units, bearings, monuments, waterways, neighbors, lots, blocks, survey numbers and township, range, section and meridian where applicable. Show gaps in a plotted description without forcing it closed.
8. Link parcel versions across subdivisions, consolidations and renumbering. Keep instruments, parties, roles, fractional interests, reservations, execution and recording dates distinct. Expose gaps and competing claims in the chain. Avoid legal title determinations.
9. Evaluate ownership, taxation, tenancy, occupation, employment and residence separately. Track witnesses and adjoining owners as research leads. A shared boundary alone establishes no relationship.
10. Build individual timelines from dated observations. Separate physical presence, reported residence, origin, destination and proxy acts. Allow seasonal, repeated, return, involuntary and forced movements. Preserve the source's account of agency and uncertainty.
11. Require separate support for a relocation, travel companions, route, transport and motive. Compare period roads, waterways, railways and barriers as feasibility checks. Show alternative explanations and missing intervals. Never impute a household head's journey to everyone.
12. Let researchers compare then and now with a date selector, side-by-side sheets, adjustable opacity, parcel history and evidence links. Use distinct symbols and labels for observations, uncertain areas and conjecture. Default to unconnected observations.
13. Provide an equivalent keyboard-accessible chronology and place list with text descriptions, date ranges, sources and unresolved questions. Support printing and small screens without animation, color dependence or a map service.
14. Give the interface, agents and MCP the same permission-filtered queries. Return dated candidates, supporting sources, spatial method, coverage limits and counterexamples. Let agents propose searches and interpretations. Require human acceptance for historical conclusions.
15. Protect locations before lookup, aggregation, rendering, caching and export. Restrict living households, sensitive sites and testimony. Check whether a route, neighboring parcel, caption, image metadata or small count reveals a hidden place. Omit unsafe detail and honor layer redistribution terms.

## Candidate implementation and limits

- **First useful slice.** Keep dated observations, a place list, optional coordinates, source links and a local boundary comparison. Filter by date and bounding box in ordinary SQL, then check actual geometry including holes. Report edge cases and uncertain footprints as candidates. Measure on SQLite and D1 before choosing a spatial index. No dedicated GIS service required for this experiment.
- **Optional maps.** Evaluate [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/) with licensed regional [PMTiles](https://docs.protomaps.com/pmtiles/) archives. Their read-only design suits basemaps. Keep editable family evidence separate. Account for range requests, storage and bandwidth. Bundle styles, fonts and icons locally where permitted. A remote tile request can disclose the area being viewed.
- **Provider boundaries.** The [OSM tile policy](https://operations.osmfoundation.org/policies/tiles/) prohibits offline bulk use of its standard tile service. [Public Nominatim](https://operations.osmfoundation.org/policies/nominatim/) excludes confidential queries and client autocomplete. Default to local place search and manual placement. Keep third-party network requests off for private work.
- **Exchange.** Use [GeoJSON](https://www.rfc-editor.org/rfc/rfc7946) in longitude, latitude order for permitted display copies. Evaluate [GeoPackage](https://www.geopackage.org/) for offline GIS exchange. Carry citations, original coordinates, time ranges, restrictions and uncertainty alongside features. Verify the recipient can interpret them.
- **Later overlays.** Explore [USGS historical topographic sheets](https://www.usgs.gov/programs/national-geospatial-program/topographic-maps) for terrain and transport, and [Allmaps](https://allmaps.org/) with the [IIIF georeference extension](https://iiif.io/api/extension/georef/) for reusable image alignment. Defer automatic deed plotting and route reconstruction until tested against known examples.

## Land research across collections

For Louisiana, start with [State Land Office historical records](https://doa.la.gov/doa/osl/document-access/)
and its [genealogical guide](https://doa.la.gov/media/tuudzphu/louisiana_state_historical_land_records_and_their_relevance_to_genealogists.pdf).
Follow tract book references to surveys, grants, claims and patents. Preserve
earlier colonial descriptions when linking a later confirmation.
For federal public land, consult [National Archives land entry files](https://www.archives.gov/research/land/land-records).
Follow subsequent private conveyances through the appropriate local records.
Do not assume every parcel began with a federal entry.

## Implementation checks

- Replay Louisiana across the change, with an uncertain year, a point on a boundary and a date outside coverage. Never infer a move from the parish name.
- Replay Nashville with a street rename, a renumbered block and two people of the same name. Require independent support for identity and ownership.
- Split a tract between heirs and sell one undivided interest. Preserve the earlier tract and avoid drawing an invented division for the fractional sale.
- Compare a documented departure with two possible destinations. Remove a shared source and check which conclusions still have independent support.
- Restrict one interview segment. Verify its location cannot be recovered from map bounds, search, accessible text, agent responses, exports or cached views.
- Disable the network. Check that the family can still inspect permitted evidence, understand uncertainties and identify the next repository.

These checks remain proposed. Provider selection, regional coverage,
operating costs and delivery of advanced GIS remain open. The [initial inventory](0076-release-review.md#3-bound-the-first-release-by-capability) includes optional dated places and basic maps.

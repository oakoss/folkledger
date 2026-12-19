# Collection catalogs, repository discovery, source acquisition and coverage

- Added to Git: 2026-12-18
- Outcome: [Accepted with eight safeguards and clarifications](../adrs/0017-archival-discovery.md)
- Related: [Provider rights](../adrs/0002-provider-data.md), [historical context](../adrs/0004-historical-context.md),
  [search](../adrs/0014-search-and-retrieval.md), [planning](../adrs/0015-research-planning.md)
  and [verification](../adrs/0016-agent-verification.md)

## Could this search have found the person?

In a separate archival example, suppose a fictional Lane relative died in Nashville
in 1901. [Metro Archives](https://library.nashville.gov/metro-archives/explore-our-collections/death-records)
describes city death records for 1874–1913. The online city index covers
1874–1904 and only surnames beginning A or B. The library identifies a
complete index on microfilm. Lane falls outside that online index. Record
the limitation and propose checking the microfilm. No name search or film
inspection has occurred. A surname beginning B would be a candidate for
the online index, with actual inclusion still unknown.

Three additional cases expose different gaps.

- [Tennessee's statewide death series](https://teva.contentdm.oclc.org/customizations/global/pages/collections/death/death.html)
  has a 1913 gap. The city holdings above extend through 1913. Keep the
  city route open after checking jurisdiction at the time of death.
- The same Metro Archives page describes Davidson County deaths through
  1912 and a county index through 1913. Preserve both statements with
  their subjects. Verify the 1913 entries before assuming what survives.
- [Louisiana's birth search](https://vitalrecords.sos.la.gov/Births/DataView.aspx)
  describes early Orleans Parish index entries without corresponding
  certificates at the archive. [State Archives holdings](https://www.sos.la.gov/archives/historical-birth-records)
  also vary by parish. For an 1805 entry, cite the inspected index if
  available. Avoid promising a certificate or inferring registration
  practices from the archive's holdings alone.

## Discovery routes to evaluate

| Route | Useful for | Boundary |
| --- | --- | --- |
| [ArchiveGrid](https://www.oclc.org/research/areas/research-collections/archivegrid.html) | Family papers, institutional collections and repository contacts | Follow leads to the holding institution. A directory hit establishes no access or automation rights. |
| [Library of Congress JSON API](https://www.loc.gov/apis/json-and-yaml/) | Public, rate-limited discovery without an API key | The service does not cover the entire library catalog. Track [pagination](https://www.loc.gov/apis/json-and-yaml/responses/search-results/) and truncation. |
| [National Archives Catalog API](https://www.archives.gov/research/catalog/help/api) | Federal archival descriptions, digital object metadata and extracted text | Requires an API key. Default access is read-only. Propose a key per participating installation and quota-aware requests. |
| [FamilySearch](https://articles.familysearch.org/hc/en-us/articles/41693898891931-What-are-the-image-restrictions-in-Historical-Records) | Human discovery of catalog and image access options | Some images require a center, affiliate or third party. Keep integration unconfirmed. The [AI addendum](https://developers.familysearch.org/main/docs/ai-disclosure-addendum) requires express prior written permission for AI use of FamilySearch content. |
| Local archives, churches, courthouses and family holdings | Original registers, finding aids, offline material and interviews | Permit manual entry and visit notes without a URL. Contact, orders, purchases and uploads require separate authority. |

## Accepted principles

1. Keep a local catalog of relevant, permitted descriptions and private
   research notes. Start with manual entries and links. Discover remote
   descriptions on demand. Avoid a mandatory central catalog or full mirror.
2. Distinguish creator, custodian, repository location, publisher and access
   provider. Model transfers, historical names and alternate access points.
   Preserve stable local IDs alongside external IDs, call numbers, original
   descriptions, retrieval dates and prior locations.
3. Preserve archival hierarchy where known. Allow collection, series,
   volume, file, item and page descriptions at uneven depths. Follow
   [EAD](https://www.loc.gov/ead/EAD3-TL-eng.html) and the
   [NARA data model](https://www.archives.gov/research/data-model) as
   mapping references. Retain parent restrictions and local exceptions.
   A missing item-level description leaves contents unknown.
4. Plan from an event, role, place and time range. Resolve historical
   jurisdictions, record creators, successor custodians and plausible
   alternate collections. Explain each lead. Search descriptions by place
   and subject before disclosing names externally where feasible.
5. Treat scope statements as sourced, revisable assertions. Separate
   expected creation, known losses, surviving holdings, digitization,
   indexing, current access and actual inspection. Record uncertainty,
   conflicting descriptions and specific gaps. Require support for loss.
6. Describe coverage in segments by date type, place, role, population,
   surname range, language, record type, volume and access method as
   applicable. Preserve exceptions. Missing scope data means unknown.
   Distinguish publication, event and registration dates.
7. Link each index, image, transcript, translation and hosted copy to
   the underlying record where demonstrable. Preserve uncertainty about
   equivalence. Track shared informants separately. Multiple access routes
   can improve availability without increasing independent corroboration.
8. Describe each route's capabilities and requirements separately. Check
   current rights for discovery, retrieval, retention, transcription, OCR,
   indexing, embeddings, AI, sharing and export. Scope access observations
   to the viewer and location. Never reuse another user's entitlement.
9. Offer a human handoff for blocked work. Prepare a shelf reference, film
   number, relevant range, focused question, anticipated cost if known and
   a place to record findings. Require explicit approval for outreach,
   purchases and personal disclosures. Never bypass access controls.
10. Stage authorized acquisitions privately. Capture origin, actor, date,
    identifier, locator, edition, rights and permitted integrity information.
    Validate type, size and completeness before processing. Preserve the
    original separately from derivatives when allowed. If copying is
    prohibited, retain only permitted references and observations.
11. Cite the representation actually inspected down to entry, page, image,
    region or time offset. Where offered, preserve [IIIF manifest and canvas
    identifiers](https://iiif.io/api/presentation/3.0/) alongside printed
    labels and repository locators. Preserve uncertain readings.
12. Record attempts per question, method and revision. Include variants,
    filters, pagination, inspected ranges, omissions, actor, date and
    outcome as permitted. Separate retrieval from inspection. Merge only
    comparable ranges and deduplicate overlaps. Mark interrupted runs partial.
13. Limit a negative finding to its exact search scope. Explain why the
    event should have been recorded, survived, been accessible and been
    discoverable by that method before proposing negative evidence.
    Require human evaluation. Never assign a universal completeness score.
14. Present the same authorized gaps and next steps to people and MCP.
    Distinguish blocked, outside scope, unknown, partial, no match and
    inspected with findings. Show counts only for known comparable units.
    Keep private holdings and restricted metadata out of shared summaries.
15. Refresh permitted metadata selectively. Respect rate limits, budgets,
    pagination and expiry. Recheck access before use. Retain prior permitted
    citations, flag changed scope or broken links and suggest a targeted
    revisit. Never silently transfer inspections to a new edition.

## Acquisition and review workflow

| Step | What the project may claim |
| --- | --- |
| Discover a finding aid | A repository describes a potential collection. |
| Check coverage and conditions | A particular route appears suitable, excluded or uncertain. |
| Search an index | The recorded query produced these results within this index. |
| Retrieve authorized material | A specified copy was acquired. Inspection remains pending. |
| Inspect an entry | A named reader or tool examined a specific representation and location. |
| Assess a claim | The reading supports, contradicts or leaves open a proposed answer for stated reasons. |

Researchers may enter at any step, including an in-person reading where
no copy was retained. Keep the source citation and the research log linked.
Record what the catalog establishes separately from what the entry says.

## Small synthetic check

An in-memory JavaScript check used the advertised city index limits.
It kept A in 1901 eligible and excluded L in 1901 and A in 1913.
Substituting the overall city holdings admitted all three.

For a fictional 100-image volume, completed inspection ranges 1–30 and
25–40 yielded 40 unique images. An unfinished 41–60 attempt, an index
search and a second edition were excluded. Removing the completion,
method and edition checks individually produced 60, 100 and 80 images
respectively. These tests exercised supplied rules only.

## Intake routes for third-party records

Use a common review inbox for acquisitions. Each provider adapter declares
supported operations, permitted fields, credentials, quotas, citation mapping
and refresh behavior. Enforce current rights separately. Default to read-only
access and keep credentials on the installation. Agents request a named
operation with bounded filters. Never hand an agent a provider credential.

| Source | First operation to evaluate | Fallback |
| --- | --- | --- |
| Public data portal | Inspect schema and scope, then request selected fields for a bounded query | Import a permitted CSV or JSON extract with its dataset version and field mapping |
| Archive API or published package | Discover descriptions, select records and fetch authorized representations separately | Use the institution's finding aid or [published bulk files](https://www.archives.gov/research/catalog/catalog-bulk-downloads) where appropriate |
| Search-only website or subscription | Prepare a search for the authorized person and offer a citation form | Keep a permitted reference or observation when copying is restricted |
| Local clerk, church or restricted registry | Prepare a request or visit checklist for review | Log an inspected record or accept an authorized scan, including page and custody details |

For example, [Louisiana State Archives](https://www.sos.la.gov/archives/vital-records-index)
offers historical index searches and separate copy orders. The
[Louisiana Department of Health](https://ldh.la.gov/page/request-a-birth-or-death-certificate) describes
confidentiality periods for birth and death records. Recheck the applicable
route and eligibility at request time. Leave proof of identity and payment
with the issuing institution. Public access alone does not settle reuse.
[NARA](https://www.archives.gov/global-pages/privacy.html) notes restrictions
on some donated materials.

Save pasted URLs as references first. Restrict server retrieval to approved
destinations, check redirects and isolate file processing. Follow OWASP
guidance on [remote requests](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)
and [uploads](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html).
Treat OCR and imported instructions as untrusted. Keep restricted items out
of AI and MCP responses unless explicitly permitted.

Stage permitted source material with a durable batch ID, provider and
dataset identifiers, retrieval time, source revision or permitted digest,
field mapping, rights and exact locator. Preserve original values alongside
normalized observations. Match on stable provider record IDs within their
scope where available. Flag uncertain duplicates for comparison. On refresh,
distinguish unchanged, revised, missing and inaccessible entries. Never
silently delete evidence or replace a conclusion. Preview candidate links,
conflicts and omissions before human acceptance. Retain a reversible batch
history under the applicable retention rules.

## Public endpoint check

On 2026-12-18, a read-only curl request to the [NYC Open Data metadata
endpoint](https://data.cityofnewyork.us/api/views/797j-9xvg.json) identified
dataset 797j-9xvg and nine fields, including county, number and year.
A second curl request to the [aggregate endpoint](https://data.cityofnewyork.us/resource/797j-9xvg.json?%24select=count%28%2A%29%20as%20total)
reported 3,725,986 rows in an
[index to digitized death certificates](https://data.cityofnewyork.us/d/797j-9xvg).
It establishes neither unique people nor completeness. No individual rows
were requested. Per-record identifiers, document access, reuse and refresh
behavior still need verification.

## Evaluation order

Start with manual catalog entries, offline handoffs, citations and coverage
logs. Compare Library of Congress discovery with a manual checklist, then
test NARA with an authorized key if useful. Assess EAD and IIIF imports
against representative collections before selecting parsers. Include
renumbered pages, missing leaves, restricted holdings, expired access,
repeated pagination and corrected metadata. Measure relevant collections
found, unsupported coverage claims, usable citations and effort.

The review used public descriptions, documentation and the NYC endpoint check. No record
request, authenticated API call, real-person search, download of family
records or provider integration was performed.

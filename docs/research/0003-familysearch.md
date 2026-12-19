# FamilySearch eligibility and integration

- Date: 2026-12-18
- Status: Provider eligibility remains unresolved.
- Related: [Provider data and synchronization](../adrs/0002-provider-data.md)

## Question

Could a free, open-source application distributed for Docker and Cloudflare obtain official access while supporting MCP?

## Findings

**Eligibility remains unresolved.** Oakoss is a GitHub organization. The [application](https://www.familysearch.org/innovate/apply) excludes individual personal use. The [review process](https://developers.familysearch.org/main/docs/compatibility-review-process) specifies a registered business or nonprofit for verification and gallery listing. It also evaluates distribution and contributions. An [administrator's reply about local MCP](https://developers.familysearch.org/main/discuss/6aab4fc27939b31f25e86edb) raises further concerns about open-source and MCP proposals. Seek a written answer for this specific product.

**AI disclosure and input permission are separate.** The [AI addendum](https://developers.familysearch.org/main/docs/ai-disclosure-addendum) requires express prior written permission for AI use of FamilySearch content. Disclosure alone does not grant it. Keep that content out of AI inputs, including MCP results and derived summaries, absent permission. Separately establish which AI-assisted contributions FamilySearch would accept.

**Self-hosting affects authentication.** FamilySearch requires [registered OAuth redirects](https://developers.familysearch.org/main/docs/authorization-code-flow). How independent installations could register their domains remains open. Avoid assuming a shared secret or an Oakoss-hosted callback service.

**Access is capability-specific.** The [compatibility checklist](https://developers.familysearch.org/main/docs/compatibility-checklist) separates reads, source contributions, adding people, and full tree edits. Record hints do not supply general historical record search. Keep discovery providers independent of tree synchronization.

## Temple ordinances

See [Temple and family history workflows](0008-temple-and-family-history.md)
for a comparison of existing tools and a proposed research handoff.

Member access through FamilySearch and third-party API authorization are
separate. The [ordinance compatibility checklist](https://developers.familysearch.org/main/docs/compatibility-checklist)
lists read and tree-write compatibility and a signed ordinance addendum
for standard ordinance read access. It also says new scanning, capture,
and reporting approvals are suspended. Limited reads may be considered
case by case. The listed write features do not establish availability.

For now, help researchers verify relationships, compare possible duplicates,
and prepare citations from authorized material. Direct users to
[FamilySearch for reservations](https://articles.familysearch.org/hc/en-us/articles/57925750227099-How-do-I-request-or-reserve-temple-ordinances-in-Family-Tree)
and [Ordinances Ready](https://www.familysearch.org/en/church/ordinances-ready).
Leave permission and eligibility determinations there, including the
[110-year guidance](https://articles.familysearch.org/hc/en-us/articles/41614394633755-How-do-I-request-ordinances-for-an-ancestor-who-was-born-in-the-last-110-years).
Avoid generating ordinance status lists or inferring availability.

The [data security practices](https://developers.familysearch.org/main/docs/compatibility-review-process#data-security-practices)
distinguish permitted identifiers and limited boolean caching from the
underlying ordinance data. They require session permission checks for
display of those flags. Do not assume permission to retain, export,
share, or send these data to AI. A proxy ordinance cannot establish
[historical presence](0007-historical-context.md).

Open question for Developer Support: would a human viewing one selected
person qualify for limited read access in an independently hosted app
with MCP isolated from provider data? Ask which prerequisites apply.

## Recommendation

Develop against synthetic fixtures. If eligible, investigate human-facing reads and source attachment first. Verify allowed retention, session limits, and [conditional updates](https://developers.familysearch.org/main/docs/caching) before implementing synchronization. Recheck the applicable terms before any live integration.

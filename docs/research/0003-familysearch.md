# FamilySearch eligibility and integration

- Date: 2026-12-18
- Related: [Provider data and synchronization](../adrs/0002-provider-data.md)

## Question

Could a free, open-source application distributed for Docker and Cloudflare obtain official access while supporting MCP?

## Findings

**Eligibility remains unresolved.** Oakoss is a GitHub organization. The [application](https://www.familysearch.org/innovate/apply) excludes individual personal use. The [review process](https://developers.familysearch.org/main/docs/compatibility-review-process) specifies a registered business or nonprofit for verification and gallery listing. It also evaluates distribution and contributions. An [administrator's reply about local MCP](https://developers.familysearch.org/main/discuss/6aab4fc27939b31f25e86edb) raises further concerns about open-source and MCP proposals. Seek a written answer for this specific product.

**AI disclosure and input permission are separate.** The [AI addendum](https://developers.familysearch.org/main/docs/ai-disclosure-addendum) requires express prior written permission for AI use of FamilySearch content. Disclosure alone does not grant it. Keep that content out of AI inputs, including MCP results and derived summaries, absent permission. Separately establish which AI-assisted contributions FamilySearch would accept.

**Self-hosting affects authentication.** FamilySearch requires [registered OAuth redirects](https://developers.familysearch.org/main/docs/authorization-code-flow). How independent installations could register their domains remains open. Avoid assuming a shared secret or an Oakoss-hosted callback service.

**Access is capability-specific.** The [compatibility checklist](https://developers.familysearch.org/main/docs/compatibility-checklist) separates reads, source contributions, adding people, and full tree edits. Record hints do not supply general historical record search. Keep discovery providers independent of tree synchronization.

## Recommendation

Develop against synthetic fixtures. If eligible, investigate human-facing reads and source attachment first. Verify allowed retention, session limits, and [conditional updates](https://developers.familysearch.org/main/docs/caching) before implementing synchronization. Recheck the applicable terms before any live integration.

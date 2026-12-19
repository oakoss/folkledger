# Historical context, social history and evidence-backed family stories

- Added to Git: 2026-12-18
- Outcome: [Accepted with ten safeguards](../adrs/0023-family-storytelling.md)
- Related: [Research and review](../adrs/0001-research-and-review.md), [verification](../adrs/0016-agent-verification.md), [oral history](../adrs/0021-family-oral-history.md) and [historical geography](../adrs/0022-historical-geography.md)

What changed in an ancestor's world? What evidence connects that change
to this person? Give readers access to both answers, even when the second
is still an open question.

## Two examples to design around

### Four Families in Nashville

Assume a fictional directory entry calls a worker a clerk and a 1910 census
entry calls him a salesman. For this example, assume the identity match
has already been reviewed. A family edition could read as follows.

> The directory calls him a clerk. In the 1910 census he appears as a
> salesman. The difference may tell us more about how the census was
> taken than about a change in his work. Census takers were asked to
> describe what people actually did in a store. We still don't know
> whether he owned any part of the business.

The first two sentences need links to the actual entries in a real story.
The interpretation depends on both entries and [paragraph 164 of the 1910
enumerator instructions](https://www2.census.gov/prod2/decennial/documents/1910InstructionstoEnumerators.pdf#page=18).
The guidance encouraged a specific job title for a worker primarily selling
goods. It cannot establish that an individual enumerator followed the rule.
Check employer, industry, address and neighboring years. Keep the cousin's
recollection about ownership separate and seek business records.

This makes everyday work a useful entry point into social history.
The next questions might concern working hours, who else earned wages
in the household and which shops served the block. A trade advertisement
can illustrate what a merchant offered. It cannot establish what a family bought.

### Louisiana in May 1927

[64 Parishes](https://64parishes.org/entry/great-flood-of-1927) describes
flooding at Arnaudville on May 19 and at Breaux Bridge and St. Martinville
two days later. Consider a hypothetical household recorded in Breaux
Bridge in 1920 and somewhere else in 1930.

| Available evidence | Defensible wording or action |
| --- | --- |
| Regional history alone | Show the flood on the community timeline. |
| Two household entries a decade apart | Ask where the family lived in May 1927. Keep the flood separate from the reason for moving. |
| A dated relief register with a matching name | Verify identity, location, role and what the register actually recorded. |
| Verified aid entry for one member | Describe the listed assistance for that member. Leave the experiences of other relatives open. |
| A later interview attributing the move to flooding | Attribute the explanation to the speaker, check firsthand knowledge and compare the chronology with other evidence. |

A heading such as “Driven from home” makes a causal claim even when
the paragraph beneath it is carefully qualified. Review the entire
presentation, including nearby photographs, captions and map sequences.

## Lessons from existing practice

- [FamilySearch's timeline](https://articles.familysearch.org/hc/en-us/articles/41643550165659-How-do-I-find-the-timeline-and-map-in-Family-Tree) offers historical events alongside life events. Its help article describes random selection. Let families see why a particular event was suggested and hide unrelated context.
- The [American Historical Association's standards](https://www.historians.org/resource/statement-on-standards-of-professional-conduct/) emphasize evidence integrity and fair treatment of conflicting interpretations. Keep contrary evidence visible in research review and preserve material qualifications in shorter editions.
- The [Oral History Association](https://oralhistory.org/best-practices/) emphasizes narrator participation and contextual research. Keep permission to quote distinct from permission to retain an interview.
- [Chronicling America](https://guides.loc.gov/chronicling-america/about-the-collection) contains selected newspaper pages. Check which communities, languages, titles and dates are represented before interpreting silence. Inspect the page around a search hit.

## Accepted principles

1. Model a historical event or longer social change independently of any family. Cite its descriptions, time ranges, geographic reach, affected groups and competing interpretations. Support local events and gradual changes alongside major milestones.
2. Give each proposed connection to a person, household or community its own evidence and review. Distinguish relevance, presence, participation, impact and causation. One does not automatically establish the next.
3. Use dated places, roles, occupations, institutions and research questions to suggest context. Explain matches and gaps. Allow dismissal, manual curation and an empty result. Never turn a suggestion into a tree event automatically.
4. Cover ordinary life through work, schooling, housing, food, worship, recreation, transportation, health and mutual aid. Let families choose themes. Avoid inferring beliefs, wealth, literacy or habits from group membership.
5. Preserve the original meaning of historical categories. For statistics, keep the population, denominator, units, year, boundary and collection method. Separate legislation, local implementation and individual experience.
6. Record whose perspective survives, why a source was created and who may be missing. Seek community accounts alongside official records. Name coercion when supported and distinguish historical terminology from editorial description.
7. Anchor each factual assertion, including parts of a sentence, to inspectable evidence or an accepted argument. Identify observations, attributed testimony, interpretations, disputed accounts and unanswered questions. Keep transitions readable.
8. Preserve quotation boundaries, speaker, source language, translation and permitted edits. Never invent dialogue, private thoughts, sensory details, motives or first-person testimony. Identify illustrative images and reconstructions.
9. Keep narrative drafts separate from evidence and tree conclusions. Trace reimported books, generated summaries and copied articles to their origins. Evaluate genuinely new testimony within a derivative work separately.
10. Let families write manually or invite bounded assistance. Agents may retrieve permitted material, propose an outline, draft and identify gaps. Record contributions and preserve human edits. Never require an AI provider to read or write a story.
11. Verify each assertion against what its sources actually support. Include a separate review for contrary evidence, identity, chronology, implied causation and misleading juxtaposition. Require explicit human approval for each released edition and audience.
12. Offer a readable story, an optional parallel community timeline and an evidence view. Make sources and uncertainties accessible by keyboard, in print and without a map. Support multiple languages and reading levels without losing attribution or qualifications.
13. Support competing family accounts, attributed corrections and version history. When an identity, date, translation or source changes, flag affected passages and editions. Show proposed revisions for review and preserve prior versions only as permitted.
14. Check authorization for the intended audience before retrieval, drafting, processing, preview, publication and export. Review combined disclosures, citations and media. Withhold or rewrite unsupported passages if necessary evidence cannot be shared safely.
15. Preserve an approved edition independently of the application with readable text, stable references, permitted media, credits, revision date and correction history. Respect withdrawal and retention limits. Explain limits on recalling distributed copies.

## A practical first workflow

1. A relative chooses a question and audience. Assemble a small set of authorized family records and contextual sources. Use existing collection adapters and manual citations.
2. Present proposed context with the matching time, place or topic and the missing link. Use the existing search system for discovery. A similarity score says nothing about historical truth.
3. Draft one short story. In the evidence view, select a sentence to see its source passages, the author's reasoning, alternative readings and outstanding questions. A single source may support many passages and one passage may need several sources.
4. A reviewer checks support and offers edits. Return unresolved discoveries to the research project. An MCP client may propose revisions under the same permissions as the editor.
5. Preview exactly what a recipient can see. Release only the approved revision. Keep readable endnotes and permitted context available offline.

Start with one short, manually editable story and an optional assisted draft.
Reuse the existing evidence, rights, search, review and export architecture.
Defer a global event catalog, automated biographies, book production and
multimedia presentations until the smaller workflow earns trust.

## Evaluation before implementation

- Replace the hypothetical Nashville explanation with a promotion claim. The verifier should flag it even with a valid citation to the census instructions.
- Remove the 1927 relief entry. The community history should remain while its unsupported personal connection is withdrawn from the draft.
- Substitute a syndicated reprint for independent corroboration. The evidence count should reflect the shared origin.
- Shorten a disputed account for a younger reader. Preserve attribution and uncertainty. Check the heading and image caption too.
- Split a mistaken identity or restrict an interview. Find affected stories, prevent stale releases and verify the recipient copy has no restricted snippets or revealing citations.
- Ask a relative reading offline to distinguish what happened in town, what happened to the family and what remains unknown. Check whether they can locate the evidence for each answer.

These are proposed evaluation scenarios. The examples use hypothetical family
records. No narrative generator, verifier or release workflow has been tested.

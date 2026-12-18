# Temple and family history workflows

- Date: 2026-12-18
- Outcome: [Accepted with six safeguards](../adrs/0005-temple-workflows.md)
- Related: [Provider approval](0003-familysearch.md),
  [identity](../adrs/0003-reversible-identity.md), and
  [event roles](../adrs/0004-historical-context.md)

## Question

How can a researcher establish who a relative was and how they are
connected before continuing in FamilySearch?

## Two starting points

**Preparing for a temple visit.** Start in
[Ordinances Ready](https://www.familysearch.org/en/church/ordinances-ready).
FamilySearch can draw from personal reservations, family groups, and
[names shared with the temple](https://articles.familysearch.org/hc/en-us/articles/41077112028059-Where-does-Ordinances-Ready-get-names).
A name on the list need not be a relative. The
[person and relationship views](https://articles.familysearch.org/hc/en-us/articles/40893029752219-How-do-I-find-family-names-for-the-temple-with-Ordinances-Ready)
help a member learn about a person. Never infer kinship from the selection.

**Researching a particular family.** Start with a documented ancestor,
follow a sibling or descendant branch, and investigate one uncertain
connection. The useful local output is an explanation of the relationship,
the records supporting it, and what a human still needs to check.

## What existing applications teach us

This comparison uses public documentation and the
[FamilySearch Solutions Gallery](https://www.familysearch.org/is/innovate/solutions-gallery/).
It does not verify authenticated behavior or establish which API permissions
each publisher holds.

| Application | Documented workflow | Local design lesson |
| --- | --- | --- |
| [Puzzilla](https://puzzilla.org/) | Explore descendants to spot incomplete branches. | Make a gap selectable as a research question. A branch ending on screen does not prove there were no children. |
| [Goldie May](https://www.goldiemay.com/) | Log successful and unsuccessful searches and compare timelines. | Let the next person resume where the search stopped. Record collection coverage and name variants. |
| [RootsMagic](https://help.rootsmagic.com/RM12/familysearch-person-tools.html) | Find matches, compare linked profiles, then choose what to share. | Keep identifying a person separate from transferring a fact. |
| [Ancestral Quest](https://www.ancquest.com/t_t24.htm) | Choose a root person, show relationships, and limit a review to one branch. | Explain the path from a chosen person and let researchers narrow the scope. |
| Take A Name (gallery description) | Offers a short route from finding names to checking ordinance readiness. | Offer one clear next step. Leave ordinance checks to FamilySearch. |

## Proposed workflow without an API key

1. Select a starting person and branch in the local tree. Show the
   relationship path with evidence for each link. Mark disputed steps
   and explain when the path cannot be established.
2. Ask the assistant to investigate one weak link using authorized sources.
   Preserve unsuccessful searches and plausible alternative people.
3. Compare possible duplicates across different roles and life stages.
   Show what supports and what contradicts each candidate. Let the
   researcher defer, confirm distinct people, or review a proposed link.
4. Present the cited conclusion, unresolved issues, and proposed local
   changes. Accepting these changes does not publish them.
5. Offer a separate action to open FamilySearch without sending a name,
   tree, or research notes. The member checks the live tree, permissions,
   duplicate candidates, and available actions there. A local review may
   be complete while an external question remains unresolved.

## Cases that should change the result

- **A documented cousin with an approximate birth year.** Explain the
  relationship and preserve the date uncertainty. Never turn a date estimate
  into a countdown or an indication that permission is unnecessary. The
  [General Handbook, sections 28.1 and 28.3](https://www.churchofjesuschrist.org/study/manual/general-handbook/28?lang=eng)
  distinguishes submitting a relative's name from the timing, permission,
  and special circumstances that may apply.
- **Two incomplete profiles.** A fictional baptism identifies Marie's
  parents. A marriage identifies her spouse but omits her parents.
  Search for a third record connecting the households before joining them.
  FamilySearch explains why [duplicate checks still matter](https://articles.familysearch.org/hc/en-us/articles/41368892702107-Do-I-still-need-to-check-for-duplicates-if-the-temple-icon-is-green)
  even when its interface shows an ordinance as available.
- **Sealing-only relationship.** Some [historical sealings](https://articles.familysearch.org/hc/en-us/articles/41739398555547-Sealing-only-relationships)
  joined people with no family relationship in life. Do not create a
  genealogical parent or spouse link from that record alone.
- **Changed identity.** If a reviewed link is later withdrawn, flag the
  affected relationship path and any prepared comparison for fresh review.
  Preserve the original records and unrelated work.
- **Restricted evidence.** If the only connecting record is unavailable
  to the assistant, let it report that the permitted evidence is insufficient.
  Do not reveal private relatives, restricted clues, or ordinance status.

## Integration boundary

FamilySearch's [compatibility checklist](https://developers.familysearch.org/main/docs/compatibility-checklist)
includes analysis of FamilySearch person information for temple preparation
under Ordinance Read. Even a report based only on names, relationships, and
sources can raise this question. Before using FamilySearch data for that
purpose, confirm the proposed use with FamilySearch. A local copy retains
its provenance. [AI use](https://developers.familysearch.org/main/docs/ai-disclosure-addendum)
requires separate prior written permission for FamilySearch content.

The checklist still lists a suspension covering new ordinance scanning, capture, and
reporting applications. Limited read requests may be considered. Ask
whether a user-initiated single-person view is eligible before designing
one. Keep reservations, cards, sharing, and eligibility decisions in
FamilySearch. Do not infer or mirror ordinance status through MCP.

Test local review with only stored, permitted records and no provider
connection. Measure whether researchers can explain the relationship, find the
supporting records, and notice an unresolved match before proceeding.

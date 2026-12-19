# Relationships, households, family groups, and kinship

- Added to Git: 2026-12-18
- Outcome: [Accepted](../adrs/0006-relationships-and-kinship.md)
- Related: [Identity](../adrs/0003-reversible-identity.md),
  [historical context](../adrs/0004-historical-context.md), and
  [temple workflows](../adrs/0005-temple-workflows.md)

## What can a researcher conclude?

Imagine a census listing Ada as head, Ben as her son, Cara as her
granddaughter, and Dan as a boarder. The
[1900 US instructions, paragraphs 106 and 125](https://usa.ipums.org/usa/voliii/inst1900.shtml)
number families and describe each person's relationship to the head.
Preserve Cara's reported relationship to Ada even if the intervening
parent is unknown. Ben is a candidate for that parent. He could also be
her uncle. Ask which record identifies Cara's parents before drawing
either path. Keep Dan searchable as an associate.

## What existing models preserve

| Source | Useful distinction | Consequence for exchange |
| --- | --- | --- |
| [GEDCOM X Relationship](https://gedcomx.org/v1/Relationship.html) | Two referenced people with direction determined by type. | Preserve endpoint roles, sources, and type. |
| [FamilySearch data model](https://developers.familysearch.org/main/docs/the-family-tree-data-model) | A child can be grouped with one or two parents, each with its own lineage facts. Couples are separate. | Keep the original grouping and each parent's role. Never infer a marriage from shared parenthood. |
| [GEDCOM 7, FAM and PEDI](https://gedcom.io/specifications/FamilySearchGEDCOMv7.html) | A birth-family designation can represent different understandings of parentage. | Preserve the original family reference and ambiguous BIRTH value. Do not silently create genetic links. |
| [FamilySearch other relationships](https://articles.familysearch.org/hc/en-us/articles/41618881172891-Types-of-relationships-in-the-Other-Relationships-feature) | A godparent or employer can be worth recording. | Make associations searchable independently of descent. |
| [Family group trees](https://articles.familysearch.org/hc/en-us/articles/41819974887963-About-family-group-trees) | A group can share information about living people. | Keep access membership and provider-specific copies separate from local identity and kinship. |
| [RootsMagic calculator](https://help.rootsmagic.com/RM11/relationship-calculator.html) | Its blood relationship search excludes in-laws and offers a chart for a selected result. | Name the search scope and let a researcher open each explanation. |

## Relationship model

1. Preserve each relationship statement with its original wording, endpoint
   mentions, reference person, date, and citation. Allow an unresolved
   endpoint. A recorded kin term may survive without a reconstructed path.
2. Give each proposed or accepted connection its own identity, roles,
   supporting and conflicting evidence, period where known, and revision.
   Allow parallel roles and competing explanations. Keep hypotheses out of
   accepted paths unless explicitly exploring a labeled scenario.
3. Describe each parent's role independently. Allow genetic, gestational,
   adoptive, legal, step, foster, social, and unspecified roles to coexist.
   Preserve the source's terminology when its meaning is unclear.
4. Represent partnerships separately, including multiple episodes, unknown
   dates, and changes over time. Never infer roles from sex or display order.
5. Keep a household as a dated observation with source-specific dwelling,
   family, page, and line references. Preserve membership and roles across
   page breaks. Link observations over time only with evidence.
6. Keep family groupings for research or exchange distinct from households
   and collaboration groups. Preserve original grouped claims when mapping
   them to individual links. Report any loss on export. Grouping people
   together grants no access and establishes no new pairwise facts.

## Traversal and calculation

7. Select the question first. Follow parent links up for ancestors, reverse
   them for descendants, and follow other branches down from an ancestor
   for collateral research. Offer a separate connection search for partners
   and associates. Keep sealing-only links out of genealogical traversal.
8. Apply purpose, visibility, revision, time, and role constraints before
   searching. Use mutually compatible claims. A historical date filter and
   a snapshot of what research had been accepted are different inputs.
9. Count unique people separately from pedigree positions. For reachability,
   deduplicate equivalent search states. For explanations, stop a return to
   a person on the current path while retaining arrivals on other branches.
   Flag biological ancestry cycles for review. Repeated ancestors on
   separate branches are legitimate pedigree collapse.
10. Bound generations, work, and returned paths independently. Use stable
    ordering and distinguish a truncated search from no established path
    within scope. Do not expose hidden connections through counts or hints.
11. For descent, pair upward paths that meet at a common ancestor and share
    no other person. Group equivalent explanations for display while keeping
    the individual paths. Preserve independent paths even if one is longer.
12. Derive labels from the path and selected lineage. Keep the ordered
    steps available for localization and for relationships without a short
    label. Show the direction from the selected person.
13. Use one explanation format in the UI and MCP. Authorize each
    recipient and purpose separately before deriving a result. Include
    scope, steps, citations, unresolved issues, and search limits. Let a
    researcher open a question on one step. Recheck access and invalidate
    affected answers after changes to identities, links, or evidence.

## Finding a relative's contributions

FamilySearch assigns [different IDs](https://articles.familysearch.org/hc/en-us/articles/41092225770011-What-are-ID-numbers-used-for-in-Family-Tree)
when two people independently enter the same living relative. Those
[private copies cannot be merged across users](https://articles.familysearch.org/hc/en-us/articles/41746650270619-Can-I-merge-duplicates-of-living-and-confidential-people-in-Family-Tree).
A [family group copy](https://articles.familysearch.org/hc/en-us/articles/41489405404315-Can-I-share-access-to-living-and-confidential-people-in-Family-Tree)
has its own ID too. A contributor can use
[My Contributions](https://articles.familysearch.org/hc/en-us/articles/41013007161499-How-do-I-see-my-contributions-to-Family-Tree)
to locate their work and [share a deceased ancestor's ID](https://articles.familysearch.org/hc/en-us/articles/41599815640475-How-do-I-share-information-in-Family-Tree).
The recipient can review [Latest Changes](https://articles.familysearch.org/hc/en-us/articles/41818464482459-How-do-I-see-what-changes-were-made-about-a-person-in-Family-Tree)
on that profile. These features do not establish API access to a relative's
activity.

14. Distinguish a contributor account, a local person, and each provider
    profile in its tree and access context. Allow a person to identify
    their own profile voluntarily. Never infer account ownership, disclose
    another private copy, or grant access through an identity match.
15. Let a collaborator share selected work or a branch directly. Offer
    a view of permitted contributions by author and branch, including
    citations and revisions. Preserve original credit separately from who
    imported or reviewed the work. Keep private paths to a shared ancestor
    private. Review any proposed link independently of a profile merge.

For example, a parent shares a citation on a deceased grandparent. The
recipient can open the citation from the contributor view without joining
either living profile. If the same grandparent is already linked, show
the change once. If two IDs might represent the same grandparent, offer
an evidence comparison. If access ends, recompute every derived view,
including search results and counts, under the remaining permissions.

## Naming a path

Let a and b count parent steps from the two people to the meeting point.
For ordinary English cousin terms, use the
[FamilySearch cousin chart](https://www.familysearch.org/en/blog/cousin-chart).

| Steps | Interpretation |
| --- | --- |
| Both zero | Same person |
| One zero | Direct ancestor or descendant, oriented by the starting person |
| Both one | Siblings in the selected lineage |
| One is one, the other larger | Aunt or uncle and niece or nephew line, extended by generation |
| Both at least two | Cousin degree = min(a, b) − 1. Removals = abs(a − b). Thus 2 and 3 give first cousins once removed. |

One documented shared parent leaves full versus half unresolved unless
the other parentage is established. A pair of shared grandparents through
the same two parents can support one cousin relationship. Two independent
sibling pairs connecting the parents can establish double first cousins.
Never infer either distinction from the number of visible paths alone.

Keep genetic estimates out of this calculation. A
[kinship coefficient](https://pmc.ncbi.nlm.nih.gov/articles/PMC4130148/)
concerns alleles identical by descent. A relationship label alone does
not measure shared DNA or evidence quality.

## Synthetic checks

An in-memory JavaScript exercise enumerated upward paths and paired them
at shared endpoints. These are logic checks only. No production database,
provider, international naming rules, or access-control service was tested.

| Fictional input | Observed result |
| --- | --- |
| A's parents P and Q, B's parents R and S. P and R share G and H. Q and S share I and J. G has parent K. | Four meeting points at (2, 2) for A and B. Replacing B with B's child gave four at (2, 3). |
| P and R with the same ancestors | Two sibling paths. Allowing the paths to overlap below K added a spurious cousin result through K. |
| A separate child of P and R | Two paths to G. A global visited set dropped one. |
| A back edge from G to that child, then a separate one-generation limit on the original example | The first run flagged a cycle. The second flagged truncation. |
| Two children share visible X and restricted Y. Another child was adopted by X. A boarder lives with X. | Filtering first yielded only X for the first pair. Disabling the filter exposed Y. Including adoption connected the adopted child. Neither search included the boarder. |
| Son, boarder, and ambiguous GEDCOM birth-family labels | Requiring explicit genetic classification admitted zero. Treating every label as genetic admitted all three. |

## Open implementation questions

Compare bounded [SQLite recursive queries](https://sqlite.org/lang_with.html)
with batched traversal in the application on both deployment targets.
Measure rows read, memory, latency, and retained explanations on deep,
wide, and repeatedly interrelated families. A row limit alone cannot
establish that all paths were explored. Defer storage, indexes, default
lineages, and exact limits until these comparisons and privacy review.

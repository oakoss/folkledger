# Identity resolution and reversible merging

- Date: 2026-12-18
- Outcome: [Accepted identity principles and safeguards](../adrs/0003-reversible-identity.md)
- Related: [Genealogy models](0002-genealogy-models.md),
  [research and review](../adrs/0001-research-and-review.md),
  [provider data](../adrs/0002-provider-data.md)

## Which identity is in question?

| Operation | What it establishes |
| --- | --- |
| Repeat import | Whether we have processed this source version and record occurrence before |
| Record linkage | Whether a particular mention in a record describes a person in the tree |
| Person deduplication | Whether two local profiles represent one historical person |
| Provider matching | Whether a local identity corresponds to an external profile at a particular revision |

Give each mention its own reference, including the source, record, and
role or occurrence. A register entry can name a child, parents, and two
witnesses. A digest can identify identical bytes, but cannot identify the
people in them. Keep acquisition history even when reusing stored bytes.

Correct a misplaced record by revising its link. Merging two profiles
requires a broader decision about all their mentions and relationships.
A local merge grants no authority to merge remote profiles.

## How to find candidates

Use several searches and combine their results. Restrict the search to
information available to the requesting researcher or assistant before
ranking. Keep original spellings alongside searchable forms.

- Try known names and aliases with overlapping date ranges.
- Try independently established relatives, household members, places,
  and event roles when a surname changes. Record which route found a pair.
- Compare timelines, competing candidates, and contrary evidence. Missing
  information supplies no agreement. Keep “none of these” available.
- Never use a relationship inferred from a proposed match to confirm the
  same match. Count a copied index and its source as related reports.

These are alternative retrieval paths, often called blocking. Tighter
blocks reduce comparisons but can exclude the right person entirely.
[Probabilistic record linkage](https://pubmed.ncbi.nlm.nih.gov/26686842/)
describes Fellegi–Sunter weights based on how common each agreement is
among matches and nonmatches. Correlated features complicate that model.

Start with explainable comparisons. Evaluate statistical ranking later
against hand-reviewed examples. [IPUMS MLP](https://usa.ipums.org/usa/mlp/mlp_linking_method.shtml)
uses household context and compares the best candidate with the runner-up.
[LIFE-M](https://life-m.org/linking/) describes constructing reviewed
training pairs. [Bailey and colleagues](https://www.nber.org/papers/w24019)
found systematic linkage errors in historical US samples. Measure false
links and missed people separately across names, languages, and periods.
A ranking can prioritize investigation without deciding genealogical proof.

## Synthetic linkage experiment

An in-memory JavaScript comparison used three fictional profiles. The
last column represents a previously established maternal surname.

| ID | Name | Birth year | Mother |
| --- | --- | --- | --- |
| A | Marie Landry | 1868 | Richard |
| B | Marie Landry | 1869 | Bernard |
| C | Jean Roy | 1871 | Martin |

For each row below, compare it with every profile. Exact requires equal
name and year. Broad also maps Mary to Marie and allows a one-year
difference. Context keeps broad candidates only when a reported maternal
surname agrees. A dash means missing information or an empty result.

| Record | Year | Mother | Truth | Exact | Broad | Context |
| --- | --- | --- | --- | --- | --- | --- |
| Marie Landry | 1868 | Richard | A | A | A,B | A |
| Marie Landry | 1868 | Bernard | B | A | A,B | B |
| Mary Landry | 1869 | Richard | A | — | A,B | A |
| Marie Landry | 1869 | — | B | B | A,B | — |
| Jean Roy | 1871 | — | C | C | C | — |
| Marie Richard | 1868 | Richard | A | — | — | — |
| Marie Landry | 1868 | — | Outside tree | A | A,B | — |

Exact returned five unique answers, two wrong. Broad retained the true
person for five of six in-tree records, but missed the changed surname.
Context isolated three correct answers and lost valid candidates lacking
that field. With maternal surnames hidden it returned nothing. Use these
clues to explain differences without requiring every field. The alias and
year window are test inputs. This small constructed case cannot estimate
accuracy or justify an automatic merge threshold.

## How to review a match

Show the strongest alternative alongside the proposed match, the original
record fragments, dependencies, conflicts, and resulting tree changes.
Allow the assistant to suggest a match and seek disconfirming evidence.
Reserve acceptance for the researcher.

| Decision | Effect |
| --- | --- |
| Defer | Keep the identity unresolved and record the missing evidence. |
| Dismiss suggestion | Suppress the unchanged suggestion. Revisit it when relevant inputs change. |
| Confirm distinct | Record why the pair cannot be grouped. Block indirect merges that would join them until reviewed. |
| Confirm same | Accept a versioned identity link with evidence, rationale, reviewer, and time. |

Preview the whole proposed group. If A and C are confirmed distinct,
accepting A–B must prevent a later B–C merge from silently joining them.
Flag relationships that would become self-referential. Repeated descent
from a common ancestor through separate paths can be legitimate.

## How to split after later edits

Keep stable profile IDs and derive the combined view from active, accepted
identity links. Preserve original ownership of record fragments, event
participants, citations, source rights, and provider mappings. Capture
which profile or evidence a later edit concerns. A preferred display name
does not decide ownership of every new fact.

The following independent, synthetic split exercise starts with two
profiles P and Q joined in error. A third profile R is linked to Q.

| After joining P and Q | On withdrawing P–Q |
| --- | --- |
| Correction to P's baptism transcription | Keep the correction with P. |
| Burial attached to Q's original record | Keep the burial with Q. |
| Note written against the combined profile alone | Preserve privately for reassignment. |
| Father inferred for Q from P's baptism | Flag the lost support and dependent grandparent inference. |
| Birth conclusion also supported by Q's certificate | Flag the changed argument and retain the independent support. |
| Existing Q–R link | Keep it unless separately challenged. |

An in-memory JavaScript exercise checked these assignments and support
paths. An additional P–R link kept P connected to Q through R, so
withdrawing P–Q alone could not split the group. A stale preview required
a refresh. Disabling each of three guards separately exposed a stale
approval, a missed alternate path, or an arbitrary note assignment.
The experiment used ordered dependencies and no persistent database.

For an implementation, preview all links crossing the intended partition,
affected conclusions, ambiguous edits, and pending publications. Recheck
permissions and input revisions at approval. Apply the reviewed changes
atomically as a new revision. Preserve prior decisions, reconsider derived
views, and suspend affected outgoing proposals. Review any already
published changes separately.

[FamilySearch merging](https://developers.familysearch.org/main/docs/merging)
selects a survivor and which resources to transfer. Its
[undo guidance](https://articles.familysearch.org/hc/en-us/articles/41820575160731-How-do-I-undo-a-merge-in-Family-Tree)
distinguishes direct undo from restoring a person after later edits.
Local recovery must remain possible without a remote undo operation.

## Open questions

- [Split safeguards](../adrs/0003-reversible-identity.md#safeguards) require explicit ambiguity. How should a bookmark show permitted alternatives without revealing hidden identities?
- Which evidence changes should reopen a dismissed suggestion?
- How should a large split handle simultaneous edits, restricted evidence,
  and incomplete provider mappings without disclosing private material?

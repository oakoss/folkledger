# Genealogical citations and research reporting

- Added to Git: 2026-12-18
- Outcome: [Principles accepted](../adrs/0026-citations-and-reporting.md)
- Follow-up: [Five-tool comparison and accepted refinements](0032-citation-tools.md)
- Related: [Genealogical Proof Standard](0001-genealogical-proof-standard.md), [research review](../adrs/0001-research-and-review.md), [archives](../adrs/0017-archival-discovery.md), [document anchors](../adrs/0019-document-intelligence.md), [stories](../adrs/0023-family-storytelling.md) and [transparency](../adrs/0025-genetic-genealogy.md)

A reader should be able to follow a sentence to the exact item inspected,
check the reading and understand why the researcher reached that conclusion.
A second researcher should be able to resume an unfinished investigation
without repeating the same search by accident.

## What to borrow

| Reference | Useful distinction | Design implication |
| --- | --- | --- |
| [BCG standards](https://bcgcertification.org/ethics-and-standards) and [proof arguments](https://www.bcgcertification.org/skillbuilding-proof-arguments) | The explanation needed varies with the evidence and conflicts. | Offer a short statement, a synthesis and a sustained argument. Human reviewers judge adequacy. |
| [BCG on report documentation](https://bcgcertification.org/ten-minute-methodology-documentation-and-the-research-report) | A report describes work performed, findings and conclusions. A summary can draw on documented analysis in the body. | Link summary sentences to the relevant analysis and carry citations along when excerpts stand alone. |
| [Evidence Explained on online images](https://www.evidenceexplained.com/content/quicklesson-25-arks-pals-paths-waypoints-citing-online-providers-digital-images) | The record, online delivery and path to the image each help a reader retrace research. | Preserve layers, stable identifiers and a human-readable fallback when links fail. |
| [US National Archives citation guide](https://www.archives.gov/files/publications/general-info-leaflets/17-citing-records.pdf) | An archival item belongs within a hierarchy such as file, series, record group and repository. | Preserve local reference codes and original order. Allow other repositories to describe different hierarchies. |
| [GEDCOM 7 source citations](https://gedcom.io/specifications/FamilySearchGEDCOMv7.html) | A citation points to a source with a PAGE locator, optional DATA and other details. The structure expresses support. | Preserve imported text. Avoid exporting a contradiction as support. Preview losses for each destination. |
| [GEDCOM X conceptual model](https://github.com/FamilySearch/gedcomx/blob/master/specifications/conceptual-model-specification.md) | A source reference can qualify a description with text, image or time regions. | Exchange compatible anchors and retain the exact representation and local analysis separately. |
| [Citation Style Language](https://docs.citationstyles.org/en/stable/specification.html) and [Zotero’s Word workflow](https://www.zotero.org/support/word_processor_plugin_usage) | Styles format citations and bibliographies. Linked references can refresh when metadata changes. | Explore style rendering and bibliography interchange. Preview revisions before refreshing an approved edition. |

These are documentation comparisons. No software round trip, style fidelity
or permission to redistribute third-party templates has been verified.

## Accepted principles

1. **Record what was seen.** If an index names a register, cite the index and attribute the register reference to it. Add a separate inspection if someone later reads the register image. Keep both readings.
2. **Reuse source descriptions.** Link repository, collection, item, version and delivery service as applicable. Support loose papers, websites, interviews, private correspondence and reference-only material without requiring a digital file.
3. **Locate the observation.** Distinguish printed page from viewer image, entry from household, and clip time from transcript line. Support several anchors for a heading and row. Retain the access date, edition, safe identifier and browse path.
4. **Separate transcription from interpretation.** Keep permitted quotations, uncertain readings, translations, normalized values and researcher comments distinct. Identify contributors and transformations.
5. **Explain each use.** Connect a claim revision to one or more observations with support, challenge, context or unresolved relevance and a reason. One item can support an occupation and leave ownership unresolved.
6. **Preserve dependence.** Trace extracts, trees and provider copies to their common origin. Let researchers flag uncertain dependencies. Group duplicates for display without merging distinct witnesses or erasing imported citations.
7. **Make capture forgiving.** Offer quick capture with a verbatim citation and optional locator. Ask for missing details in context, distinguish unknown from withheld and allow source-specific templates with free text. Never invent missing fields.
8. **Render from retained details.** Generate full first notes, short repeat notes and a grouped bibliography. Version templates, language and manual overrides. Warn when edits conflict with a refreshed source. Preserve original wording on import.
9. **Document searches.** Record repository, collection, coverage, variants, filters, date, inspected ranges, outcome and stopping reason. Separate failed access, incomplete coverage and no result. A negative inference needs an explanation of expected inclusion and search adequacy.
10. **Match writing to the question.** Offer a cited statement for straightforward evidence, a summary for several consistent findings and an argument for indirect evidence or material conflict. Include alternative explanations, unresolved objections and what could change the answer.
11. **Report unfinished work.** Allow dated progress reports and handoffs with scope, methods, findings, limitations, conflicts, next searches and references. A completed assignment can leave the question open.
12. **Verify agent drafts.** Require accessible evidence references per substantive assertion. Check locator validity and quotation accuracy separately from whether the evidence supports the wording. Flag unverified leads and copied sources. Require independent review for consequential findings.
13. **Protect every audience.** Recheck rights for titles, URLs, access paths, quotations, people, images and inferences. Regenerate notes, numbering and bibliography after filtering. Withhold or narrow a claim if the remaining evidence cannot sustain it. Block release if omissions would mislead.
14. **Separate approvals.** Distinguish review of a reading, acceptance of a conclusion, approval of a report for an audience and publication to a provider. Record author, assistant contributions, reviewer, date, scope and edition.
15. **Keep reports correctable.** Bind released editions to permitted revisions and rendering choices. Flag impacted passages when a source, identity, permission or interpretation changes. Issue linked corrections, enforce erasure and explain which distributed copies cannot be recalled.

## Four Families worked report

All records, names, locators and searches below are fictional test data.
The research question is whether M. Reed owned the Nashville store in 1904.

**Finding.** The directory lists M. Reed as a clerk at the store.[1]
Ownership remains unresolved. A clerk might also hold an interest in the
business. The index expands the initial to Mary,[2] but the page does not
supply that name. The index and image derive from one entry.

**Coverage.** The researcher checked the R entries of the 1904 business
index under Reed and Reid. No proprietor entry appeared. The index omits
some partnerships. The license volume was inaccessible. Neither result
rules out ownership.

**Next step.** Examine the license register and partnership filings under
the business name and address. Establish who held the license and whether
a filing identifies the owners. Investigate the clerk's identity separately.

### Full notes

1. *Example Nashville Directory*, 1904, p. 118, col. 2, M. Reed entry. Digital image, Example Library, City directories, 1904, image 132, inspected 18 December 2026.
2. Example Library, *Directory Name Index*, 1904, entry “Mary Reed,” record R17, consulted 18 December 2026, citing *Example Nashville Directory*, p. 118.

**Repeat note.** *Example Nashville Directory*, 1904, p. 118, M. Reed.

**Bibliography.** Example Library. *City directories*. Digital images,
1904 volume. Also consulted *Directory Name Index*, 1904.

An agent proposing “Mary Reed owned the store” would fail two checks.
The page supplies only an initial and the occupation cannot establish
ownership. Both citations can be valid while the sentence remains unsupported.

## First workflow and evaluation

Start with a private question, a source form, a locator and a claim.
Place the reading beside the proposed wording and let a reviewer open the
relevant region. Generate an accessible, printable report with linked notes,
a search log and next steps. Give authorized agents the same evidence and
permission checks as the interface. Keep drafts private.

Test whether another researcher can find the entry after the URL changes,
identify the copied index and resume at the license register. Replace the
scan and verify that old coordinates require review. Remove a restricted
source and inspect the summary, footnotes, bibliography, filenames and
export metadata for disclosure. Reverse a mistaken identity and identify
affected editions. Test an unsupported AI paraphrase even when its locator
is valid.

Evaluate additional styles, editable document export and reference-manager
exchange later using representative fixtures. Compare structured fields,
verbatim text, unsupported relations and warnings before and after import.
Open choices include the default note style, template licenses, report formats
and the minimum information needed to mark a citation independently checked.

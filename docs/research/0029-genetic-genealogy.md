# Genetic genealogy, DNA matches and privacy

- Added to Git: 2026-12-18
- Outcome: [Accepted with safeguards](../adrs/0025-genetic-genealogy.md)
- Related: [Research review](../adrs/0001-research-and-review.md), [provider data](../adrs/0002-provider-data.md), [identity](../adrs/0003-reversible-identity.md), [kinship](../adrs/0006-relationships-and-kinship.md), [privacy](../adrs/0008-authorization-and-privacy.md), [cluster research](../adrs/0020-fan-cluster-research.md) and [family media](../adrs/0024-family-media.md)

The [first release boundary](../adrs/0025-genetic-genealogy.md#decision)
allows documentary hypotheses only. The optional workspace and principles
below describe later genetic research. Families must be able to use every
ordinary tree feature without
providing genetic data. Keep raw genotype files, independent DNA matching,
health interpretation and forensic identification outside scope.

## Working without a personal kit

The application should require neither a personal test nor a provider kit
number. It would supply no testing kits or sample collection service.
Give each permitted report a private local reference and identify the
tester by an alias where possible. An external kit ID is optional.

- With no test evidence, use records and kinship paths to identify possible
  relatives. Label any expected sharing as a prediction. Leave measured
  DNA, match status and triangulation unknown.
- A relative can share a written conclusion or selected observations with
  permission. Record the source, date, what was inspected and any limits.
  A match reported for a parent belongs to that parent. Never transfer the
  measured amount to an untested child.
- [Ancestry's viewer role](https://help.ancestry.com/hc/en-us/articles/53954784141075-Sharing-AncestryDNA-Results)
  allows a person to inspect shared results. A provider invitation alone
  does not authorize the app to copy them. Prefer a narrow summary when
  the whole report would expose unrelated matches.
- [MyHeritage's segment CSV](https://www.myheritage.com/help/en/articles/12851466-how-can-i-download-the-shared-dna-segments-data-from-the-chromosome-browser)
  and [FamilyTreeDNA segment downloads](https://help.familytreedna.com/hc/en-us/articles/360004591836-Chromosome-Browser-Introduction)
  are candidates for permitted file imports. Preview selected rows, remove
  unnecessary identifiers and retain only authorized information. Provider
  access, export rights and file compatibility require separate review.

## What can this match establish?

The [Board for Certification of Genealogists discussion of genetic proof](https://bcgcertification.org/can-a-genetic-relationship-be-proved-by-dna-alone)
connects DNA to a specific question and corroborating evidence. For each
hypothesis, document the tested people's identities, the evidence for each
parental link, alternative paths, contrary observations and unresolved gaps.
Use the existing Genealogical Proof Standard review and separate publication
decision. A provider prediction alone cannot settle parentage.

| Observation | Useful next step | Keep open |
| --- | --- | --- |
| Provider reports a total in centimorgans (cM), a measure of genetic distance | Compare plausible relationships with documented ages, generations and paths | Which relationship or combination explains the total? |
| A and B both appear in the tester's list | Look for an authorized A–B comparison | Whether A and B match |
| A and B appear as shared matches | Research the cluster and compare documented branches | Whether all three share the same segment or ancestor |
| Their segments against the tester overlap | Seek a compatible comparison between A and B in the common interval | Whether they match one another there |
| All three pairs match across a common interval | Review the reported triangulation and independently trace the lines | Which ancestor or ancestral couple contributed the segment? |
| A distant documented cousin is absent | Check participation, visibility, reporting thresholds and coverage | Whether the genealogical relationship is wrong |

[Ancestry explains shared matches](https://www.ancestry.com/cs/dna-help/matches/shared-matches?geo-lang=en) and
[why some distant cousins share no detectable DNA](https://help.ancestry.com/hc/en-us/articles/53933270629779-How-Do-We-Estimate-AncestryDNA-Match-Relationships).
[MyHeritage illustrates triangulated segments](https://www.myheritage.com/help/en/articles/12852447-what-are-triangulated-segments-in-the-chromosome-browser-one-to-many).
Keep the provider's own conclusion distinct from any local assessment.

## Four Families example

Suppose a Nashville descendant T wants to distinguish two families with
the same surname. T, A and B are fictional aliases. All rows below are
synthetic provider reports for one autosomal chromosome on the same genome
build, with positions in millions of base pairs. The coordinates illustrate
overlap only. Segment length in cM and review thresholds are separate.

| Pair | Reported interval | Interpretation |
| --- | --- | --- |
| T–A | 20–44 | A matches T here |
| T–B | 32–56 | B also matches T between 32 and 44 |
| A–B | 60–72 only | A and B match elsewhere. No three-way support here. |

If A–B was unavailable, mark it unknown. If a later report also shows A–B
at 36–48, all three pairwise reports overlap at 36–44. Preserve both report
versions. Show a candidate for review after checking compatibility, quality
and provider criteria. The interval alone cannot name the ancestor.

Suppose A and B are siblings whose trees both copied the same obituary.
They may help investigate the branch but cannot supply two independent
documentary lineages. Compare a separately documented descendant of another
child of the proposed couple. Check whether an alternative path through
another family also explains the match. Leave the source of the segment
unassigned if the evidence cannot distinguish the paths.

## Accepted principles

1. Require explicit opt-in per project and purpose. Only after the genetic safeguards pass, allow manual entries and permitted match summaries. Reject raw genotype uploads in this workflow. Do not send genetic files through ordinary media indexing or OCR.
2. Distinguish the tester, kit, test, account, manager, contributor, provider match profile and tree person. Support aliases, multiple kits, delegated management and reversible identity links. Keep keys scoped to provider and account.
3. Record source, test type, observation date, settings, thresholds, provider prediction and permitted report version. Preserve changes, missing fields and withdrawal separately. An absent row on refresh never confirms a negative result.
4. Distinguish autosomal comparisons from direct paternal Y-DNA and direct maternal mitochondrial evidence. Check the applicable inheritance path. Keep X evidence separate pending appropriate path support. Exclude population estimates and haplogroups as proof of a named person, ethnicity or community membership.
5. Record observed totals, longest segment, segment count and provider ranges separately when available. Retain units and adjustments. Offer competing paths including half relationships and different generations. Explain model assumptions without converting a range into a verdict.
6. Organize matches by kit, question, labels, source, candidate branch and review status. Support private notes, saved filters, backtracking and an unresolved group. Distinguish researcher labels from provider assignments and automated suggestions.
7. Preserve pairwise observations, visibility and source dependencies. Keep shared-match networks, clusters, segment overlap and triangulation separate. A group label never proves a single ancestral source.
8. For permitted segments, retain pair, chromosome, genome build, coordinate convention, bounds, cM, marker count, thresholds and parental phase where known. Hold incompatible or missing inputs for review. Preserve provider-reported triangulation even when independent verification is unavailable.
9. Require compatible evidence for every pair over a common interval before proposing locally supported segment triangulation. Show missing comparisons and uncertainty about which parental copy is involved. Require a separate argument to assign an ancestor.
10. Account for endogamy, pedigree collapse, multiple relationship paths, related testers and repeated uploads of one kit. Trace shared sources between trees. Never count copied reports as independent tests or add the same shared segment repeatedly.
11. Keep genetic hypotheses distinct from biological conclusions, legal parentage, caregiving, adoption and sealing. Review sensitive discoveries privately. Never overwrite a family relationship, merge people or publish to FamilySearch automatically.
12. Record authority and restrictions for each operation, audience, recipient and duration. Managing a kit does not grant blanket consent for matches, relatives or downstream recipients. Default to minimal aliases and restrict identifying details. Defer minors and unclear delegated or posthumous authority pending review.
13. Protect reports and derived inferences with separate access checks and encryption. Exclude them by default from shared trees, general search, embeddings, logs, notifications, offline packs, activity details, GEDCOM, stories and ordinary exports. A hidden name can still be inferred from paths or counts.
14. Give agents and MCP no genetic access by default. A scoped assistant could propose documentary checks using authorized, minimized facts. Require separate review of external processing and provider rights even with user-supplied keys. Never autonomously contact matches, solicit tests, upload data or reveal unexpected parentage.
15. On withdrawal, stop affected jobs and sharing. Trace affected labels, clusters, comparisons, hypotheses and cached copies. Reassess dependent conclusions using remaining permitted evidence. Apply retention and erasure rules on restore and succession. Explain limits on recalling copies.

## Provider and privacy checks

See the [five-provider comparison](0030-dna-providers.md) for export
limits, investigative matching choices and restrictions on storage and AI.
Treat the file examples above as format research only. Defer real imports
until the relevant permissions have been established.

- [Ancestry groups and filters](https://help.ancestry.com/hc/en-us/articles/53933279950611-Grouping-and-Filtering-AncestryDNA-Matches) suggest a practical match inbox. [FamilyTreeDNA's chromosome browser](https://help.familytreedna.com/hc/en-us/articles/360004684575-Chromosome-Browser-Guide) illustrates segment fields and downloads. Availability does not establish permission to import, redistribute or submit a report to AI. Evaluate terms for each provider and operation before adding a connector.
- [FamilyTreeDNA's test guide](https://help.familytreedna.com/hc/en-us/articles/5540798323343-DNA-Test-Options) distinguishes inheritance paths. [DNA Painter's Shared cM Project](https://dnapainter.com/tools/sharedcmv4) describes important limits around endogamy and pedigree collapse. Show warnings where a model's assumptions fail. Review licensing and calibration before incorporating tables or probabilities.
- [BCG on tester privacy](https://bcgcertification.org/respecting-the-privacy-of-dna-test-takers) and [NHGRI on consent and re-identification](https://www.genome.gov/about-genomics/policy-issues/Informed-Consent/Required-Elements-of-Consent-Form) inform the privacy design. Treat aliases and relationship summaries as sensitive. Review applicable law, hosting, processor access and consent separately before handling real reports.

### What the 23andMe incident changes

The [joint Canadian and UK investigation, paragraphs 20 and 28–29](https://www.priv.gc.ca/en/opc-actions-and-decisions/investigations/investigations-into-businesses/2025/pipeda-2025-001/)
found that access to 18,222 accounts in 2023 exposed information about
almost seven million people through DNA Relatives. Paragraph 11 reports
raw DNA compromise for some directly accessed accounts. Exposure through
relationship links matters even if our application stores only summaries.

Separately, [TTAM announced completion of its acquisition](https://www.sec.gov/Archives/edgar/data/1804591/000119312525158551/d11473dex991.htm)
of 23andMe's Personal Genome Service and Research Services businesses on
July 14, 2025 through bankruptcy proceedings. The buyer described continued
research participation choices. Review changes of operator and terms
separately from breach response.

- Start with permitted, user-selected observations. Defer a live 23andMe
  connector. Pause external transfers after a material change of operator,
  terms or incident until the affected permissions have been reviewed.
- A grant to inspect one match must never expand through shared matches.
  Test whether a collaborator can reconstruct other relatives through
  counts, repeated queries, previews, exports or MCP. Require fresh
  authentication for bulk disclosure and restrict unusual access.
- Keep an inventory of authorized copies and recipients. Explain what
  disconnecting stops, which copies remain and how to request removal
  separately from each holder. Never ingest leaked match lists.

## Later genetic workflow and checks

After [the genetic safeguards](../adrs/0025-genetic-genealogy.md#decision)
pass, evaluate a private match inbox, a comparison table and a written
research question. Let the user select a hypothesis, inspect alternative kinship
paths, link permitted citations and explain what would change their mind.
Use an accessible pairwise table before building a chromosome viewer.
Ordinary relatives should see no hint of a restricted research project.

- Replay the Nashville example with the third pair absent, elsewhere, on a different build and finally on the shared interval. Only the compatible case should produce a local candidate.
- Replace a match display name, reimport the same report and split a mistaken identity. Preserve contributions without duplicating support.
- Give the same total two possible paths in a family with repeated ancestors. Preserve both hypotheses and prevent a definitive ranking from an inapplicable model.
- Remove access to one kit during a queued comparison. Verify a restricted result cannot reappear through history, a restored backup, an offline device, an agent or a family edition.
- Test a shared tablet and an ordinary family collaborator. Check search suggestions, dashboard counts, activity, export previews and notifications for indirect disclosure.
- Try opening a raw test file through ordinary upload and a connector. Verify it stays out of general processing and leaves no sensitive diagnostic content.

Start evaluation with synthetic reports only. No real DNA was accessed.
Provider support, jurisdiction-specific consent review and comparison
tools for later genetic workflows remain open.

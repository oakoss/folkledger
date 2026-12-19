# What makes genealogy research easier to finish?

- Added to Git: 2026-12-19
- Status: Workflow comparison informing A47. Trial suggestions remain open.

Follow-up to the [35-product survey](0077-genealogy-comparison.md), 18 December 2026. [ADR 0047](../adrs/0047-product-experience.md) is authoritative for the eight principles, eight refinements and six safeguards. The [release inventory](0076-release-review.md#3-bound-the-first-release-by-capability) still controls scope.

## 1. Feature comparison

Each row inherits the same product's linked references in the [survey](0077-genealogy-comparison.md). Additional sources appear here and in the walkthroughs. A dash means the reviewed material did not establish a relevant example. It never means unsupported. The columns describe particular actions, so an export, a shared tree and live sync are deliberately distinguished. No plan entitlements or cross-provider API rights are implied.

### General research and trees

| Product | Find records or people | Capture evidence | Edit or compare | Collaborate or move data | Field use or output |
| --- | --- | --- | --- | --- | --- |
| FamilySearch | AI full text, hints | [One record to several people](https://articles.familysearch.org/hc/en-us/articles/41702687041179-Using-Source-Linker-to-attach-a-record-to-multiple-ancestors) | Compare in Source Linker | Shared, group and invited user trees | [Offline pedigree viewing](https://articles.familysearch.org/hc/en-us/articles/41693256530203-What-happens-when-I-download-six-generations-in-the-mobile-Family-Tree-app) |
| Ancestry | Record hints, DNA filters | [Selected image transcription](https://help.ancestry.com/hc/en-us/articles/53933330672147-AI-Record-Transcription) | Accept individual facts or defer | Tree sharing | [Mobile tree entry](https://help.ancestry.com/hc/en-us/articles/53933330564243-Creating-Trees-in-the-Ancestry-App) |
| MyHeritage | Tree, record and DNA matches | Phone photo capture | Repair photos | Family Tree Builder sync | [AI biography](https://www.myheritage.com/help/en/articles/12852477-what-is-ai-biographer-and-how-do-i-use-it) |
| Findmypast | Census, newspaper search | Record hints | Tree building | — | — |
| Geneanet | Register and tree matches | Cemetery contributions | — | Collaborative indexing | Grave documentation |
| WikiTree | Shared profiles, DNA connections | Citations in biographies | Duplicate review | Global tree | Biography |
| Geni | Pro tree matching | — | Profile merges | Family invitations, global tree | — |
| Family Echo | — | — | Tree entry | GEDCOM in and out, links | Whole-tree PDF |
| RootsFinder | Hints | Sources, research log | — | — | DNA diagrams |
| Storied | Newspapers, hints | Family stories | — | Groups | Stories |
| RootsMagic | Hints, DNA groups | Citation entry, research log | [Duplicate merge](https://help.rootsmagic.com/RM12/merging-duplicate-people.html), selective changes | GEDCOM, Ancestry, FamilySearch | Desktop offline, reports |
| Family Tree Maker | — | Local media | Turn Back Time | Ancestry sync, TreeVault | — |
| Legacy | — | SourceWriter, log | — | FamilySearch exchange | Reports |
| Family Historian | Queries | Transcription, templates | Source-led entry | Native GEDCOM | Diagrams, maps |
| Gramps Desktop | — | Events, places, sources | Event editing | Gramps Web sync | Reports |
| MacFamilyTree family | FamilySearch research | Citation styles | [Mobile person editing](https://www.syniumsoftware.com/mobilefamilytree) | CloudTree | Tablet charts, reports |
| Reunion family | — | Logs, photos | Custom fields | ReunionTouch sync | Web publishing, charts |
| Heredis | — | Census, source quality | [Household entry with new-person markers](https://help.heredis.com/en/census-2/) | GEDCOM 7 import | Maps, calendars |
| Ancestral Quest | Research manager | Logs, source images | Person linking | FamilySearch exchange | Ordinance tools |
| Family Tree Builder | — | — | Offline tree | MyHeritage sync | Charts |
| Gramps Web | Full text, OCR, assistant | Sources, media | Chart editing, grouped undo | Desktop sync, GEDCOM | Installable web app, maps |
| webtrees | — | — | User edit controls | GEDCOM, privacy rules | Charts, PDF, maps |
| TNG | — | Albums | Submitter roles | Branch permissions, GEDCOM | Report builder |

### Specialists

| Product | Starting point | Research action | Output or handoff |
| --- | --- | --- | --- |
| Goldie May | Browser research | Log visits and screenshots | Timeline, log |
| FTAnalyzer | GEDCOM | Check errors and census evidence | Issues and maps |
| Evidentia | Source | Compare claims by subject | Evidence summary |
| Centurial | Source page | Extract, correlate and reason | Traceable conclusion |
| Find a Grave | Memorial | Link relatives or request photo | Volunteer image |
| BillionGraves | Cemetery visit | Locate and transcribe a marker | Geolocated record |
| Newspapers.com | OCR search | Clip and annotate an image | Save to Ancestry |
| GenealogyBank | Title coverage | Search papers and obituaries | Newspaper image |
| FamilyTreeDNA | DNA test | Compare segments and join projects | Match evidence |
| 23andMe | DNA relatives | Review predicted connections | Shared or downloaded data |
| GEDmatch | DNA comparison | One-to-many screening, pair comparison | Candidate matches |
| DNA Painter | Segments or shared cM | Map inheritance or rank hypotheses | Chromosome map, WATO scenarios |

## 2. The same investigation in six products

A fictional census calls Alex a boarder. Two cousins share that name. A copied tree calls Alex a son. A parent has a private annotated photo. Can the researcher cite the address, keep both candidates, get help and reverse a mistake? These are documentation-based walkthroughs. No accounts were used, records published, or click counts measured.

| Product | Begin with the census | Resolve the ambiguity | Collaborate or recover | What still needs a hands-on check |
| --- | --- | --- | --- | --- |
| FamilySearch | Search the transcript, inspect the image | [Compare each household member](https://articles.familysearch.org/hc/en-us/articles/41702687041179-Using-Source-Linker-to-attach-a-record-to-multiple-ancestors) before attaching | Choose an invited tree for private work. Inspect [merge restoration](https://community.familysearch.org/en/discussion/177781/how-to-undo-a-merge) separately | Can an unmatched boarder remain easy to revisit without linking either cousin? |
| Ancestry | Open a record hint and view details | [Select supported facts or mark the hint maybe](https://help.ancestry.com/hc/en-us/articles/53933288454291-Ancestry-Hints) | Share the tree and inspect the origin of the copied claim | Can the recipient distinguish a copied conclusion from another independent record? |
| RootsMagic | Record the source and research log locally | Compare duplicate candidates without merging | [Review selected TreeShare changes](https://www.rootsmagic.com/RootsMagic) | Can a branch review resume without losing deferred changes? |
| Gramps Web | Attach the image or, where enabled, request a [draft from a screenshot](https://www.grampsweb.org/blog/2026/11/18/gramps-web-november-2026/) | Inspect proposed people, places and citations | Reject a stale proposal, inspect grouped undo | What happens to another contributor's later edit when undoing the first? |
| webtrees | Start from a controlled GEDCOM tree | Check the profile and relationships in context | [Set viewing and editing access](https://webtrees.net/features/) and inspect the relative's view | Can the parent supply only the annotation without wider edit access? |
| Centurial | [Begin with the source and extract statements](https://www.centurial.net/en) | Keep source wording separate from the conclusion | Trace the conclusion back to its source | Can a relative review just this evidence without learning the whole model? |

Use Heredis as an additional benchmark for entry speed. Its [census form](https://help.heredis.com/en/census-2/) marks new people before validation. In our test, success means entering one household once, preserving the boarder's original role and leaving parentage unresolved. A fast flow that silently creates a third Alex fails.

## 3. Requests and recurring complaints

These English-language discussions are self-selected. The pairs show related problems across workflows, not independent votes or prevalence estimates. Some are historical. The responses are our interpretations.

| Pattern | Community evidence | Proposed test |
| --- | --- | --- |
| Simple edits are hard to discover | [Add relatives directly](https://www.reddit.com/r/Genealogy/comments/1q6arp2/looking_for_genealogy_software_collaborative_work/) and [find parent controls](https://www.reddit.com/r/gramps/comments/1ouar0w). Gramps Web documents [edit mode](https://www.grampsweb.org/user-guide/tree/). | Ask someone to add a parent from the chart without coaching. Observe whether they find the action. |
| Review accumulates faster than research | [Request for grouped TreeShare acceptance](https://community.rootsmagic.com/t/please-allow-you-to-accept-groups-of-changes/14718) and [hint overload](https://www.reddit.com/r/Genealogy/comments/1wqqgjm/tree_on_ancestry_drowning_in_hints/) | Filter by branch, source or contributor. Preview one batch and defer exceptions without losing place. |
| Copied facts look independently supported | [A researcher sees their work returned as a hint](https://www.reddit.com/r/Genealogy/comments/1x81jok/ancestry_self_referencing_reinforcement/) and [another rebuilds a sourced timeline manually](https://www.reddit.com/r/Genealogy/comments/1ufg0oz/lack_of_sources_duplicates_over_it/) | Show shared origins and unknown origins separately. A citation count must not imply independent confirmation. |
| Families need control over corrections | [Unwanted edits despite alert notes](https://community.familysearch.org/en/discussion/186068/changes-to-family-tree) and [restoration after subsequent edits](https://community.familysearch.org/en/discussion/177781/how-to-undo-a-merge) | Preview who can edit, propose a correction and show downstream effects before undo. |
| Research outside the tree gets lost | [Tracking completed searches in spreadsheets](https://www.reddit.com/r/Genealogy/comments/ntppwy) and [interest in automatic research logs](https://www.familyhistoryfanatics.com/goldie-may-research-log) | Resume a failed search with its terms, coverage and next step. Save metadata deliberately without capturing unrelated tabs. |
| Users cannot tell what moved | [Unclear sync timing](https://gramps.discourse.group/t/gramps-web-sync-schedule/9505) and [missing photos after transfer](https://www.reuniontalk.com/forum/using-reunion-12/90388-does-reunion-gedcom-support-photos) | Show pending transfers and verify the actual image opens on the receiving device. |

## 4. Phones and tablets

[FamilySearch documents six generations for offline viewing](https://articles.familysearch.org/hc/en-us/articles/41693256530203-What-happens-when-I-download-six-generations-in-the-mobile-Family-Tree-app). [Ancestry supports tree creation and hints on mobile](https://help.ancestry.com/hc/en-us/articles/53933330564243-Creating-Trees-in-the-Ancestry-App), while [users describe differences from the website](https://www.reddit.com/r/Ancestry/comments/177vi1q). [RootsMagic describes an iOS viewer](https://www.rootsmagic.com/app), and its [Android retirement notice](https://support.rootsmagic.com/hc/en-us/articles/5889549274267-RootsMagic-App-for-Android-Retired) illustrates why availability needs per-platform checks. [MobileFamilyTree offers editing, research and charts on iPad and iPhone](https://www.syniumsoftware.com/mobilefamilytree). [Gramps Web documents installation as a PWA](https://www.grampsweb.org/features/). Installation, offline reading, offline writing and background transfers are four separate tests.

| Setting | Proposed experience | Failure exercise |
| --- | --- | --- |
| Phone at a cemetery | Capture a photo, note and optional location without picking the wrong person. Show whether the draft is safely stored. | Switch apps, lose signal, reopen and retry. Detect duplicate sends. Explain when the original file must be selected again. |
| Tablet at an archive | Compare an image with household entry side by side when space permits. Preserve crop, zoom and active row when switching views. | Rotate, enlarge text and use an external keyboard. Confirm the citation still points at the correct row. |
| Shared family tablet | Show the active account and tree, preview what an invited relative sees and explain local retention. | Switch accounts offline. Verify the previous person's thumbnails and search results are inaccessible. |
| Desktop after the visit | Resume from the same source and see which uploads arrived and which links need review. | A relative changed Alex while the device was away. Preserve the draft and require review before applying it. |

Retain the web-first direction. Test limited drafts and resumable uploads on actual iOS and Android devices before promising background completion. Revisit a native companion if a frequent field task repeatedly loses work or requires the screen to stay open despite tested recovery paths.

## 5. AI assistance

| Example | Documented behavior | Implication for our design |
| --- | --- | --- |
| [FamilySearch Full-Text Search](https://www.familysearch.org/en/blog/what-is-full-text-search) | Searches machine transcripts across a subset of collections | Show coverage and jump to the image. A missing hit cannot establish absence. |
| [Ancestry AI Record Transcription](https://help.ancestry.com/hc/en-us/articles/53933330672147-AI-Record-Transcription) | Reads supported images while preserving the original | Keep the transcript editable, retain the original and identify uncertain words. |
| [MyHeritage AI Biographer](https://www.myheritage.com/help/en/articles/12852477-what-is-ai-biographer-and-how-do-i-use-it) | Combines tree and record material into a biography | Link each factual sentence to evidence. Flag disputed relationships before sharing. |
| [MyHeritage AI Record Finder](https://magazine.myheritage.com/myheritage-news/sunset-notice-for-ai-record-finder/) | Retired in 2024. The provider says even beginners found forms easier in this experiment. | Keep structured search prominent. Let AI suggest editable variants and filters. |
| [Gramps Web assistant](https://www.grampsweb.org/user-guide/chat/) and [proposal workflow](https://www.grampsweb.org/blog/2026/11/18/gramps-web-november-2026/) | Shows tools, links answers to records, supports background questions and optional reviewed changes. Affected edits invalidate old proposals. | Recheck access and record versions at approval. Show the exact write set and preserve a manual path. |

[One discussion reports productive spelling suggestions alongside invented names and incorrect dates](https://www.reddit.com/r/Genealogy/comments/1ko6tjx). [Researchers value reaching the actual document despite missed handwriting](https://www.reddit.com/r/Genealogy/comments/1vt4b0b/anyone_using_familysearch_ai_feature_it_is_kinda/). Test the same question with assistance off and on. Record correct citations, unsupported assertions, time to spot the wrong cousin and edits accepted in error. Include a deliberately misleading transcript and a permission change during review. Fail if a hidden record appears, a stale change is applied or an unsupported parent is silently asserted.

## 6. Opportunities and verification priorities

The strongest opportunity is carrying uncertainty through ordinary family work. A relative should be able to say “that's our street” without also endorsing “that's our grandfather.” None of the comparisons establishes market exclusivity.

The comparisons below suggest tests. Use [A47 items 9–16](../adrs/0047-product-experience.md#eight-refinements)
for the accepted refinements and [17–22](../adrs/0047-product-experience.md#six-safeguards) for safeguards.

| Workflow | Comparison to test | Earliest useful demonstration |
| --- | --- | --- |
| Direct tree editing | Reach existing or new relative selection in one or two actions. Include uncertain roles and a non-chart path. | Personal alpha |
| Intelligent hints | Show origin, differences and prior decisions. Preserve an unknown origin when lineage cannot be established. | Personal alpha with manually supplied records |
| Independent collaboration | Share an annotation or citation across independent copies. Preview both sides without requiring a living-person merge. | Private family beta with scoped contributions |
| Effortless evidence | Cite a household once, retain individual statements and record unsuccessful searches. | Personal alpha |
| Transparent sync | Distinguish device draft, uploaded bytes, server acceptance and unresolved conflict. | Private family beta |
| Selective undo | Preview dependencies. If later edits rely on a change, propose a compensating correction for review. | Personal alpha, then multi-user beta |
| Progressive disclosure | Keep search, add and cite visible. Offer detailed reasoning or AI at the disputed field. | Personal alpha with AI disabled first |
| Genuine ownership | Restore on a clean installation and verify citations, rights, media and pending questions. Compare the archive with the GEDCOM loss report. | Personal recovery in alpha, portable handoff by stable |

Start with the boarder case, then repeat it with a family member who can identify a photo but has never managed a tree. Measure completed tasks without help, wrong identities created, source omissions and accidental disclosures separately from time. A shorter task that loses evidence is a regression. Use the results to improve the workflow.
